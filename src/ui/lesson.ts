/**
 * Lessons: building one (collect the view shown as a stop, give it a title and a task, put the
 * stops in order) and playing one (stop 1 of 6, the task, Back and Next).
 *
 * The lesson being built is kept on this device only (localStorage), so a reload doesn't lose it.
 * A lesson leaves the device as a link or as a file, when the teacher asks for one.
 */

import { lang, length, MESSAGES, t, type Lang } from '../i18n';
import { hintOf, judges, LEVEL_MARK, levelOf, operatorById, operatorsFor, SPANS, SUBJECTS, type Operator, type Subject } from '../operators';
import { count } from '../count';
import { formatCheck, judge, parseCheck, withoutPin, type Check, type PinAnswer } from '../lesson';
import { BOARD_MAX, boardAt, EXPECT_MAX, FIGURE_MAX, FOCUS_RADII, formatFocus, hasOpening, HEADLINE_MAX, lessonSubject, levelPath, onStage, parseFocus, withoutExpected, type Focus } from '../lesson';
import { decodeState, samePlace } from '../state';
import { cleanLesson, lessonFile, lessonHash, LINK_COMFORT, MAX_STOPS, moveStop, packLesson, parseLessonFile, readLessonHash, TASK_MAX, TITLE_MAX, unpackLesson, type Lesson, type Stop } from '../lesson';
import { parseTalk, TALK_MAX, type TalkLine } from '../comic/talk';

export interface LessonHost {
  /** the view shown now, as a link carries it; null before a place is open */
  view(): string | null;
  /** show a stop's view */
  show(view: string): void;
  /** the name of the place shown, for a new stop's title */
  placeName(): string;
  say(message: string, ms?: number): void;
  save(blob: Blob, name: string): void;
  /** playing started or stopped: the page shows or hides what a class doesn't need */
  playing(on: boolean): void;
  /** the projector view on or off: large type, the card beside the model, the panel away */
  projector(on: boolean): void;
  /** the view shows data loaded on this device (a timetable, values per area), which a link can't carry */
  deviceData(): boolean;
  /** where the pin is, if someone put it somewhere (null: at the centre, as it starts) */
  pin(): { lat: number; lon: number } | null;
  /** the ground under the pin and the square's range, with the distance to a spot; null before a model is ready */
  answer(spot: { lat: number; lon: number } | null): PinAnswer | null;
  /** a distance in the visitor's units ("120 m") */
  distance(m: number): string;
  /** light a stop's spotlight (null: none); the stop's view names its place */
  spotlight(focus: Focus | null, view: string | null): void;
  /** where the pin stands: where someone put it, else the middle of the square; null before a place is open */
  pinOrCentre(): { lat: number; lon: number } | null;
  /**
   * Show a stop's scene as far as it has come (null: none): its figures stand in the stop's place.
   * `quiet` while the scene is being written: it shows whole, and nothing hops as it changes.
   */
  scene(scene: { lines: readonly TalkLine[]; shown: number; quiet: boolean } | null, stop: Stop | null): void;
  /** what stands in the model's place: the model itself, or an empty stage (the model is put away, and nothing is loaded) */
  shows(what: 'model' | 'stage'): void;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const DRAFT_KEY = 'gl:lesson';
const NO_LINES: readonly TalkLine[] = [];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  const { class: cls, ...rest } = props;
  if (cls) e.className = cls;
  Object.assign(e, rest);
  e.append(...children);
  return e;
}

export class LessonController {
  /** the lesson being built */
  private draft: Lesson = { title: '', stops: [] };
  /** the stop whose texts are open for editing */
  private editing: number | null = null;
  /** the lesson being played, its link code and the stop shown */
  private play: { lesson: Lesson; code: string; index: number } | null = null;
  /** the projector view is on */
  private big = false;
  /** the board picture is open in the player */
  private boardOpen = true;
  /** the stops whose board part the teacher added while playing */
  private added = new Set<number>();
  /** the stops whose task came after their opening (a big number and a sentence) */
  private revealed = new Set<number>();
  /** how many lines of each stop's scene have come */
  private said = new Map<number, number>();
  /** the scripts read so far, as bubbles */
  private scripts = new Map<string, readonly TalkLine[]>();

  constructor(private readonly host: LessonHost) {
    this.draft = this.readDraft();
    this.bind();
    this.render();
  }

  /** A lesson is being played: the link names the lesson, not the view. */
  get playing(): boolean {
    return !!this.play;
  }

  debugInfo(): unknown {
    return { stops: this.draft.stops.length, title: this.draft.title, editing: this.editing, projector: this.big, playing: this.play ? { index: this.play.index, stops: this.play.lesson.stops.length, title: this.play.lesson.title, phase: this.phase(), said: this.said.get(this.play.index) ?? 0, lines: this.linesOf(this.play.lesson.stops[this.play.index]).length, shows: onStage(this.play.lesson.stops[this.play.index]) ? 'stage' : 'model' } : null };
  }

