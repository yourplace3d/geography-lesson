/**
 * Plays a lesson on the stage (stage.mjs: real terrain and satellite pictures, buildings from a
 * GeoJSON file) and takes a picture of every step: each stop's opening (if it has one), its scene
 * line by line (if it has one), its task, a spot-checked task with the pin on the answer, the last
 * board picture, and the builder.
 *
 *   npm run build
 *   NODE_USE_ENV_PROXY=1 node tools/preview/play.mjs --out <folder> --cache <folder> \
 *     [--open '#ex=athens'] [--buildings <file.geojson>] [--lang de] [--size 1280x800] [--scale 2] [--jpg] [--card]
 *
 * A lesson on an empty stage (no model: #ex=philosophers) needs neither --cache nor --buildings, and
 * no way out to the internet; without --cache the picture of the builder is left out, since the
 * builder opens the stop's place.
 *
 * --open is the part of the app's address after "app/": an example (#ex=athens, the default) or a
 * lesson link (#ls=…). --card keeps the card beside the model instead of the projector view.
 * --jpg writes JPEGs instead of PNGs (a fifth of the size: for a page of many pictures).
 * Pictures: 01a-opening.png, 01s1-scene.png (the scene after its first line), 01b-task.png,
 * 03c-checked.png, …, 07d-board.png, 90-builder.png; and steps.json, which lists them in the order
 * of the presses (page.mjs makes a page to click through from it).
 * Where the model shows, the buildings are not the app's own: see stage.mjs before showing a
 * picture to anyone.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { arg, arrived, openStage, toLocal } from './stage.mjs';

const out = arg('out');
if (!out) {
  console.error('usage: node tools/preview/play.mjs --out <folder> [--cache <folder>] [--open "#ex=athens"] [--buildings <file.geojson>] [--lang de] [--size 1280x800] [--scale 2] [--jpg] [--card]');
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const open = arg('open', '#ex=athens');
const [width, height] = arg('size', '1280x800').split('x').map(Number);
const projector = !process.argv.includes('--card');

/** The lesson a lesson link carries (src/lesson.ts): its stops are arrays, [title, task, view, check, …]. */
function lessonOf(hash) {
  const code = new URLSearchParams(hash.replace(/^#/, '')).get('ls') ?? '';
  const bytes = Buffer.from(code.slice(1), 'base64url');
  return JSON.parse((code[0] === 'z' ? inflateRawSync(bytes) : bytes).toString('utf8'));
}

const stage = await openStage({ dist: arg('dist', 'dist'), buildings: arg('buildings'), cache: arg('cache'), width, height, scale: Number(arg('scale', '1')), lang: arg('lang', 'en') });
const { page } = stage;
const jpg = process.argv.includes('--jpg');
/** the pictures in the order of the presses: which stop (from 1), what it shows, and how many lines of its scene have come */
const steps = [];
const shot = async (name, step = null) => {
  const file = `${name}.${jpg ? 'jpg' : 'png'}`;
  await page.screenshot({ path: join(out, file), timeout: 120000, ...(jpg ? { type: 'jpeg', quality: 86 } : {}) });
  if (!step) return;
  // where the lesson's own Back button is in the picture (as shares of its width and height): a tap there goes back
  const back = await page.evaluate(() => {
    const b = document.getElementById('lesson-back');
    const r = b?.getBoundingClientRect();
    return r?.width ? [r.left / innerWidth, r.top / innerHeight, r.right / innerWidth, r.bottom / innerHeight].map((v) => Math.round(v * 1000) / 1000) : null;
  });
  steps.push({ file, ...step, back });
};
const playing = () => page.evaluate(() => window.__yourPlace.lesson().playing);
/** The spotlight fades in once the camera has arrived. */
const lit = async () => {
  await page.waitForFunction(() => !window.__yourPlace.spotlight() || window.__yourPlace.spotlight().strength >= 1, null, { timeout: 20000, polling: 200 }).catch(() => undefined);
  await page.waitForTimeout(300);
};

try {
  await page.goto(`${stage.site}app/${open}`);
  await page.waitForFunction(() => window.__yourPlace?.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  const lesson = lessonOf(await page.evaluate(() => location.hash));
  // a stop's 12th part says what it shows in the model's place (src/lesson.ts)
  const model = lesson.s.some((s) => s[11] !== 'stage');
  console.log(`“${lesson.t}”: ${lesson.s.length} stops${model ? '' : ', all on an empty stage (no model)'}`);
  await arrived(page);
  if (model) console.log('model:', JSON.stringify(await page.evaluate(() => window.__yourPlace.stats())));
  if (projector) {
    await page.click('#lesson-projector');
    await page.waitForTimeout(800);
    await arrived(page);
  }

  // the hint an example opens with ("Next goes on step by step …") is gone after a few seconds: it is not part of the lesson
  await page.waitForFunction(() => document.getElementById('toast')?.hidden !== false, null, { timeout: 20000, polling: 250 }).catch(() => undefined);

  for (let i = 0; i < lesson.s.length; i++) {
    const [title, , view, check] = lesson.s[i];
    await page.waitForFunction((k) => window.__yourPlace.lesson().playing?.index === k, i, { timeout: 60000 });
    await arrived(page);
    if (/(^|&)im=/.test(view)) {
      // the stop's satellite picture takes a moment to load
      await page.waitForFunction(() => ['shown', 'none', 'error'].includes(window.__yourPlace.satellite()?.view), null, { timeout: 120000, polling: 500 }).catch(() => undefined);
      console.log(`stop ${i + 1}: satellite picture ${JSON.stringify(await page.evaluate(() => window.__yourPlace.satellite()?.view))}`);
      await page.waitForTimeout(800);
    }
    await lit();
    const n = String(i + 1).padStart(2, '0');
    console.log(`stop ${i + 1} “${title}”: ${(await playing()).phase}, spotlight ${JSON.stringify(await page.evaluate(() => window.__yourPlace.spotlight()))}`);
    if ((await playing()).phase === 'opening') {
      await shot(`${n}a-opening`, { stop: i + 1, shows: 'opening', said: 0 });
      await page.click('#lesson-next');
      await page.waitForTimeout(500);
    }
    // the stop's scene: a picture after each line but the last, which shows with the task
    for (;;) {
      const p = await playing();
      if (p.phase !== 'talk') break;
      await page.waitForFunction(() => window.__yourPlace.comic()?.arrived !== false, null, { timeout: 20000, polling: 200 }).catch(() => undefined);
      await page.waitForTimeout(900);
      await shot(`${n}s${p.said}-scene`, { stop: i + 1, shows: 'scene', said: p.said });
      await page.click('#lesson-next');
      await page.waitForTimeout(300);
    }
    await page.waitForTimeout(900);
    await shot(`${n}b-task`, { stop: i + 1, shows: 'task', said: (await playing()).said });

    // a task checked against a spot: put the pin on it, where it shows on screen, and check
    const spot = /^p:(-?[\d.]+),(-?[\d.]+),\d+$/.exec(check ?? '');
    if (spot) {
      const centre = new URLSearchParams(view);
      const want = toLocal({ lat: Number(centre.get('lat')), lon: Number(centre.get('lon')) }, Number(spot[1]), Number(spot[2]));
      const at = await page.evaluate((w) => {
        let best = null;
        for (let x = 20; x < innerWidth - 20; x += 8)
          for (let y = 20; y < innerHeight - 20; y += 8) {
            // only where the model itself is on top, not under the stop's text or a button
            if (document.elementFromPoint(x, y)?.id !== 'scene') continue;
            const hit = window.__yourPlace.pick(x, y);
            if (!hit) continue;
            const d = Math.hypot(hit.e - w.e, hit.n - w.n);
            if (!best || d < best.d) best = { x, y, d: Math.round(d) };
          }
        return best;
      }, want);
      if (at) {
        await page.mouse.click(at.x, at.y);
        await page.waitForTimeout(400);
        await page.click('#lesson-check-btn');
        await page.waitForTimeout(400);
        console.log(`stop ${i + 1}: pin ${at.d} m from the answer: “${await page.textContent('#lesson-check-result')}”`);
        await shot(`${n}c-checked`, { stop: i + 1, shows: 'checked', said: (await playing()).said });
      } else console.log(`stop ${i + 1}: the answer is not in view`);
    }

    // the stop's board part, then on
    const hadBoard = await page.isVisible('#lesson-board-add');
    if (hadBoard) {
      await page.click('#lesson-next');
      await page.waitForTimeout(500);
    }
    if (i === lesson.s.length - 1) {
      if (hadBoard) await shot(`${n}d-board`, { stop: i + 1, shows: 'board', said: (await playing()).said });
    } else await page.click('#lesson-next');
  }
  writeFileSync(join(out, 'steps.json'), `${JSON.stringify({ open, lang: arg('lang', 'en'), width, height, model, buildings: model && !!arg('buildings'), steps }, null, 1)}\n`);

  // "Change this lesson": the builder, which opens the stop's place (so it needs the terrain)
  if (model || arg('cache')) {
    if (projector) {
      await page.click('#lesson-projector');
      await page.waitForTimeout(500);
    }
    await page.click('#lesson-edit');
    await page.waitForTimeout(800);
    await arrived(page, 120000).catch(() => undefined);
    await shot('90-builder');
    console.log('builder:', await page.textContent('#lesson-levels'));
  }
} finally {
  await stage.close();
}
