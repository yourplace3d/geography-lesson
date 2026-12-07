/**
 * A page to click through a lesson's pictures (made by play.mjs: one picture per press, listed in
 * its steps.json), with the lesson's texts below them: every line of every scene, the tasks, the
 * board parts and the expected answers. It shows a lesson the way it works in class, one press at a
 * time and at the viewer's own pace, without the app; and it is the page to hand to whoever reads
 * the lesson's facts against their sources.
 *
 *   node tools/preview/page.mjs --in <folder of play.mjs> [--out <file.html>] [--film <file.mp4>] [--fragment]
 *
 * The page is written into the folder of the pictures (index.html, unless --out names another file)
 * and refers to them by name, so the folder can be opened from disk or copied as it is. --film adds
 * a film (see film.mjs) by its file name, as it will lie next to the page. --fragment leaves out the
 * document around the page (doctype, head and body), for a host that wraps the page itself.
 *
 * The lesson is the one play.mjs played (steps.json names it), in the language it was played in. Its
 * texts are read from the source: src/examples.ts for an example, the link itself for #ls=…. The
 * page's own words are German for a German lesson, else English.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { arg } from './stage.mjs';

const folder = arg('in');
if (!folder) {
  console.error('usage: node tools/preview/page.mjs --in <folder of play.mjs> [--out <file.html>] [--film <file.mp4>] [--fragment]');
  process.exit(2);
}
const played = JSON.parse(readFileSync(join(folder, 'steps.json'), 'utf8'));
const film = arg('film');
const fragment = process.argv.includes('--fragment');
const out = arg('out', join(folder, 'index.html'));
const de = played.lang === 'de';

// ------------------------------------------------------------------ the lesson, from the source

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const vite = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
let lesson;
let basis = '';
let stops;
try {
  const [examples, lessons, talk, operators] = await Promise.all(['/src/examples.ts', '/src/lesson.ts', '/src/comic/talk.ts', '/src/operators.ts'].map((m) => vite.ssrLoadModule(m)));
  const params = new URLSearchParams(String(played.open).replace(/^#/, ''));
  const example = examples.exampleById(params.get('ex'));
  if (example) {
    lesson = examples.buildExample(example, de ? 'de' : 'en', { distance: (size) => size * 2 });
    basis = example.basis[de ? 'de' : 'en'];
  } else lesson = await lessons.unpackLesson(params.get('ls') ?? '');
  if (!lesson) throw new Error(`no lesson for ${played.open}`);
  const subject = lessons.lessonSubject(lesson);
  const words = lesson.lang ?? (de ? 'de' : 'en');
  stops = lesson.stops.map((s) => {
    const op = operators.operatorById(s.op);
    const level = op ? operators.levelOf(op, subject) : null;
    return { ...s, lines: talk.parseTalk(s.talk), opName: op ? op.name[words] : '', level: level ? operators.LEVEL_MARK[level] : '' };
  });
} finally {
  await vite.close();
}

// ------------------------------------------------------------------ the page's own words

const T = de
  ? {
      eyebrow: 'Vorschau · nicht veröffentlicht',
      lede: (n, clicks) => `Die Stunde zum Durchklicken, so wie sie im Unterricht läuft: ${n} Stationen, ${clicks} Klicks. Nichts geht von allein weiter.`,
      deck: 'Durchklicken',
      deckNote: 'Jedes Bild ist ein Klick auf „Weiter“. Tippe auf das Bild oder auf „Weiter“; auf dem Tablet geht auch Wischen, an der Tastatur die Pfeiltasten. Den Klick, der an jeder Station das Tafelbild ergänzt, zeigt nur das letzte Bild.',
      back: '‹ Zurück',
      next: 'Weiter ›',
      full: 'Vollbild',
      stopOf: (i, n, title) => `Station ${i} von ${n}: ${title}`,
      clickOf: (i, n) => `Klick ${i} von ${n}`,
      toStop: (i, title) => `Zu Station ${i}: ${title}`,
      film: 'Der Film',
      filmNote: 'Im Film drückt niemand: Er geht von allein weiter. Im Unterricht bestimmt die Lehrkraft das Tempo.',
      texts: 'Die Texte der Stunde',
      textsNote: (lines) => `Alle Texte so, wie sie in der Stunde stehen${lines ? `, darunter ${lines} Zeilen in Szenen: Jede Zeile kommt mit einem Klick, die gelben Kästen spricht der Erzähler` : ''}.`,
      scene: 'Szene, eine Zeile je Klick',
      thinks: 'denkt',
      narrator: 'Erzähler',
      picture: 'Bild',
      task: 'Aufgabe',
      level: (mark) => `AFB ${mark}`,
      board: 'Tafelbild',
      expect: 'Erwartungshorizont',
      teacherOnly: 'sieht nur die Lehrkraft',
      opening: 'Auftakt',
      checked: 'Die Nadel steht auf der Antwort',
      boardEnd: 'Das Tafelbild am Ende der Stunde',
      about: 'Zu den Bildern',
      aboutStage: 'Die Bilder stammen von einer Vorschau-Bühne, nicht aus der veröffentlichten App. Das Gelände ist echt (Mapzen, AWS Terrain Tiles).',
      aboutBuildings: 'Die Gebäude sind ein Ersatz: © OpenStreetMap-Mitwirkende, Overture Maps Foundation. In der App selbst kommen sie aus OpenStreetMap über OpenFreeMap, dazu Straßen, Wasser und Grün; die echte Stunde sieht deshalb etwas anders aus.',
      aboutNone: 'Auf der Bühne fehlen Gebäude, Straßen, Wasser und Grün: Die echte Stunde zeigt sie.',
      aboutPlain: 'Die Stunde läuft auf einer leeren Bühne, ohne 3D-Modell: Die Bilder zeigen sie so, wie die App sie zeigt, nichts ist ersetzt. Sie stammen aus einer Vorschau, nicht aus der veröffentlichten App.',
    }
  : {
      eyebrow: 'Preview · not published',
      lede: (n, clicks) => `The lesson to click through, the way it works in class: ${n} stops, ${clicks} clicks. Nothing moves on by itself.`,
      deck: 'Click through',
      deckNote: 'Every picture is one press of “Next”. Tap the picture or “Next”; on a tablet you can swipe as well, on a keyboard use the arrow keys. The press that adds each stop’s board part is shown only in the last picture.',
      back: '‹ Back',
      next: 'Next ›',
      full: 'Full screen',
      stopOf: (i, n, title) => `Stop ${i} of ${n}: ${title}`,
      clickOf: (i, n) => `Click ${i} of ${n}`,
      toStop: (i, title) => `To stop ${i}: ${title}`,
      film: 'The film',
      filmNote: 'In the film nobody presses: it moves on by itself. In class the teacher sets the pace.',
      texts: 'The lesson’s texts',
      textsNote: (lines) => `Every text as it stands in the lesson${lines ? `, with ${lines} lines in scenes: each line comes with one click, and the yellow boxes are the narrator’s` : ''}.`,
      scene: 'Scene, one line per click',
      thinks: 'thinks',
      narrator: 'Narrator',
      picture: 'Picture',
      task: 'Task',
      level: (mark) => `Level ${mark}`,
      board: 'Board picture',
      expect: 'Expected answer',
      teacherOnly: 'only the teacher sees it',
      opening: 'Opening',
      checked: 'The pin is on the answer',
      boardEnd: 'The board picture at the end of the lesson',
      about: 'About the pictures',
      aboutStage: 'The pictures were made on a preview stage, not in the published app. The terrain is real (Mapzen, AWS Terrain Tiles).',
      aboutBuildings: 'The buildings are a stand-in: © OpenStreetMap contributors, Overture Maps Foundation. In the app itself they come from OpenStreetMap through OpenFreeMap, with roads, water and green as well, so the real lesson looks a little different.',
      aboutNone: 'The stage has no buildings, roads, water or green: the real lesson shows them.',
      aboutPlain: 'The lesson plays on an empty stage, without the 3D model: the pictures show it as the app does, with nothing standing in. They come from a preview, not from the published app.',
    };
/** What a picture panel shows, for readers who don't see it. */
const PANELS = de
  ? { 'cave-shadows': 'die Höhle und ihre Schatten', 'cave-turn': 'einer dreht sich um: das Feuer', 'cave-sun': 'draußen, die Sonne', balance: 'die Wippe: zu wenig, Mitte, zu viel' }
  : { 'cave-shadows': 'the cave and its shadows', 'cave-turn': 'one turns round: the fire', 'cave-sun': 'outside, the sun', balance: 'the balance: too little, the middle, too much' };

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ------------------------------------------------------------------ the pictures, one per press

