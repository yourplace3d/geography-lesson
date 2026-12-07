/**
 * The stage of a stop's scene (comic/talk.ts): the figures stand on the model where the stop's pin
 * is and speak in bubbles, one line per press of Next. They are drawn over the model, always the
 * same size, like the pin: the model shows where it happened, the figures what was said. (Or they
 * stand on an empty stage, where the scene is all there is to show: see the end of this note.)
 *
 * Like the spotlight, the stage waits for the stop's own place and for the camera to arrive. While
 * the camera flies to a stop whose scene has the owl (or on from one), the owl flies along.
 *
 * The stage stays on its spot as the model turns. Where its bubbles would leave the screen or lie
 * under the lesson's card, it stands a little aside. How far, it learns once per scene, by laying
 * out every line unseen: so the figures keep their place from the first line to the last. Where the
 * screen is too crowded for that (a tall card, the board picture open), it makes do with room for
 * the line that shows, and at last with the one bubble being read.
 *
 * A stop can show an empty stage instead of the model (a scene that needs no place): then the
 * figures stand in the middle of what the lesson's card leaves free, larger, and are there at once.
 */

import { makeProjector, type LngLat } from '../geo/projection';
import { artSvg } from '../comic/art';
import { figureSvg } from '../comic/figures';
import { stageAt, type FigureId, type Stage, type TalkLine } from '../comic/talk';
import type { Viewer } from '../scene/viewer';

export interface ComicHost {
  viewer: Viewer;
  /** the layer over the model the stage is drawn in */
  root: HTMLElement;
  /** the centre of the model on screen, or null while there is none */
  modelCentre(): LngLat | null;
  /** what lies over the model and the stage keeps clear of (the lesson's card, the credits), in client coordinates */
  avoid?(): DOMRect[];
  /** the lesson's card while a lesson plays (null: none): an empty stage is the screen beside it */
  card?(): DOMRect | null;
}

export interface Scene {
  lines: readonly TalkLine[];
  /** how many of the lines have come */
  shown: number;
  /** the centre of the stop's square, and where in it the figures stand; null: on an empty stage, without the model */
  place: LngLat | null;
  at: LngLat | null;
  /** the scene is being written: it shows as it stands, and nothing hops as it changes */
  quiet?: boolean;
}

type Side = 'left' | 'right';
interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
interface Point {
  x: number;
  y: number;
}
/** The room something takes around the stage's origin (px): its parts' boxes, and the box around them all. */
interface Room {
  parts: Box[];
  reach: Box;
}
interface Rooms {
  /** every part at its largest over all lines of the scene: where this fits, the figures never have to move */
  all: Room;
  /** per step of the scene: what shows then, and the same without the bubble of the line before */
  steps: Map<number, { full: Room; tight: Room }>;
}

/** how close the stage comes to an edge or to what it keeps clear of (px) */
const PAD = 8;
/** how fast the stage steps aside (ms to cover most of the way) */
const EASE_MS = 110;
/** what a square pixel under the lesson's card costs, in pixels of distance from the spot */
const COVERED = 0.08;
/** frames the fuller stage has to fit before the earlier bubble comes back, so it doesn't flicker as the model turns */
const CALM_FRAMES = 15;
/**
 * How far down an empty stage the figures stand (their feet, as a share of its height); lower
 * under a card that lies across the top, where the bubbles need the room between: a tall screen (a
 * tablet standing up) has more of it than a phone.
 */
const FLOOR = 0.66;
const FLOOR_UNDER_CARD = 0.72;
const FLOOR_UNDER_CARD_SHORT = 0.8;
const SHORT_SCREEN = 900;

