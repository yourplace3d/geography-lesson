/**
 * The example lesson in the app: listed on the start screen, and opened by the landing page's link
 * (`#ex=athens`). It is made for this screen and played at once, as the class would see it; "Change
 * this lesson" then shows how it is built.
 */

import { lang, t } from '../i18n';
import { count } from '../count';
import type { Lesson } from '../lesson';
import { buildExample, exampleById, EXAMPLES } from '../examples';
import { templateLang } from '../templates';

export interface ExampleHost {
  /** how far the camera stands to show a whole square of this size */
  distance(size: number): number;
  /** play this lesson; false if it couldn't be */
  present(lesson: Lesson): Promise<boolean>;
  say(message: string, ms?: number): void;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export class ExampleLessons {
  constructor(private readonly host: ExampleHost) {
    this.renderList();
  }

  /** Play the example in the visitor's language (German, else English). */
  async open(id: string): Promise<void> {
    const example = exampleById(id);
    if (!example) return;
    const lesson = buildExample(example, templateLang(lang), { distance: (size) => this.host.distance(size) });
    if (!(await this.host.present(lesson))) return;
    count('ready', example.id);
    this.host.say(t.exampleStarted, 9000);
  }

  private renderList(): void {
    const list = $('example-list');
    if (!list) return;
    const lng = templateLang(lang);
    list.replaceChildren(
      ...EXAMPLES.map((ex) => {
        const li = document.createElement('li');
        li.className = 'ready-item example-item';
        const h = document.createElement('h3');
        h.textContent = ex.title[lng];
        const p = document.createElement('p');
        p.textContent = ex.summary[lng];
        const basis = document.createElement('p');
        basis.className = 'ready-basis';
        basis.textContent = ex.basis[lng];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-primary example-open';
        b.textContent = t.exampleOpen;
        b.dataset.example = ex.id;
        b.addEventListener('click', () => void this.open(ex.id));
        li.append(h, p, basis, b);
        return li;
      }),
    );
  }
}