/** A line of a scene in words: who, how, a picture, and what is said. */
const spoken = (l) => `${l.kind === 'caption' ? T.narrator : `${l.name}${l.kind === 'think' ? ` (${T.thinks})` : ''}`}: ${l.art ? `[${T.picture}: ${PANELS[l.art] ?? l.art}] ` : ''}${l.text}`;
function describe(step) {
  const s = stops[step.stop - 1];
  if (step.shows === 'opening') return `${T.opening}: ${[s.figure, s.headline].filter(Boolean).join(' ')}`;
  if (step.shows === 'scene') return s.lines[step.said - 1] ? spoken(s.lines[step.said - 1]) : s.title;
  if (step.shows === 'checked') return T.checked;
  if (step.shows === 'board') return T.boardEnd;
  const last = step.said ? s.lines[step.said - 1] : null;
  return `${last ? `${spoken(last)} ` : ''}${T.task}: ${s.task}`;
}
const steps = played.steps.filter((s) => stops[s.stop - 1]);
const slides = steps
  .map((s, i) => `      <figure class="slide" data-stop="${s.stop}"${s.back ? ` data-back="${s.back.join(',')}"` : ''}><img src="${esc(s.file)}" alt="${esc(describe(s))}" width="${played.width}" height="${played.height}"${i ? ' loading="lazy"' : ''}></figure>`)
  .join('\n');