/** The same place, to the five decimals a stop's view keeps. */
const samePlace = (a: LngLat | null, b: LngLat | null): boolean => !!a && !!b && Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lon - b.lon) < 1e-5;
/** The same bubble: a script read again gives new lines with the same words. */
const sameLine = (a: TalkLine | null | undefined, b: TalkLine | null | undefined): boolean => a === b || (!!a && !!b && a.text === b.text && a.kind === b.kind && a.art === b.art && a.name === b.name);
const sameLines = (a: readonly TalkLine[], b: readonly TalkLine[]): boolean => a === b || (a.length === b.length && a.every((l, i) => sameLine(l, b[i])));
/** The figures stand where they stood: on the same spot of the same model, or on an empty stage both times. */
const sameSpot = (a: Scene, b: Scene): boolean => (!a.place && !b.place) || (samePlace(a.place, b.place) && samePlace(a.at, b.at));
const hasOwl = (lines: readonly TalkLine[]): boolean => lines.some((l) => l.figure === 'owl');
const clamp = (v: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
const union = (a: Box | undefined, b: Box): Box => (a ? { left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) } : b);
const roomOf = (parts: Box[]): Room => ({ parts, reach: parts.reduce<Box>((all, b) => union(all, b), { left: 0, top: 0, right: 0, bottom: 0 }) });