  /** Open the lesson a link names (the part after "#"). False if the link isn't a lesson's. */
  async openLink(hash: string): Promise<boolean> {
    const link = readLessonHash(hash);
    if (!link) return false;
    if (this.play && this.play.code === link.code) {
      this.goTo(link.index);
      return true;
    }
    const lesson = await unpackLesson(link.code);
    if (!lesson) {
      this.host.say(t.lessonBadLink, 6000);
      return false;
    }
    this.start(lesson, link.code, link.index);
    count('opened');
    return true;
  }

  /**
   * Play a lesson made on this device (the example), as if its link had been opened: the link it
   * shows is that lesson's. The lesson being built stays as it is until "Change this lesson".
   */
  async present(lesson: Lesson): Promise<boolean> {
    // the same form a link or a file gives, so it compares equal to them
    const clean = cleanLesson(lesson);
    if (!clean) return false;
    this.start(clean, await packLesson(clean), 0);
    return true;
  }

  /** Make this the lesson being built (a ready-made one), asking first if it would replace another. */
  replace(lesson: Lesson): boolean {
    if (this.play) {
      this.play = null;
      $('lesson-bar').hidden = true;
      this.setProjector(false);
      this.host.playing(false);
    }
    if (this.draft.stops.length && JSON.stringify(this.draft) !== JSON.stringify(lesson) && !window.confirm(t.lessonReplace)) return false;
    this.draft = lesson;
    this.editing = null;
    this.changed();
    this.host.show(lesson.stops[0].view);
    return true;
  }

  // ------------------------------------------------------------------ playing

  private start(lesson: Lesson, code: string, index: number): void {
    this.play = { lesson, code, index: -1 };
    this.added.clear();
    this.revealed.clear();
    this.said.clear();
    this.host.playing(true);
    $('lesson-bar').hidden = false;
    this.goTo(index);
  }

  private goTo(index: number): void {
    const p = this.play;
    if (!p) return;
    const i = Math.max(0, Math.min(p.lesson.stops.length - 1, index));
    const stop = p.lesson.stops[i];
    const moved = i !== p.index;
    // back to a stop: it shows as it was left, its scene played and its task in view (like a slide show going back)
    if (p.index >= 0 && i < p.index) {
      this.revealed.add(i);
      this.said.set(i, this.linesOf(stop).length);
    } else if (moved) this.said.delete(i); // on to a stop: its scene starts from its first line
    p.index = i;
    $('lesson-count').textContent = [p.lesson.title, t.lessonStopOf(i + 1, p.lesson.stops.length)].filter(Boolean).join(' · ');
    $('lesson-stop-title').textContent = stop.title;
    $('lesson-stop-title').hidden = !stop.title;
    $('lesson-opening').hidden = !hasOpening(stop);
    $('lesson-figure').textContent = stop.figure ?? '';
    $('lesson-figure').hidden = !stop.figure;
    $('lesson-headline').textContent = stop.headline ?? '';
    $('lesson-headline').hidden = !stop.headline;
    $('lesson-task').textContent = stop.task;
    $('lesson-task').hidden = !stop.task;
    const op = operatorById(stop.op);
    $('lesson-op').hidden = !op;
    if (op) {
      // the operator in the lesson's language and with its level in the lesson's subject
      const subject = lessonSubject(p.lesson);
      const words = p.lesson.lang ?? lang;
      const level = levelOf(op, subject);
      $('lesson-level').hidden = !level;
      $('lesson-level').textContent = level ? MESSAGES[words].levelShort(LEVEL_MARK[level]) : '';
      $('lesson-level').dataset.level = String(level ?? '');
      $('lesson-op-name').textContent = op.name[words];
      $('lesson-op-hint').textContent = hintOf(op, subject, words);
    }
    $('lesson-expect').hidden = !stop.expect;
    $('lesson-expect-text').textContent = stop.expect ?? '';
    if (moved) this.showExpect(false);
    // on the projector the board picture shows only when needed: folded at a new stop, open when a part comes
    if (moved && this.big) this.boardOpen = false;
    // an empty stage has no pin to answer with
    const check = onStage(stop) ? null : parseCheck(stop.check);
    $('lesson-check').hidden = !check;
    if (check) $('lesson-check-hint').textContent = check.kind === 'high' ? t.checkHintHigh : check.kind === 'low' ? t.checkHintLow : t.checkHintSpot;
    if (moved) this.result('');
    $<HTMLButtonElement>('lesson-back').disabled = i === 0;
    this.renderPhase();
    const hash = `#${lessonHash(p.code, i)}`;
    if (hash !== location.hash) history.replaceState(null, '', hash);
    // a stop on an empty stage shows no place: nothing is loaded for it
    if (moved && !onStage(stop)) this.host.show(stop.view);
    this.syncShows();
    this.syncSpotlight();
    this.syncScene();
  }

  /** What Next does, for a tap on an empty stage: the next line, the task, the board part, the next stop. */
  advance(): void {
    if (this.play) this.forward();
  }