const jumps = stops.map((s, i) => `<button type="button" class="jump" data-stop="${i + 1}" title="${esc(T.toStop(i + 1, s.title))}" aria-label="${esc(T.toStop(i + 1, s.title))}">${i + 1}</button>`).join('');

// ------------------------------------------------------------------ the texts

function line(l) {
  const picture = l.art ? `<span class="pic">${esc(T.picture)}: ${esc(PANELS[l.art] ?? l.art)}</span> ` : '';
  if (l.kind === 'caption') return `<li class="caption"><span class="what">${esc(l.text)}</span></li>`;
  return `<li class="${l.kind}"><span class="who">${esc(l.name)}${l.kind === 'think' ? ` <i>${esc(T.thinks)}</i>` : ''}</span><span class="what">${picture}${esc(l.text)}</span></li>`;
}
const part = (label, tag, text, cls = '') => (text ? `          <dt>${esc(label)}${tag ? ` <span class="tag">${esc(tag)}</span>` : ''}</dt>\n          <dd${cls ? ` class="${cls}"` : ''}>${esc(text)}</dd>\n` : '');
const texts = stops
  .map(
    (s, i) => `      <article class="stop" id="stop-${i + 1}">
        <h3><span class="num">${i + 1}</span>${esc(s.title)}</h3>
${s.figure || s.headline ? `        <p class="opening"><strong>${esc(s.figure)}</strong> ${esc(s.headline)}</p>\n` : ''}${s.lines.length ? `        <ol class="scene" aria-label="${esc(T.scene)}">\n          ${s.lines.map(line).join('\n          ')}\n        </ol>\n` : ''}        <dl class="parts">
${part(T.task, [s.level && T.level(s.level), s.opName].filter(Boolean).join(' · '), s.task)}${part(T.board, '', s.board)}${part(T.expect, T.teacherOnly, s.expect, 'expect')}        </dl>
      </article>`,
  )
  .join('\n');
const sceneLines = stops.reduce((n, s) => n + s.lines.length, 0);

// ------------------------------------------------------------------ the page

