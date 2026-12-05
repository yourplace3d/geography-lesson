/**
 * The landing page: what 3D Teaching is, the ready-made lessons (each opens the app at `#tpl=<id>`),
 * and a lesson file opened straight into the app as a lesson link.
 */

import { lang, t, translatePage } from './i18n';
import { countVisit } from './count';
import { lessonHash, packLesson, parseLessonFile } from './lesson';
import { templateLang, TEMPLATES } from './templates';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

translatePage(document, t.landPageTitle);
countVisit('landing');

const lng = templateLang(lang);
$('land-ready').replaceChildren(
  ...TEMPLATES.map((tpl) => {
    const li = document.createElement('li');
    li.className = 'ready-card';
    const h = document.createElement('h3');
    h.textContent = tpl.title[lng];
    const p = document.createElement('p');
    p.textContent = tpl.summary[lng];
    const basis = document.createElement('p');
    basis.className = 'ready-basis';
    basis.textContent = tpl.basis[lng];
    const meta = document.createElement('p');
    meta.className = 'ready-basis';
    meta.textContent = t.lessonStops(tpl.stops.length);
    const a = document.createElement('a');
    a.className = 'btn btn-primary';
    a.href = `app/#tpl=${tpl.id}`;
    a.textContent = t.readyUse;
    li.append(h, p, basis, meta, a);
    return li;
  }),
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
