/**
 * Plays a lesson at one or more screen sizes and measures every step instead of picturing it: where
 * a scene's figures stand, whether anything of the scene is off screen or under the lesson's card or
 * board picture, whether only the bubble being read is left, and how many parts of the board
 * picture its panel shows. Pictures show that a lesson looks right at the size they were taken;
 * this shows where it doesn't, at sizes nobody looked at. (It is how a narrator's box too wide for
 * a phone, and a board picture hiding its newest part, were found.)
 *
 *   npm run build
 *   node tools/preview/measure.mjs [--open '#ex=philosophers'] [--sizes 1280x720,1920x1080,768x1024,390x780] \
 *     [--card] [--lang de] [--cache <folder>] [--buildings <file.geojson>]
 *
 * --open is the part of the app's address after "app/": an example or a lesson link (#ls=…).
 * Without --sizes it measures 1280x720, 1920x1080, 1280x800, 768x1024 and 390x780; without --lang, in
 * English (a German text is longer, so measure the language the class will read).
 * --card keeps the card beside the scene instead of the projector view. A lesson on an empty stage
 * needs neither --cache nor --buildings; one that shows the model needs them as play.mjs does (see
 * stage.mjs), and NODE_USE_ENV_PROXY=1 where Node needs a proxy to get out.
 *
 * For each size it prints one line per stop, with every step in the order of the presses:
 *   o0:640,380   the stop's opening, no line yet; the figures stand at 640, 380 on screen
 *   l3:640,380   three lines of the scene have come
 *   t8:640,380   the scene's eighth and last line has come, and with it the task
 *   b8:283,380   the stop's board part was added, and the board picture is open
 * and after a step what is wrong there, if anything: "one" (only the bubble being read is left),
 * "off" (something of the scene is off screen), "under" (something lies under the card or the board
 * picture), "4/7" (the board picture shows 4 of its 7 parts in full, the rest by scrolling), "fold"
 * (the Next button is out of sight: the card is not tall enough for all it holds and has to be
 * scrolled). Then how far the figures move within the stop, and a line that sums up the size. A step
 * without a scene has no place ("-").
 */

import { arg, arrived, openStage } from './stage.mjs';

const open = arg('open', '#ex=philosophers');
const sizes = arg('sizes', '1280x720,1920x1080,1280x800,768x1024,390x780').split(',');
const projector = !process.argv.includes('--card');

/** What shows at this moment, measured in the page. */
const measure = () => {
  const p = window.__yourPlace.lesson().playing;
  const c = window.__yourPlace.comic();
  const bar = document.getElementById('lesson-bar').getBoundingClientRect();
  const board = document.getElementById('lesson-board');
  const boardBox = board.getBoundingClientRect();
  const shown = [...document.querySelectorAll('#comic .comic-stage:not([hidden]) :is(.comic-slot, .comic-name, .comic-bubble, .comic-caption)')].filter(
    (e) => !e.hidden && getComputedStyle(e).display !== 'none' && !e.closest('[hidden]'),
  );
  const boxes = shown.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
  const apart = (b, o) => o.width === 0 || o.height === 0 || b.right <= o.left || b.left >= o.right || b.bottom <= o.top || b.top >= o.bottom;
  const parts = [...document.querySelectorAll('#lesson-board-list:not([hidden]) .lesson-board-part')].map((e) => e.getBoundingClientRect());
  // what of the board picture can be seen: its own panel on the projector; in the card, what the card shows of it
  const own = getComputedStyle(board).position === 'fixed';
  const top = Math.max(0, boardBox.top, own ? 0 : bar.top);
  const bottom = Math.min(innerHeight, boardBox.bottom, own ? innerHeight : bar.bottom);
  const next = document.getElementById('lesson-next').getBoundingClientRect();
  return {
    index: p.index,
    phase: p.phase,
    said: p.said,
    x: c?.x ?? null,
    y: c?.y ?? null,
    one: !!c?.tight,
    off: !boxes.every((b) => b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight),
    under: !boxes.every((b) => apart(b, bar) && apart(b, boardBox)),
    // the stop's board part was added and the board picture is open
    board: board.dataset.open === 'true' && !!document.querySelector('.lesson-board-part.is-new'),
    parts: parts.length,
    whole: parts.filter((r) => r.top >= top - 1 && r.bottom <= bottom + 1).length,
    // the Next button, where the card or the screen ends above it
    fold: next.top < bar.top - 1 || next.bottom > Math.min(bar.bottom, innerHeight) + 1,
    last: document.getElementById('lesson-next').disabled,
  };
};

for (const size of sizes) {
  const [width, height] = size.split('x').map(Number);
  const stage = await openStage({ dist: arg('dist', 'dist'), buildings: arg('buildings'), cache: arg('cache'), width, height, lang: arg('lang', 'en') });
  const { page } = stage;
  try {
    await page.goto(`${stage.site}app/${open}`);
    await page.waitForFunction(() => window.__yourPlace?.lesson()?.playing?.index === 0, null, { timeout: 60000 });
    await arrived(page);
    if (projector) {
      await page.click('#lesson-projector');
      await page.waitForTimeout(700);
    }
    const stops = new Map();
    const sum = { steps: 0, one: 0, off: 0, under: 0, cut: 0, fold: 0 };
    for (let n = 0; n < 400; n++) {
      await arrived(page);
      // a new line has popped in and the stage has stepped aside as far as it will
      await page.waitForTimeout(650);
      const s = await page.evaluate(measure);
      const cut = s.board && s.whole < s.parts;
      sum.steps++;
      for (const k of ['one', 'off', 'under', 'fold']) if (s[k]) sum[k]++;
      if (cut) sum.cut++;
      const kind = s.board ? 'b' : s.phase === 'opening' ? 'o' : s.phase === 'talk' ? 'l' : 't';
      const notes = [s.one ? 'one' : '', s.off ? 'off' : '', s.under ? 'under' : '', cut ? `${s.whole}/${s.parts}` : '', s.fold ? 'fold' : ''].filter(Boolean).join(' ');
      const list = stops.get(s.index) ?? [];
      list.push({ text: `${kind}${s.said}:${s.x === null ? '-' : `${s.x},${s.y}`}${notes ? ` (${notes})` : ''}`, x: s.x, y: s.y, board: s.board });
      stops.set(s.index, list);
      if (s.last) break;
      await page.keyboard.press('PageDown');
    }
    console.log(`\n${size}, ${projector ? 'projector view' : 'card view'}: ${open}`);
    const spread = (steps) => {
      const at = steps.filter((s) => s.x !== null);
      return at.length ? Math.max(...at.map((s) => s.x)) - Math.min(...at.map((s) => s.x)) + (Math.max(...at.map((s) => s.y)) - Math.min(...at.map((s) => s.y))) : 0;
    };
    for (const [i, list] of stops) {
      const before = spread(list.filter((s) => !s.board));
      console.log(`  stop ${i + 1}: ${list.map((s) => s.text).join(' ')} | the figures move ${before} px up to the task, ${spread(list)} px with the board picture`);
    }
    console.log(`  in all: ${sum.steps} steps; ${sum.one} with only the bubble being read, ${sum.off} with something off screen, ${sum.under} with something under the card or the board picture, ${sum.cut} where the board picture does not show all its parts, ${sum.fold} where the Next button is out of sight`);
  } finally {
    await stage.close();
  }
}