const style = `
  /* Layout: one reading column on the app's paper ground. The pictures take the column's full width and are stepped
     through like the lesson; below them each stop's texts, its scene set like a comic script. */
  :root {
    --bg: #f4f1ec; --surface: #fbfaf7; --text: #1e1c19; --muted: #645e55; --accent: #b13a15; --line: rgba(40, 33, 24, 0.16);
    --ink: #3b2a23; --paper: #fffdf7; --caption: #fde9a8; --caption-line: #b99f45; --btn: #c8431a; --btn-ink: #ffffff;
    --font-text: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; --font-display: var(--font-text);
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) {
      --bg: #1b1a17; --surface: #24221f; --text: #f3f0ea; --muted: #b1aa9f; --accent: #ff8a61; --line: rgba(255, 255, 255, 0.14);
      --ink: #cbbdb0; --paper: #2b2925; --caption: #4b3f14; --caption-line: #927b28; --btn: #ff7a4d; --btn-ink: #1b0f08; color-scheme: dark;
    }
  }
  :root[data-theme="dark"] {
    --bg: #1b1a17; --surface: #24221f; --text: #f3f0ea; --muted: #b1aa9f; --accent: #ff8a61; --line: rgba(255, 255, 255, 0.14);
    --ink: #cbbdb0; --paper: #2b2925; --caption: #4b3f14; --caption-line: #927b28; --btn: #ff7a4d; --btn-ink: #1b0f08; color-scheme: dark;
  }
  body { margin: 0; background: var(--bg); color: var(--text); font: 400 1.0625rem/1.55 var(--font-text); }
  .page {
    max-width: 60rem; margin: 0 auto; padding-block: 2rem 4rem;
    padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px));
    display: flex; flex-direction: column; gap: 2.8rem;
  }
  header, section, footer { display: flex; flex-direction: column; gap: 0.9rem; min-width: 0; }
  .column { max-width: 46rem; width: 100%; margin-inline: auto; }
  h1, h2, h3 { font-family: var(--font-display); text-wrap: balance; margin: 0; line-height: 1.15; }
  h1 { font-size: clamp(1.75rem, 5.2vw, 2.5rem); font-weight: 700; letter-spacing: -0.01em; }
  h2 { font-size: 1.35rem; font-weight: 700; padding-top: 1.1rem; border-top: 2px solid var(--line); }
  h3 { font-size: 1.2rem; font-weight: 700; display: flex; align-items: baseline; gap: 0.6rem; }
  p { margin: 0; }
  .eyebrow { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted); }
  .lede { font-size: 1.12rem; max-width: 40rem; }
  .note { color: var(--muted); font-size: 0.95rem; max-width: 44rem; }
  :is(a, button, video, .deck):focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }

  /* the pictures: a strip that snaps to one picture; the buttons step through it without a slide */
  .stage { display: flex; flex-direction: column; gap: 0.6rem; min-width: 0; background: var(--bg); }
  .deck { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); cursor: pointer; }
  .deck::-webkit-scrollbar { display: none; }
  .slide { flex: 0 0 100%; min-width: 0; margin: 0; scroll-snap-align: start; scroll-snap-stop: always; }
  .slide img, video { display: block; width: 100%; max-width: 100%; height: auto; aspect-ratio: ${played.width} / ${played.height}; }
  video { border-radius: 10px; border: 1px solid var(--line); background: var(--surface); }
  .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.8rem; }
  .where { flex: 1 1 14rem; min-width: 0; display: flex; flex-direction: column; font-size: 0.95rem; line-height: 1.3; }
  .where b { font-weight: 650; }
  .where span { color: var(--muted); font-variant-numeric: tabular-nums; }
  .btn { font: 600 1rem/1 var(--font-text); border-radius: 999px; padding: 0.7rem 1.15rem; cursor: pointer; white-space: nowrap; border: 1px solid var(--line); background: var(--surface); color: var(--text); }
  .btn.primary { background: var(--btn); color: var(--btn-ink); border-color: transparent; }
  .btn[disabled] { opacity: 0.45; cursor: default; }
  .jumps { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .jump { font: 600 0.9rem/1.9rem var(--font-text); width: 1.9rem; height: 1.9rem; padding: 0; border-radius: 50%; border: 1px solid var(--line); background: var(--surface); color: var(--text); cursor: pointer; font-variant-numeric: tabular-nums; }
  .jump[aria-current="true"] { background: var(--ink); color: var(--paper); border-color: transparent; }
  .stage:fullscreen { padding: 12px; justify-content: center; }
  .stage:fullscreen .deck { flex: 0 1 auto; max-height: calc(100vh - 6.5rem); }
  .stage:fullscreen .slide { display: flex; align-items: center; justify-content: center; }
  .stage:fullscreen .slide img { width: auto; max-width: 100%; max-height: calc(100vh - 6.5rem); }

  .stops { display: flex; flex-direction: column; gap: 2.4rem; }
  .stop { display: flex; flex-direction: column; gap: 0.8rem; min-width: 0; }
  .num { flex: none; font: 700 0.95rem/1.7rem var(--font-display); width: 1.7rem; height: 1.7rem; text-align: center; border-radius: 50%; background: var(--ink); color: var(--paper); font-variant-numeric: tabular-nums; }
  .opening strong { color: var(--accent); font-weight: 700; }
  .scene { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: 0.5rem 0.8rem; align-items: start; }
  .scene li { display: contents; }
  .who { font-weight: 700; font-size: 0.92rem; text-align: right; padding-top: 0.5rem; overflow-wrap: anywhere; }
  .who i { display: block; font-weight: 400; font-size: 0.8rem; color: var(--muted); }
  .what { justify-self: start; min-width: 0; background: var(--paper); border: 2px solid var(--ink); border-radius: 16px; padding: 0.4rem 0.8rem 0.45rem; font-weight: 500; line-height: 1.4; }
  .think .what { border-style: dashed; border-radius: 22px; font-style: italic; }
  .caption .what { grid-column: 1 / -1; background: var(--caption); border: 2px solid var(--caption-line); border-radius: 4px; font-weight: 600; }
  .pic { display: inline-block; font: 600 0.78rem/1.5 var(--font-text); letter-spacing: 0.01em; background: var(--ink); color: var(--paper); border-radius: 5px; padding: 0 0.45rem; margin-right: 0.2rem; }
  .parts { margin: 0.4rem 0 0; display: grid; gap: 0.2rem; }
  .parts dt { font-size: 0.78rem; font-weight: 600; letter-spacing: 0.07em; text-transform: uppercase; color: var(--muted); margin-top: 0.7rem; }
  .parts dd { margin: 0; }
  .tag { font-weight: 500; letter-spacing: 0; text-transform: none; }
  .expect { font-size: 0.97rem; color: var(--muted); }
  footer h2 { font-size: 1.05rem; }
  @media (max-width: 30rem) {
    .scene { grid-template-columns: minmax(0, 1fr); gap: 0.15rem; }
    .who { text-align: left; }
    .who i { display: inline; }
    .btn { padding: 0.7rem 0.95rem; }
  }
`;