  /** Leave the player. The lesson played becomes the one being built, so it can be changed. */
  private stop(): void {
    const p = this.play;
    if (!p) return;
    const same = JSON.stringify(p.lesson) === JSON.stringify(this.draft);
    if (!same && this.draft.stops.length && !window.confirm(t.lessonReplace)) return;
    const last = p.lesson.stops[p.index];
    this.play = null;
    $('lesson-bar').hidden = true;
    this.setProjector(false);
    this.draft = p.lesson;
    this.editing = null;
    this.saveDraft();
    this.host.playing(false);
    this.render();
    // an empty stage loaded nothing, and the builder works on a place: the stop's own
    if (onStage(last)) this.host.show(last.view);
  }

  /** The stop opens with a big number and a sentence, and its task hasn't come yet. */
  private pendingOpening(): boolean {
    const p = this.play;
    const stop = p?.lesson.stops[p.index];
    return !!p && !!stop && hasOpening(stop) && !this.revealed.has(p.index);
  }

  /** A stop's scene as bubbles (none: an empty list). A script is read once, however often it is asked for. */
  private linesOf(stop: Stop | null | undefined): readonly TalkLine[] {
    const script = stop?.talk;
    if (!script) return NO_LINES;
    let lines = this.scripts.get(script);
    if (!lines) {
      // a scene being written is a new script with every letter
      if (this.scripts.size > 60) this.scripts.clear();
      lines = parseTalk(script);
      this.scripts.set(script, lines);
    }
    return lines;
  }

  /** The stop has a scene whose lines haven't all come (they come after the opening, one per press). */
  private pendingTalk(): boolean {
    const p = this.play;
    if (!p || this.pendingOpening()) return false;
    return (this.said.get(p.index) ?? 0) < this.linesOf(p.lesson.stops[p.index]).length;
  }

  /** What the stop shows now: its opening alone, its scene line by line, or its task. */
  private phase(): 'opening' | 'talk' | 'task' {
    return this.pendingOpening() ? 'opening' : this.pendingTalk() ? 'talk' : 'task';
  }

  /** The stop's board part, if it has one the teacher hasn't added yet (it comes after the task). */
  private pendingBoard(): boolean {
    const p = this.play;
    return !!p && !!p.lesson.stops[p.index]?.board && !this.added.has(p.index) && this.phase() === 'task';
  }

  /**
   * Next, Page Down and the right arrow: after the stop's opening its scene, a line per press; then
   * its task, then its board part, then the next stop.
   */
  private forward(): void {
    const p = this.play;
    if (!p) return;
    if (this.pendingOpening()) this.reveal();
    else if (this.pendingTalk()) this.sayLine();
    else if (this.pendingBoard()) this.addBoard();
    else this.goTo(p.index + 1);
  }

  /** The stop's opening is left: its scene starts with the first line, or (without one) the task comes in. */
  private reveal(): void {
    const p = this.play;
    if (!p) return;
    this.revealed.add(p.index);
    if (this.pendingTalk()) this.said.set(p.index, (this.said.get(p.index) ?? 0) + 1);
    this.renderPhase();
  }

  /** The scene's next line. */
  private sayLine(): void {
    const p = this.play;
    if (!p) return;
    this.said.set(p.index, (this.said.get(p.index) ?? 0) + 1);
    this.renderPhase();
  }

  /** The card for what the stop shows now (after the opening it stays above, smaller), and the stage for its scene. */
  private renderPhase(): void {
    $('lesson-bar').dataset.phase = this.phase();
    this.renderBoard();
    this.updateNext();
    this.syncScene();
  }

  private addBoard(): void {
    const p = this.play;
    if (!p) return;
    this.added.add(p.index);
    this.boardOpen = true;
    this.renderBoard();
    this.updateNext();
  }

  private updateNext(): void {
    const p = this.play;
    if (p) $<HTMLButtonElement>('lesson-next').disabled = p.index === p.lesson.stops.length - 1 && this.phase() === 'task' && !this.pendingBoard();
  }

  /**
   * The board picture as it stands at the stop shown: the parts of the stops before, and this stop's
   * part once added (it is the stop's result, so it doesn't come with the task), the newest marked.
   */
  private renderBoard(): void {
    const p = this.play;
    if (!p) return;
    const parts = boardAt(p.lesson, p.index, this.added.has(p.index));
    // nothing on the board yet and nothing to add here: no board picture to show
    $('lesson-board').hidden = !parts.length && !this.pendingBoard();
    const list = $('lesson-board-list');
    list.hidden = !this.boardOpen || !parts.length;
    $('lesson-board').dataset.open = String(!list.hidden);
    $('lesson-board-btn').setAttribute('aria-expanded', String(this.boardOpen));
    list.replaceChildren(...parts.map((part) => el('li', { class: part.index === p.index ? 'lesson-board-part is-new' : 'lesson-board-part' }, part.text)));
    // on the projector a long board picture scrolls in its panel: the stop's own part, at its end, is the one to see
    if (!list.hidden && list.querySelector('.is-new')) $('lesson-board').scrollTop = $('lesson-board').scrollHeight;
    $('lesson-board-add').hidden = !this.pendingBoard();
  }