function el(cls: string, text = ''): HTMLDivElement {
  const e = document.createElement('div');
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export class ComicController {
  private scene: Scene | null = null;
  /** the stop's model is on screen and the camera has arrived: the figures stand there */
  private arrived = false;
  /** where the figures stand, metres from the model's centre */
  private spot: { e: number; n: number } | null = null;
  /** the owl had a part in the scene before this one: it flies on from there */
  private owlBefore = false;
  /** what is drawn: per side the figure and its line, and the narrator's line */
  private drawn: Stage = { left: null, right: null, caption: null, current: null };
  /** the room the scene takes; null until measured, and again when sizes change */
  private rooms: Rooms | null = null;
  /** the figures' width when the room was measured: another width means other sizes (the projector view) */
  private measuredAt = 0;
  /** the screen is crowded: only the bubble being read shows */
  private tight = false;
  /** frames in a row in which the fuller stage would fit again */
  private calm = 0;
  /** how far the stage stands from its spot to stay readable (px): eased, so it never jumps */
  private shift: Point | null = null;
  /** which way the stage stepped aside last: it stays there while that is about as good */
  private choice = 0;
  private lastFrame = 0;
  /** where the stage and the flying owl were put last */
  private placed = '';
  private flown = '';
  private readonly lessMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  private readonly stage = el('comic-stage');
  private readonly slots: Record<Side, HTMLDivElement> = { left: el('comic-slot comic-left'), right: el('comic-slot comic-right') };
  private readonly bubbles: Record<Side, HTMLDivElement> = { left: el('comic-bubble comic-bubble-left'), right: el('comic-bubble comic-bubble-right') };
  private readonly caption = el('comic-caption');
  private readonly flyer = el('comic-flyer');

  constructor(private readonly host: ComicHost) {
    this.flyer.append(figureSvg('owl'));
    this.flyer.hidden = true;
    this.stage.append(this.slots.left, this.slots.right, this.bubbles.left, this.bubbles.right, this.caption);
    for (const e of this.parts()) e.hidden = true;
    this.stage.hidden = true;
    host.root.append(this.stage, this.flyer);
    host.viewer.onView(() => this.frame());
    window.addEventListener('resize', () => (this.rooms = null));
  }

  /** Show a stop's scene as far as it has come (null: none). */
  set(scene: Scene | null): void {
    const before = this.scene;
    this.scene = scene && scene.lines.length ? scene : null;
    // on an empty stage another stop's scene is another scene (while one is being written, it only changes)
    const next = !!this.scene && !!before && !this.scene.place && !this.scene.quiet && !sameLines(before.lines, this.scene.lines);
    // another spot: the figures leave, and come when the camera has arrived there
    if (!this.scene || !before || next || !sameSpot(before, this.scene)) {
      this.owlBefore = !!before && hasOwl(before.lines);
      this.arrived = false;
      this.spot = null;
      this.clear();
    } else if (this.arrived) {
      // another scene on the same spot, or a scene being written, takes other room
      if (!sameLines(before.lines, this.scene.lines)) this.rooms = null;
      this.draw(this.scene.shown, !this.scene.quiet);
    }
    this.host.root.hidden = !this.scene;
    // an empty stage has the screen for itself: everything on it is larger
    if (this.scene && !this.scene.place) this.host.root.dataset.plain = '1';
    else delete this.host.root.dataset.plain;
  }

  /** For tests: who stands on the stage, what shows, and where (client coordinates). */
  debugInfo(): unknown {
    if (!this.scene) return null;
    const shows = this.arrived && !this.stage.hidden;
    const rect = (e: HTMLElement) => {
      if (e.hidden || !shows) return null;
      const r = e.getBoundingClientRect();
      return r.width ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null;
    };
    const voice = (side: Side) => {
      const v = this.drawn[side];
      return v ? { name: v.name, figure: v.figure, text: v.line?.text ?? null, kind: v.line?.kind ?? null, art: v.line?.art ?? null, box: rect(this.slots[side]), bubble: rect(this.bubbles[side]) } : null;
    };
    const origin = this.stage.getBoundingClientRect();
    const spot = this.spot ? this.host.viewer.screenOf(this.spot.e, this.spot.n) : null;
    return {
      lines: this.scene.lines.length,
      shown: this.scene.shown,
      arrived: this.arrived,
      flying: !this.flyer.hidden,
      left: voice('left'),
      right: voice('right'),
      caption: this.drawn.caption?.text ?? null,
      captionBox: rect(this.caption),
      current: this.drawn.current,
      // the screen is crowded: only the bubble being read shows
      tight: this.tight,
      // on an empty stage, without the model
      plain: !this.scene.place,
      // where the figures stand on screen, and where their spot on the model is
      x: shows ? Math.round(origin.left) : null,
      y: shows ? Math.round(origin.top) : null,
      spot: spot ? { x: Math.round(spot.x), y: Math.round(spot.y) } : null,
    };
  }

  private parts(): HTMLDivElement[] {
    return [this.slots.left, this.slots.right, this.bubbles.left, this.bubbles.right, this.caption];
  }

  private frame(): void {
    const scene = this.scene;
    if (!scene) return;
    const { viewer } = this.host;
    const now = performance.now();
    const dt = this.lastFrame ? now - this.lastFrame : 0;
    this.lastFrame = now;
    const root = this.host.root.getBoundingClientRect();
    const view = viewer.visibleBox();
    // the part of the screen the camera centres on, down to the lower edge: what lies over it is kept clear of below
    const box: Box = { ...view, bottom: root.bottom };
    if (scene.place && scene.at) {
      const centre = this.host.modelCentre();
      const here = !!centre && samePlace(centre, scene.place);
      // another model came while the figures stood there: they belong to their own place
      if (this.arrived && !here) {
        this.arrived = false;
        this.spot = null;
        this.clear();
      }
      if (!this.arrived) {
        if (centre && here && !viewer.moving) {
          const [e, n] = makeProjector(centre).toLocal(scene.at.lon, scene.at.lat);
          this.spot = { e, n };
          this.arrived = true;
          this.flyer.hidden = true;
        } else {
          // on the way in a lesson: the owl flies along, to a scene it has a part in or on from one
          const flying = here && viewer.moving && !scene.quiet && (this.owlBefore || hasOwl(scene.lines));
          this.flyer.hidden = !flying;
          if (flying) {
            const to = `translate(${Math.round((view.left + view.right) / 2 - root.left)}px, ${Math.round(view.top + (view.bottom - view.top) * 0.42 - root.top)}px)`;
            if (to !== this.flown) this.flyer.style.transform = this.flown = to;
          }
          return;
        }
      }
      if (!this.spot) return;
    } else this.arrived = true; // an empty stage is there at once: there is no model to wait for
    // other sizes (the projector view came or went): the scene takes other room
    const width = this.slots.left.offsetWidth;
    if (this.rooms && width && width !== this.measuredAt) this.rooms = null;
    if (!this.rooms) this.rehearse(scene);
    // on the model: where the spot shows (one the camera has behind it: the lower middle of the view); on an empty stage: its middle
    const p = (this.spot ? viewer.screenOf(this.spot.e, this.spot.n) : this.centreStage(view)) ?? { x: (box.left + box.right) / 2, y: box.top + (box.bottom - box.top) * 0.6 };
    const want = this.fit(p, box, scene);
    const target = { x: want.x - p.x, y: want.y - p.y };
    if (!this.shift || !dt || this.lessMotion?.matches) this.shift = target;
    else {
      const k = 1 - Math.exp(-dt / EASE_MS);
      this.shift.x += (target.x - this.shift.x) * k;
      this.shift.y += (target.y - this.shift.y) * k;
      if (Math.abs(target.x - this.shift.x) < 0.5 && Math.abs(target.y - this.shift.y) < 0.5) this.shift = target;
    }
    const to = `translate(${Math.round(p.x + this.shift.x - root.left)}px, ${Math.round(p.y + this.shift.y - root.top)}px)`;
    if (to !== this.placed) this.stage.style.transform = this.placed = to;
    this.stage.hidden = false;
  }

  /**
   * Where the figures stand on an empty stage: in the middle of what the lesson's card leaves free
   * beside it, at a height that stays when the card grows or shrinks (so they don't move with it).
   * What stands in the middle is the scene as a whole: one figure alone stands a little to the
   * left, so that it and its bubble are in the middle together.
   */
  private centreStage(view: Box): Point {
    let { left, right } = view;
    let floor = FLOOR;
    const reach = this.rooms?.all.reach;
    const lean = reach ? (reach.left + reach.right) / 2 : 0;
    const card = this.host.card?.();
    if (card && card.width > 0 && card.height > 0) {
      const half = (right - left) / 2;
      // a card along the left or the right: the stage is the rest of the width
      if (card.right - left < half) left = Math.max(left, card.right);
      else if (right - card.left < half) right = Math.min(right, card.left);
      // a card across the top (a phone, a tablet standing up): the stage is the lower part
      else if (card.top - view.top < (view.bottom - view.top) * 0.25) floor = view.bottom - view.top < SHORT_SCREEN ? FLOOR_UNDER_CARD_SHORT : FLOOR_UNDER_CARD;
    }
    return { x: (left + right) / 2 - lean, y: view.top + (view.bottom - view.top) * floor };
  }

  /**
   * Where the stage's origin goes: as near its spot as the screen's edges and what lies over the
   * model allow. First with room for every line of the scene, so the figures never have to move;
   * if that doesn't fit, with room for what shows now; and if that doesn't either, for the figures
   * and the one bubble being read (the earlier one is then hidden).
   */
  private fit(p: Point, box: Box, scene: Scene): Point {
    const rooms = this.rooms;
    if (!rooms) return p;
    const over = (this.host.avoid?.() ?? []).filter((o) => o.width > 0 && o.height > 0 && o.left < box.right && o.right > box.left && o.top < box.bottom && o.bottom > box.top);
    const step = rooms.steps.get(Math.max(0, Math.min(scene.lines.length, scene.shown)));
    const whole = this.place(p, box, over, rooms.all);
    const now = step ? this.place(p, box, over, step.full) : whole;
    const fuller = whole.misfit < 1 ? whole : now;
    let use = fuller;
    let tight = false;
    if (fuller.misfit >= 1 && step) {
      const least = this.place(p, box, over, step.tight);
      if (least.misfit < fuller.misfit) {
        use = least;
        tight = true;
      }
    }
    // the earlier bubble comes back only once there has been room for it for a moment
    if (this.tight && !tight) {
      if (++this.calm < CALM_FRAMES && step) {
        use = this.place(p, box, over, step.tight);
        tight = true;
      }
    } else this.calm = 0;
    if (tight !== this.tight) {
      this.tight = tight;
      if (tight) this.stage.dataset.tight = '1';
      else delete this.stage.dataset.tight;
    }
    this.choice = use.choice;
    return use;
  }

  /**
   * The best place for a room: the spot itself, or a step clear of each thing that lies over the
   * model, to each of its sides; the nearest where the least is covered. `misfit` says how much of
   * it still lies under something or beyond the screen (0: all of it shows).
   */
  private place(p: Point, box: Box, over: DOMRect[], room: Room): Point & { misfit: number; choice: number } {
    const { reach, parts } = room;
    // inside the screen: the room reaches from `reach.left` (negative) to `reach.right` around the origin
    const x0 = box.left + PAD - reach.left;
    const x1 = box.right - PAD - reach.right;
    const y0 = box.top + PAD - reach.top;
    const y1 = box.bottom - PAD - reach.bottom;
    // a screen too small for the room: what sticks out counts like a strip of that width under something
    const lack = (Math.max(0, x0 - x1) + Math.max(0, y0 - y1)) * 100;
    const inside = (x: number, y: number): Point => ({ x: clamp(x, x0, x1), y: clamp(y, y0, y1) });
    const start = inside(p.x, p.y);
    const tries: Point[] = [start];
    for (const o of over) {
      tries.push(inside(start.x, o.bottom + PAD - reach.top), inside(start.x, o.top - PAD - reach.bottom), inside(o.right + PAD - reach.left, start.y), inside(o.left - PAD - reach.right, start.y));
    }
    const covered = (q: Point): number => {
      let area = 0;
      for (const part of parts)
        for (const o of over) {
          const w = Math.min(q.x + part.right, o.right) - Math.max(q.x + part.left, o.left);
          const h = Math.min(q.y + part.bottom, o.bottom) - Math.max(q.y + part.top, o.top);
          if (w > 0 && h > 0) area += w * h;
        }
      return area;
    };
    let best = { ...start, misfit: Infinity, choice: 0 };
    let least = Infinity;
    tries.forEach((q, i) => {
      const misfit = covered(q) + lack;
      let cost = Math.hypot(q.x - p.x, q.y - p.y) + misfit * COVERED;
      if (i === this.choice) cost *= 0.8;
      if (cost < least) {
        least = cost;
        best = { ...q, misfit, choice: i };
      }
    });
    return best;
  }

  /**
   * Lay out every step of the scene once, unseen, and note the room each part takes: at each step,
   * and at its largest over all of them. A scene being written is measured as it stands.
   */
  private rehearse(scene: Scene): void {
    const hidden = this.stage.hidden;
    this.stage.style.visibility = 'hidden';
    this.stage.hidden = false;
    // measured with both bubbles in place
    delete this.stage.dataset.tight;
    this.tight = false;
    const largest = new Map<HTMLElement, Box>();
    const steps: Rooms['steps'] = new Map();
    const last = Math.max(0, Math.min(scene.lines.length, scene.shown));
    for (const k of scene.quiet ? [last] : Array.from({ length: scene.lines.length + 1 }, (_, i) => i)) {
      this.draw(k, false);
      const full: Box[] = [];
      const tight: Box[] = [];
      for (const e of this.parts()) {
        if (e.hidden || !e.offsetWidth) continue;
        // a box centred on the origin (the narrator's, a bubble on a narrow screen) is laid out from its left edge
        const centred = (getComputedStyle(e).translate ?? '').startsWith('-50%');
        const left = e.offsetLeft - (centred ? e.offsetWidth / 2 : 0);
        const b = { left, top: e.offsetTop, right: left + e.offsetWidth, bottom: e.offsetTop + e.offsetHeight };
        // a figure's name hangs below it, and can be wider than it
        const name = e.classList.contains('comic-slot') ? e.querySelector<HTMLElement>('.comic-name') : null;
        if (name) {
          const middle = left + e.offsetWidth / 2;
          b.left = Math.min(b.left, middle - name.offsetWidth / 2);
          b.right = Math.max(b.right, middle + name.offsetWidth / 2);
          b.bottom = Math.max(b.bottom, e.offsetTop + name.offsetTop + name.offsetHeight);
        }
        largest.set(e, union(largest.get(e), b));
        full.push(b);
        // without the bubble of the line before: the figures, the narrator's box and the bubble being read
        if (!e.classList.contains('comic-bubble') || e.classList.contains('is-current')) tight.push(b);
      }
      steps.set(k, { full: roomOf(full), tight: roomOf(tight) });
    }
    this.draw(last, false);
    this.measuredAt = this.slots.left.offsetWidth;
    this.stage.hidden = hidden;
    this.stage.style.visibility = '';
    this.rooms = { all: roomOf([...largest.values()]), steps };
  }

  private clear(): void {
    this.drawn = { left: null, right: null, caption: null, current: null };
    for (const side of ['left', 'right'] as const) {
      this.slots[side].replaceChildren();
      this.slots[side].hidden = true;
      this.slots[side].classList.remove('is-new', 'is-current', 'is-speaking');
      this.bubbles[side].replaceChildren();
      this.bubbles[side].hidden = true;
      this.bubbles[side].classList.remove('is-new', 'is-current');
    }
    this.caption.hidden = true;
    this.caption.classList.remove('is-new', 'is-current');
    this.stage.hidden = true;
    delete this.stage.dataset.tight;
    this.tight = false;
    this.calm = 0;
    this.flyer.hidden = true;
    this.rooms = null;
    this.shift = null;
    this.choice = 0;
  }

  /**
   * Bring the stage to a step of the scene: only what changed is drawn again, so that only the new
   * line pops in (`lively`: with its entrance).
   */
  private draw(shown: number, lively: boolean): void {
    const scene = this.scene;
    if (!scene) return;
    const stage = stageAt(scene.lines, shown);
    this.stage.dataset.cast = stage.left && stage.right ? '2' : '1';
    for (const side of ['left', 'right'] as const) {
      const voice = stage[side];
      const was = this.drawn[side];
      const slot = this.slots[side];
      const bubble = this.bubbles[side];
      if (!voice) {
        slot.hidden = true;
        bubble.hidden = true;
        slot.replaceChildren();
        continue;
      }
      if (!was || was.figure !== voice.figure || was.name !== voice.name) {
        slot.replaceChildren(this.figure(voice.figure), el('comic-name', voice.name));
        slot.classList.remove('is-new');
        slot.hidden = false;
      }
      const speaking = stage.current === side;
      slot.classList.toggle('is-current', speaking);
      slot.classList.toggle('is-speaking', speaking && voice.line?.kind === 'say');
      bubble.classList.toggle('is-current', speaking);
      if (!sameLine(voice.line, was?.line)) {
        if (voice.line) this.fill(bubble, voice.line, voice.name, lively);
        bubble.hidden = !voice.line;
        // the line is new: the figure hops
        if (voice.line && speaking && lively) this.replay(slot);
      }
    }
    if (!sameLine(stage.caption, this.drawn.caption)) {
      this.caption.textContent = stage.caption?.text ?? '';
      this.caption.hidden = !stage.caption;
      if (stage.caption && lively) this.replay(this.caption);
      else this.caption.classList.remove('is-new');
    }
    this.caption.classList.toggle('is-current', stage.current === 'caption');
    this.drawn = stage;
  }

  private figure(id: FigureId): HTMLDivElement {
    const box = el('comic-fig');
    box.append(figureSvg(id));
    return box;
  }

  private fill(bubble: HTMLDivElement, line: TalkLine, name: string, lively: boolean): void {
    bubble.dataset.kind = line.kind;
    bubble.classList.toggle('has-art', !!line.art);
    const parts: Node[] = [];
    if (line.art) parts.push(artSvg(line.art));
    if (line.text) {
      // for screen readers: who says it
      const who = document.createElement('span');
      who.className = 'comic-who';
      who.textContent = `${name}: `;
      const text = document.createElement('p');
      text.className = 'comic-text';
      text.append(who, line.text);
      parts.push(text);
    }
    bubble.replaceChildren(...parts);
    if (lively) this.replay(bubble);
    else bubble.classList.remove('is-new');
  }

  /** Start an element's entrance again. */
  private replay(e: HTMLElement): void {
    e.classList.remove('is-new');
    // reading a layout value makes the browser take the removal in before the class comes back
    void e.offsetWidth;
    e.classList.add('is-new');
  }
}