const script = `
  // Step through the pictures: buttons, a tap on the picture, the arrow keys (and a presenter's clicker) while the
  // pictures have the focus or fill the screen; a swipe scrolls the strip itself.
  (() => {
    const stage = document.getElementById('stage');
    const deck = document.getElementById('deck');
    const slides = [...deck.children];
    const titles = ${JSON.stringify(stops.map((s) => s.title))};
    const stopOf = ${JSON.stringify(stops.map((s, i) => T.stopOf(i + 1, stops.length, s.title)))};
    const back = document.getElementById('back');
    const next = document.getElementById('next');
    const stopLine = document.getElementById('where-stop');
    const clickLine = document.getElementById('where-click');
    const jumps = [...document.querySelectorAll('.jump')];
    let at = 0;
    const show = () => {
      const stop = Number(slides[at].dataset.stop);
      stopLine.textContent = stopOf[stop - 1];
      clickLine.textContent = ${JSON.stringify(T.clickOf('%i', '%n'))}.replace('%i', at + 1).replace('%n', slides.length);
      back.disabled = at === 0;
      next.disabled = at === slides.length - 1;
      for (const j of jumps) j.setAttribute('aria-current', String(Number(j.dataset.stop) === stop));
      // the next picture is ready before it is asked for
      const coming = slides[at + 1] && slides[at + 1].querySelector('img');
      if (coming) coming.loading = 'eager';
    };
    const go = (i) => {
      at = Math.max(0, Math.min(slides.length - 1, i));
      deck.scrollTo({ left: slides[at].offsetLeft - deck.offsetLeft, behavior: 'instant' });
      show();
    };
    let frame = 0;
    deck.addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const i = Math.round(deck.scrollLeft / Math.max(1, deck.clientWidth));
        if (i !== at && slides[i]) {
          at = i;
          show();
        }
      });
    });
    back.addEventListener('click', () => go(at - 1));
    next.addEventListener('click', () => go(at + 1));
    // a tap on the picture moves on, like its own Next button; a tap on the Back button in the picture goes back
    deck.addEventListener('click', (e) => {
      const r = slides[at].querySelector('img').getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const b = (slides[at].dataset.back || '').split(',').map(Number);
      go(b.length === 4 && x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] ? at - 1 : at + 1);
    });
    for (const j of jumps) j.addEventListener('click', () => go(slides.findIndex((s) => s.dataset.stop === j.dataset.stop)));
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (!(stage.contains(document.activeElement) || document.fullscreenElement === stage)) return;
      const by = ['ArrowRight', 'PageDown'].includes(e.key) ? 1 : ['ArrowLeft', 'PageUp'].includes(e.key) ? -1 : 0;
      if (!by) return;
      e.preventDefault();
      go(at + by);
    });
    addEventListener('resize', () => go(at));
    const full = document.getElementById('full');
    if (document.fullscreenEnabled && stage.requestFullscreen) {
      full.hidden = false;
      full.addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else stage.requestFullscreen().then(() => deck.focus(), () => undefined);
      });
      document.addEventListener('fullscreenchange', () => requestAnimationFrame(() => go(at)));
    }
    show();
  })();
`;

