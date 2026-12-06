/**
 * Ready-made lessons in the app: the list on the start screen, and making one for a place. A teacher
 * picks a lesson (here or on the landing page, which links to `#tpl=<id>`), searches their place, and
 * once the model is ready it is measured: a place that fits becomes the lesson being built, one that
 * doesn't is refused with the reason, and the teacher can search another.
 */

import { lang, t } from '../i18n';
import { count } from '../count';
import type { Lesson } from '../lesson';
import type { LngLat } from '../geo/projection';
import { adaptTemplate, checkPlace, measure, templateById, templateLang, TEMPLATES, type LessonTemplate, type PlaceStats } from '../templates';

export interface ReadyHost {
  /** the place shown, once its model is ready; null before */
  place(): { center: LngLat; size: number; stats: PlaceStats; name: string } | null;
  /** load the place shown again at this size (the lesson is made once it is ready) */
  resize(size: number): void;
  /** how far the camera stands to show a whole square of this size */
  distance(size: number): number;
  /** the latest clear satellite picture of the place, or null (it may take a while) */
  satellite(): Promise<string | null>;
  /** make this the lesson being built; false if the teacher kept the one they had */
  useLesson(lesson: Lesson): boolean;
  /** ask the teacher to search a place */
  askForPlace(message: string): void;
  say(message: string, ms?: number): void;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** The URL part that picks a ready-made lesson: `#tpl=hometown` */
export function readTemplateHash(hash: string): string | null {
  const id = new URLSearchParams(hash.replace(/^[#?]/, '')).get('tpl');
  return id && templateById(id) ? id : null;
}

export class ReadyLessons {
  private pending: LessonTemplate | null = null;
  private busy = false;

  constructor(private readonly host: ReadyHost) {
    this.renderList();
  }

  debugInfo(): unknown {
    return { pending: this.pending?.id ?? null, busy: this.busy };
  }

  /** The teacher picked a lesson: make it for the place shown, or ask for one. */
  choose(id: string): void {
    const template = templateById(id);
    if (!template) return;
    this.pending = template;
    const here = this.host.place();
    if (!here) {
      // the place searched next opens at the lesson's size
      this.host.resize(template.size);
      this.host.askForPlace(t.readySearch(template.title[templateLang(lang)]));
      return;
    }
    if (here.size !== template.size) {
      this.host.resize(template.size);
      return;
    }
    void this.make();
  }

  /** A place finished loading: if a lesson is waiting for one, make it. */
  placeReady(): void {
    if (this.pending && !this.busy) void this.make();
  }

  private async make(): Promise<void> {
    const template = this.pending;
    const here = this.host.place();
    if (!template || !here) return;
    if (here.size !== template.size) {
      this.host.resize(template.size);
      return;
    }
    const lng = templateLang(lang);
    const failed = checkPlace(template, here.stats);
    if (failed.length) {
      const r = failed[0];
      const value = measure(here.stats, r.measure);
      this.host.askForPlace(t.readyDoesNotFit(template.title[lng], t.readyNeeds(r.measure, r.min ?? null, r.max ?? null, value)));
      return;
    }
    this.busy = true;
    try {
      const image = template.stops.some((s) => s.satellite) ? await this.host.satellite() : null;
      // the place may have changed while the picture was looked for
      const now = this.host.place();
      if (!now || now.center.lat !== here.center.lat || now.center.lon !== here.center.lon || this.pending !== template) return;
      const lesson = adaptTemplate(template, here.center, lng, { distance: (s) => this.host.distance(s), image, place: here.name, stats: here.stats });
      this.pending = null;
      if (!this.host.useLesson(lesson)) return;
      count('ready', template.id);
      this.host.say(t.readyMade(lesson.stops.length), 7000);
    } finally {
      this.busy = false;
    }
  }

  private renderList(): void {
    const list = $('ready-list');
    if (!list) return;
    const lng = templateLang(lang);
    list.replaceChildren(
      ...TEMPLATES.map((tpl) => {
        const li = document.createElement('li');
        li.className = 'ready-item';
        const h = document.createElement('h3');
        h.textContent = tpl.title[lng];
        const p = document.createElement('p');
        p.textContent = tpl.summary[lng];
        const basis = document.createElement('p');
        basis.className = 'ready-basis';
        basis.textContent = tpl.basis[lng];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-primary ready-use';
        b.textContent = t.readyUse;
        b.dataset.template = tpl.id;
        b.addEventListener('click', () => this.choose(tpl.id));
        li.append(h, p, basis, b);
        return li;
      }),
    );
  }
}
