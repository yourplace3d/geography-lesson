/**
 * The landing page: what 3D Teaching is, the example lesson (it plays in the app at `#ex=<id>`), the
 * ready-made lessons (each opens the app at `#tpl=<id>`), and a lesson file opened straight into the
 * app as a lesson link.
 */

import { lang, t, translatePage } from './i18n';
import { countVisit } from './count';
import { lessonHash, packLesson, parseLessonFile } from './lesson';
import { templateLang, TEMPLATES } from './templates';
import { EXAMPLES } from './examples';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

translatePage(document, t.landPageTitle);
countVisit('landing');

const lng = templateLang(lang);

/** A lesson's card: its title, what it is about, where it comes from in the curriculum, how many stops, and the way in. */
function card(title: string, summary: string, basis: string, stops: number, href: string, label: string): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'ready-card';
  const h = document.createElement('h3');
  h.textContent = title;
  const p = document.createElement('p');
  p.textContent = summary;
  const from = document.createElement('p');
  from.className = 'ready-basis';
  from.textContent = basis;
  const meta = document.createElement('p');
  meta.className = 'ready-basis';
  meta.textContent = t.lessonStops(stops);
  const a = document.createElement('a');
  a.className = 'btn btn-primary';
  a.href = href;
  a.textContent = label;
  li.append(h, p, from, meta, a);
  return li;
}

$('land-example').replaceChildren(...EXAMPLES.map((ex) => card(ex.title[lng], ex.summary[lng], ex.basis[lng], ex.stops.length, `app/#ex=${ex.id}`, t.exampleOpen)));
$('land-ready').replaceChildren(
  ...TEMPLATES.map((tpl) => card(tpl.title[lng], tpl.summary[lng], tpl.basis[lng], tpl.stops.length, `app/#tpl=${tpl.id}`, t.readyUse)),
);

const file = $<HTMLInputElement>('land-file');
$('land-open').addEventListener('click', () => file.click());
file.addEventListener('change', async () => {
  const f = file.files?.[0];
  file.value = '';
  if (!f) return;
  const lesson = f.size < 2_000_000 ? parseLessonFile(await f.text()) : null;
  const note = $('land-note');
  if (!lesson) {
    note.textContent = t.lessonBadFile;
    note.hidden = false;
    return;
  }
  location.href = `app/#${lessonHash(await packLesson(lesson), 0)}`;
});