const body = `<title>${esc(lesson.title)}</title>
<style>${style}</style>

<main class="page">
  <header class="column">
    <p class="eyebrow">3D Teaching · ${esc(T.eyebrow)}</p>
    <h1>${esc(lesson.title)}</h1>
    <p class="lede">${esc(T.lede(stops.length, steps.length))}</p>
  </header>

  <section id="click" aria-labelledby="click-h">
    <h2 id="click-h">${esc(T.deck)}</h2>
    <div class="stage" id="stage">
      <div class="deck" id="deck" tabindex="0" role="group" aria-label="${esc(T.deck)}">
${slides}
      </div>
      <div class="bar">
        <button type="button" class="btn" id="back">${esc(T.back)}</button>
        <p class="where" aria-live="polite"><b id="where-stop"></b><span id="where-click"></span></p>
        <button type="button" class="btn" id="full" hidden>${esc(T.full)}</button>
        <button type="button" class="btn primary" id="next">${esc(T.next)}</button>
      </div>
    </div>
    <div class="jumps">${jumps}</div>
    <p class="note">${esc(T.deckNote)}</p>
  </section>
${
  film
    ? `
  <section id="film" class="column" aria-labelledby="film-h">
    <h2 id="film-h">${esc(T.film)}</h2>
    <video controls playsinline preload="none" poster="${esc(steps[Math.min(4, steps.length - 1)].file)}"><source src="${esc(film)}" type="video/mp4"></video>
    <p class="note">${esc(T.filmNote)}</p>
  </section>
`
    : ''
}
  <section id="texts" class="column" aria-labelledby="texts-h">
    <h2 id="texts-h">${esc(T.texts)}</h2>
    <p class="note">${esc(T.textsNote(sceneLines))}</p>
${basis ? `    <p class="note">${esc(basis)}</p>\n` : ''}    <div class="stops">
${texts}
    </div>
  </section>

  <footer id="about" class="column">
    <h2>${esc(T.about)}</h2>
    <p class="note">${esc(played.model === false ? T.aboutPlain : `${T.aboutStage} ${played.buildings ? T.aboutBuildings : T.aboutNone}`)}</p>
  </footer>
</main>

<script>${script}</script>
`;

writeFileSync(out, fragment ? body : `<!doctype html>\n<html lang="${de ? 'de' : 'en'}">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n</head>\n<body>\n${body}</body>\n</html>\n`);
console.log(`${out}: ${steps.length} pictures, ${stops.length} stops, ${sceneLines} lines of scenes`);