  private showExpect(on: boolean): void {
    $('lesson-expect-text').hidden = !on;
    const b = $('lesson-expect-btn');
    b.textContent = on ? t.expectHide : t.expectShow;
    b.setAttribute('aria-expanded', String(on));
  }

  private setProjector(on: boolean): void {
    this.big = on;
    const b = $('lesson-projector');
    // the button says what it does next ("Leave projector view"), so it is no toggle with a pressed state
    b.textContent = on ? t.projectorOff : t.projectorOn;
    // the projector keeps the screen for the model: the board picture folds to a tab until a part comes
    this.boardOpen = !on;
    this.renderBoard();
    this.host.projector(on);
    // a clicker's Enter or a space bar then moves on (or does nothing), rather than leaving the projector view
    const next = $<HTMLButtonElement>('lesson-next');
    if (on && !next.disabled) next.focus({ preventScroll: true });
    else if (on) b.blur();
  }

  /** The class asks whether the pin is on the answer. */
  private checkAnswer(): void {
    const p = this.play;
    const check = p && !onStage(p.lesson.stops[p.index]) ? parseCheck(p.lesson.stops[p.index].check) : null;
    if (!check) return;
    if (!this.host.pin()) {
      this.result(t.checkNoPin);
      return;
    }
    const a = this.host.answer(check.kind === 'spot' ? check : null);
    if (!a) return;
    const v = judge(check, a);
    if (v.ok) this.result(t.checkRight, true);
    else this.result(v.reason === 'higher' ? t.checkHigher : v.reason === 'lower' ? t.checkLower : t.checkFar(this.host.distance(v.distance ?? 0)));
  }

  /** The pin moved: an earlier verdict no longer holds. */
  pinMoved(): void {
    if (this.play) this.result('');
  }

  private result(message: string, ok = false): void {
    const r = $('lesson-check-result');
    r.textContent = message;
    r.dataset.ok = ok ? 'yes' : message ? 'no' : '';
  }

  // ------------------------------------------------------------------ building

  private bind(): void {
    $('lesson-add').addEventListener('click', () => this.add());
    $('lesson-back').addEventListener('click', () => this.play && this.goTo(this.play.index - 1));
    $('lesson-next').addEventListener('click', () => this.forward());
    $('lesson-board-add').addEventListener('click', () => this.addBoard());
    $('lesson-edit').addEventListener('click', () => this.stop());
    $('lesson-check-btn').addEventListener('click', () => this.checkAnswer());
    $('lesson-expect-btn').addEventListener('click', () => this.showExpect($('lesson-expect-text').hidden));
    $('lesson-board-btn').addEventListener('click', () => {
      this.boardOpen = !this.boardOpen;
      this.renderBoard();
    });
    $('lesson-projector').textContent = t.projectorOn;
    $('lesson-projector').addEventListener('click', () => this.setProjector(!this.big));
    // a presenter's clicker sends Page Down and Page Up; on the card's buttons the arrow keys do the same
    document.addEventListener('keydown', (e) => {
      const p = this.play;
      if (!p || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const onCard = !target || target === document.body || !!target.closest('#lesson-bar');
      const by = e.key === 'PageDown' || (onCard && e.key === 'ArrowRight') ? 1 : e.key === 'PageUp' || (onCard && e.key === 'ArrowLeft') ? -1 : 0;
      if (!by) return;
      e.preventDefault();
      if (by > 0) this.forward();
      else this.goTo(p.index - 1);
    });
    const subject = $<HTMLSelectElement>('lesson-subject');
    subject.replaceChildren(...SUBJECTS.map((s) => el('option', { value: s, textContent: t.subjects[s] })));
    subject.addEventListener('change', () => {
      this.draft = { ...this.draft, subject: subject.value as Subject };
      this.saveDraft();
      this.render();
    });
    $('lesson-play').addEventListener('click', () => void this.playDraft());
    $('lesson-copy').addEventListener('click', () => void this.copyLink());
    $('lesson-save').addEventListener('click', () => this.saveFile());
    $('lesson-clear').addEventListener('click', () => this.clear());
    const name = $<HTMLInputElement>('lesson-name');
    name.maxLength = TITLE_MAX;
    name.addEventListener('input', () => {
      this.draft = { ...this.draft, title: name.value };
      this.saveDraft();
    });
    const file = $<HTMLInputElement>('lesson-file');
    $('lesson-open').addEventListener('click', () => file.click());
    $('welcome-open')?.addEventListener('click', () => file.click());
    file.addEventListener('change', () => {
      const f = file.files?.[0];
      file.value = '';
      if (f) void this.openFile(f);
    });
  }

  private add(): void {
    const view = this.host.view();
    if (!view) return;
    if (this.draft.stops.length >= MAX_STOPS) {
      this.note(t.lessonFull(MAX_STOPS));
      return;
    }
    const stop: Stop = { title: this.host.placeName().slice(0, TITLE_MAX), task: '', view };
    // a new lesson is written in the language the app is in
    this.draft = { ...this.draft, lang: this.draft.lang ?? lang, stops: [...this.draft.stops, stop] };
    this.editing = this.draft.stops.length - 1;
    this.changed();
    if (this.host.deviceData()) this.note(t.lessonDeviceData);
    $('lesson-stops').querySelector<HTMLInputElement>('.lesson-edit-title')?.focus();
  }

  private update(index: number, patch: Partial<Stop>, redraw = true): void {
    const merge = (s: Stop): Stop => {
      const out: Stop = { ...s, ...patch };
      // an emptied board part, expected answer, opening or spotlight is none at all
      if (!out.board?.trim()) delete out.board;
      if (!out.expect?.trim()) delete out.expect;
      if (!out.figure?.trim()) delete out.figure;
      if (!out.headline?.trim()) delete out.headline;
      if (!out.focus) delete out.focus;
      if (!out.talk?.trim()) delete out.talk;
      if (!out.shows) delete out.shows;
      return out;
    };
    this.draft = { ...this.draft, stops: this.draft.stops.map((s, i) => (i === index ? merge(s) : s)) };
    this.saveDraft();
    if (redraw) this.render();
  }

  private remove(index: number): void {
    this.draft = { ...this.draft, stops: this.draft.stops.filter((_, i) => i !== index) };
    this.editing = null;
    this.changed();
  }

  private move(index: number, by: -1 | 1): void {
    this.draft = moveStop(this.draft, index, by);
    this.editing = null;
    this.changed();
    // the same button again, so a stop can be moved several places by keyboard
    const item = $('lesson-stops').children[index + by];
    (item?.querySelector<HTMLButtonElement>(by < 0 ? '.lesson-up:not(:disabled)' : '.lesson-down:not(:disabled)') ?? item?.querySelector<HTMLButtonElement>('.lesson-go'))?.focus();
  }

  private clear(): void {
    if (!window.confirm(t.lessonClearAsk)) return;
    this.draft = { title: '', stops: [] };
    this.editing = null;
    this.changed();
  }

  private changed(): void {
    this.saveDraft();
    this.note('');
    this.render();
  }

  private async playDraft(): Promise<void> {
    const lesson = cleanLesson(this.draft);
    if (!lesson) return;
    this.draft = lesson;
    this.start(lesson, await packLesson(lesson), 0);
  }

  /** The lesson as it leaves the device: without the expected answers when the teacher ticked that. */
  private handout(): Lesson {
    return $<HTMLInputElement>('lesson-no-expect').checked ? withoutExpected(this.draft) : this.draft;
  }

  private async link(): Promise<string> {
    const code = await packLesson(this.handout());
    return `${location.origin}${location.pathname}#${lessonHash(code, 0)}`;
  }

  private async copyLink(): Promise<void> {
    const url = await this.link();
    const long = url.length > LINK_COMFORT ? ` ${t.lessonLongLink}` : '';
    try {
      await navigator.clipboard.writeText(url);
      this.note((this.handout() === this.draft ? t.lessonCopied : t.lessonCopiedNoExpect) + long);
      count('made', 'link');
    } catch {
      // no clipboard (an old browser, or no permission): show the link to copy by hand
      const out = $<HTMLInputElement>('lesson-link');
      out.value = url;
      out.hidden = false;
      out.select();
      this.note(t.lessonCopyByHand + long);
      count('made', 'link');
    }
  }

  private saveFile(): void {
    const name = (this.draft.title || t.lessonTitle).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'lesson';
    this.host.save(new Blob([lessonFile(this.handout())], { type: 'application/json' }), `${name}.lesson.json`);
    count('made', 'file');
  }

  private async openFile(file: File): Promise<void> {
    const lesson = file.size < 2_000_000 ? parseLessonFile(await file.text()) : null;
    if (!lesson) {
      this.note(t.lessonBadFile);
      return;
    }
    if (this.draft.stops.length && !window.confirm(t.lessonReplace)) return;
    this.draft = lesson;
    this.editing = null;
    this.changed();
    this.host.show(lesson.stops[0].view);
  }

  private note(message: string): void {
    $('lesson-note').textContent = message;
    $('lesson-note').hidden = !message;
    if (!message) $('lesson-link').hidden = true;
  }

  // ------------------------------------------------------------------ the list

  private render(): void {
    const stops = this.draft.stops;
    const has = stops.length > 0;
    $('lesson-summary').textContent = has ? t.lessonStops(stops.length) : '';
    $('lesson-intro').hidden = has;
    $('lesson-built').hidden = !has;
    $('lesson-actions').hidden = !has;
    const name = $<HTMLInputElement>('lesson-name');
    if (name.value !== this.draft.title) name.value = this.draft.title;
    $<HTMLSelectElement>('lesson-subject').value = lessonSubject(this.draft);
    $('lesson-handout').hidden = !stops.some((s) => s.expect);
    $('lesson-stops').replaceChildren(...stops.map((s, i) => this.item(s, i)));
    const path = levelPath(this.draft);
    const levels = $('lesson-levels');
    levels.hidden = !path.length;
    levels.textContent = path.length ? [t.lessonLevels(path.map((l) => LEVEL_MARK[l]).join(' → ')), path.some(judges) ? '' : t.lessonNoLevel3].filter(Boolean).join(' ') : '';
    this.syncShows();
    this.syncSpotlight();
    this.syncScene();
  }

  /** The stop playing, or the stop whose editor is open; none otherwise. */
  private stopShown(): Stop | null {
    const p = this.play;
    return (p ? p.lesson.stops[p.index] : this.editing !== null ? this.draft.stops[this.editing] : null) ?? null;
  }

  /** An empty stage in the model's place while a stop that shows one plays, or while its editor is open. */
  private syncShows(): void {
    this.host.shows(onStage(this.stopShown()) ? 'stage' : 'model');
  }

  /** The spotlight of the stop playing, or of the stop whose editor is open; none otherwise, and none on an empty stage. */
  private syncSpotlight(): void {
    const stop = this.stopShown();
    this.host.spotlight(stop && !onStage(stop) ? parseFocus(stop.focus) : null, stop?.view ?? null);
  }

  /** The scene of the stop playing, as far as it has come; or the whole scene of the stop whose editor is open. */
  private syncScene(): void {
    const p = this.play;
    const stop = this.stopShown();
    const lines = this.linesOf(stop);
    if (!stop || !lines.length) this.host.scene(null, null);
    else this.host.scene({ lines, shown: p ? (this.said.get(p.index) ?? 0) : lines.length, quiet: !p }, stop);
  }

  private item(stop: Stop, i: number): HTMLLIElement {
    const count = this.draft.stops.length;
    const label = stop.title || t.lessonStopN(i + 1);
    const go = el('button', { type: 'button', class: 'lesson-go', title: t.lessonShowStop }, `${i + 1}. ${label}`);
    go.addEventListener('click', () => this.host.show(stop.view));
    const tool = (cls: string, text: string, name: string, on: () => void, disabled = false) => {
      const b = el('button', { type: 'button', class: `icon-btn lesson-tool ${cls}`, title: name, disabled }, text);
      b.setAttribute('aria-label', `${name}: ${label}`);
      b.addEventListener('click', on);
      return b;
    };
    const open = this.editing === i;
    const edit = tool('lesson-pen', '✎', t.lessonEditStop, () => {
      this.editing = open ? null : i;
      this.render();
    });
    edit.setAttribute('aria-expanded', String(open));
    const li = el(
      'li',
      { class: 'lesson-stop' },
      el(
        'div',
        { class: 'lesson-row' },
        go,
        tool('lesson-up', '↑', t.lessonUp, () => this.move(i, -1), i === 0),
        tool('lesson-down', '↓', t.lessonDown, () => this.move(i, 1), i === count - 1),
        edit,
        tool('lesson-del', '✕', t.lessonRemoveStop, () => this.remove(i)),
      ),
    );
    // on an empty stage there is no pin: the stop's check and spotlight wait until it shows the model again
    const stage = onStage(stop);
    const check = parseCheck(stop.check);
    const op = operatorById(stop.op);
    const subject = lessonSubject(this.draft);
    const words: Lang = this.draft.lang ?? lang;
    if (!open) {
      if (op) {
        const level = levelOf(op, subject);
        li.append(el('p', { class: 'lesson-op-preview' }, ...(level ? [el('span', { class: 'lesson-level', textContent: LEVEL_MARK[level] }), ' '] : []), op.name[words]));
      }
      if (hasOpening(stop)) li.append(el('p', { class: 'lesson-opening-preview' }, ...(stop.figure ? [el('strong', {}, stop.figure), ' '] : []), stop.headline ?? ''));
      if (stop.task) li.append(el('p', { class: 'lesson-task-preview' }, stop.task));
      if (check && !stage) li.append(el('p', { class: 'lesson-check-preview' }, `✓ ${this.checkLabel(check)}`));
      const spot = parseFocus(stop.focus);
      if (spot && !stage) li.append(el('p', { class: 'lesson-check-preview lesson-focus-preview' }, `◎ ${t.focusPreview(length(spot.radius))}`));
      const lines = this.linesOf(stop).length;
      if (lines) li.append(el('p', { class: 'lesson-check-preview lesson-talk-preview' }, `❝ ${t.talkPreview(lines)}`));
      if (stage) li.append(el('p', { class: 'lesson-check-preview lesson-stage-preview' }, `▭ ${t.stagePreview}`));
      return li;
    }
    const title = el('input', { type: 'text', class: 'lesson-edit-title', maxLength: TITLE_MAX, value: stop.title, placeholder: t.lessonStopTitle });
    title.setAttribute('aria-label', t.lessonStopTitle);
    title.addEventListener('input', () => this.update(i, { title: title.value }, false));
    const task = el('textarea', { class: 'lesson-edit-task', maxLength: TASK_MAX, rows: 4, value: stop.task, placeholder: t.lessonTaskHint });
    task.setAttribute('aria-label', t.lessonTask);
    task.addEventListener('input', () => this.update(i, { task: task.value }, false));
    const retake = el('button', { type: 'button', class: 'btn lesson-retake' }, t.lessonRetake);
    retake.addEventListener('click', () => {
      const view = this.host.view();
      if (!view) return;
      this.update(i, { view }, false);
      // the stop's figures stand where its view has the pin
      this.syncScene();
      this.host.say(t.lessonRetaken);
    });
    const done = el('button', { type: 'button', class: 'btn btn-primary lesson-done' }, t.lessonDone);
    done.addEventListener('click', () => {
      this.editing = null;
      this.render();
    });
    const pick = el('select', { class: 'lesson-edit-check' });
    pick.setAttribute('aria-label', t.checkLabel);
    const options: [string, string][] = [
      ['', t.checkNone],
      ['h', t.checkHigh],
      ['l', t.checkLow],
      ['p', t.checkSpot],
    ];
    for (const [value, label] of options) pick.append(el('option', { value, label, textContent: label, selected: (check?.kind === 'spot' ? 'p' : (stop.check ?? '')) === value }));
    pick.addEventListener('change', () => this.setCheck(i, pick.value));
    const checkRow = el('label', { class: 'lesson-check-edit' }, el('span', {}, t.checkLabel), pick);
    const opPick = el('select', { class: 'lesson-edit-op' });
    opPick.setAttribute('aria-label', t.opLabel);
    opPick.append(el('option', { value: '', textContent: t.opNone, selected: !op }));
    // the subject's list, by level, in the lesson's language: as the class will see it
    const list = operatorsFor(subject);
    SPANS.forEach((span, k) => {
      const ops = list.filter((o) => levelOf(o, subject) === span);
      if (!ops.length) return;
      const group = el('optgroup', { label: MESSAGES[words].levelGroups[k] });
      group.append(...ops.map((o: Operator) => el('option', { value: o.id, textContent: o.name[words], selected: o.id === op?.id })));
      opPick.append(group);
    });
    // an operator the subject's list doesn't have stays chosen, and says so
    if (op && !levelOf(op, subject)) opPick.append(el('option', { value: op.id, textContent: t.opNotInList(op.name[words]), selected: true }));
    opPick.addEventListener('change', () => {
      const { op: _drop, ...rest } = this.draft.stops[i];
      void _drop;
      this.draft = { ...this.draft, stops: this.draft.stops.map((s, k) => (k === i ? (opPick.value ? { ...rest, op: opPick.value } : rest) : s)) };
      this.saveDraft();
      this.render();
    });
    const opRow = el('label', { class: 'lesson-check-edit' }, el('span', {}, t.opLabel), opPick);
    const opSource = el('p', { class: 'lesson-op-source' }, t.opSource);
    const board = el('textarea', { class: 'lesson-edit-board', maxLength: BOARD_MAX, rows: 2, value: stop.board ?? '', placeholder: t.boardHint });
    board.setAttribute('aria-label', t.boardLabel);
    board.addEventListener('input', () => this.update(i, { board: board.value }, false));
    const expect = el('textarea', { class: 'lesson-edit-expect', maxLength: EXPECT_MAX, rows: 3, value: stop.expect ?? '', placeholder: t.expectHint });
    expect.setAttribute('aria-label', t.expectLabel);
    expect.addEventListener('input', () => this.update(i, { expect: expect.value }, false));
    const labelled = (text: string, field: HTMLElement) => el('label', { class: 'lesson-field' }, el('span', {}, text), field);
    // the opening: a big number or year and a sentence, before the task
    const figure = el('input', { type: 'text', class: 'lesson-edit-figure', maxLength: FIGURE_MAX, value: stop.figure ?? '', placeholder: t.figureHint });
    figure.setAttribute('aria-label', t.figureLabel);
    figure.addEventListener('input', () => this.update(i, { figure: figure.value }, false));
    const headline = el('input', { type: 'text', class: 'lesson-edit-headline', maxLength: HEADLINE_MAX, value: stop.headline ?? '', placeholder: t.headlineHint });
    headline.setAttribute('aria-label', t.headlineLabel);
    headline.addEventListener('input', () => this.update(i, { headline: headline.value }, false));
    const opening = el('div', { class: 'lesson-field lesson-opening-edit' }, el('span', {}, t.openingLabel), el('div', { class: 'lesson-opening-row' }, figure, headline), el('p', { class: 'lesson-op-source' }, t.openingNote));
    // the spotlight: around where the pin is
    const spot = parseFocus(stop.focus);
    const spotPick = el('select', { class: 'lesson-edit-focus' });
    spotPick.setAttribute('aria-label', t.focusLabel);
    spotPick.append(el('option', { value: '', textContent: t.focusNone, selected: !spot }));
    const radii: number[] = [...FOCUS_RADII];
    // a radius from a file that the list doesn't have stays chosen
    if (spot && !radii.includes(spot.radius)) radii.push(spot.radius);
    for (const r of radii.sort((a, b) => a - b)) spotPick.append(el('option', { value: String(r), textContent: t.focusAround(length(r)), selected: spot?.radius === r }));
    spotPick.addEventListener('change', () => this.setFocus(i, spotPick.value));
    const spotRow = el('label', { class: 'lesson-check-edit' }, el('span', {}, t.focusLabel), spotPick);
    // the scene: a short script, one bubble per line; it shows on the model as it is written
    const talk = el('textarea', { class: 'lesson-edit-talk', maxLength: TALK_MAX, rows: 4, value: stop.talk ?? '', placeholder: t.talkHint });
    talk.setAttribute('aria-label', t.talkLabel);
    talk.addEventListener('input', () => {
      this.update(i, { talk: talk.value }, false);
      this.syncScene();
    });
    const scene = el('div', { class: 'lesson-field lesson-talk-edit' }, el('span', {}, t.talkLabel), talk, el('p', { class: 'lesson-op-source' }, t.talkNote));
    // an empty stage in the model's place: it shows at once, as the class will see it
    const plain = el('input', { type: 'checkbox', class: 'lesson-edit-stage', checked: stage });
    plain.addEventListener('change', () => {
      this.update(i, { shows: plain.checked ? 'stage' : undefined });
      $('lesson-stops').querySelector<HTMLInputElement>('.lesson-edit-stage')?.focus();
    });
    const plainRow = el('div', { class: 'lesson-field lesson-stage-edit' }, el('label', { class: 'lesson-stage-check' }, plain, ' ', el('span', {}, t.stageLabel)), el('p', { class: 'lesson-op-source' }, t.stageNote));
    // what needs the model (a view to take, a pin to check, a spot to light) is put away with it
    const onModel = stage ? [] : [checkRow, spotRow];
    li.append(el('div', { class: 'lesson-editor' }, title, opening, scene, plainRow, opRow, opSource, task, ...onModel, labelled(t.boardLabel, board), labelled(t.expectLabel, expect), el('div', { class: 'lesson-editor-actions' }, ...(stage ? [] : [retake]), done)));
    return li;
  }

  /**
   * Give a stop a spotlight (or none), around where the pin is now. The pin must be in the stop's own
   * place: a spotlight chosen while another place is shown would light nothing there.
   */
  private setFocus(index: number, value: string): void {
    const stop = this.draft.stops[index];
    if (!value) {
      this.note('');
      this.update(index, { focus: '' });
      return;
    }
    const here = this.host.view();
    const at = this.host.pinOrCentre();
    if (!here || !at || !samePlace(decodeState(here).center, decodeState(stop.view).center)) {
      this.note(t.focusShowStopFirst);
      this.render();
      return;
    }
    this.update(index, { focus: formatFocus({ lat: at.lat, lon: at.lon, radius: Number(value) }) });
    this.note(t.focusSaved);
  }

  private checkLabel(c: Check): string {
    return c.kind === 'high' ? t.checkHigh : c.kind === 'low' ? t.checkLow : t.checkSpotSet(this.host.distance(c.radius));
  }

  /** Give a stop a check (or none). A spot is where the pin is now; the stop's view then starts without the pin. */
  private setCheck(index: number, value: string): void {
    const stop = this.draft.stops[index];
    if (!value) {
      const { check: _drop, ...rest } = stop;
      void _drop;
      this.draft = { ...this.draft, stops: this.draft.stops.map((s, i) => (i === index ? rest : s)) };
      this.saveDraft();
      this.render();
      return;
    }
    let check: Check;
    if (value === 'p') {
      const pin = this.host.pin();
      if (!pin) {
        this.note(t.checkSpotNeedsPin);
        this.render();
        return;
      }
      check = { kind: 'spot', lat: pin.lat, lon: pin.lon, radius: 100 };
    } else check = { kind: value === 'h' ? 'high' : 'low' };
    this.note(value === 'p' ? t.checkSpotSaved(this.host.distance(100)) : '');
    this.update(index, { check: formatCheck(check), view: withoutPin(stop.view) });
  }

  // ------------------------------------------------------------------ this device

  private readDraft(): Lesson {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      const lesson = raw ? parseLessonFile(raw) : null;
      if (lesson) return lesson;
    } catch {
      // no storage (private mode): the lesson lives until the page is closed
    }
    return { title: '', stops: [] };
  }

  private saveDraft(): void {
    try {
      if (this.draft.stops.length) localStorage.setItem(DRAFT_KEY, lessonFile(this.draft));
      else localStorage.removeItem(DRAFT_KEY);
    } catch {
      // see readDraft
    }
  }
}
