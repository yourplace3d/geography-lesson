/**
 * A short film of a lesson being played on the stage (stage.mjs: real terrain, buildings from a
 * GeoJSON file), frame by frame, so that it runs at the right speed however slowly this machine
 * draws. The page's clock is stepped by hand (timers, animation frames and performance.now, with
 * Playwright's clock), and so are its CSS animations and transitions (each is paused and moved to
 * its place in time): the camera's flights, the figures of a scene and their bubbles all move as
 * they would in class.
 *
 *   npm run build
 *   NODE_USE_ENV_PROXY=1 node tools/preview/film.mjs --out <file.mp4> --cache <folder> \
 *     [--open '#ex=philosophers'] [--buildings <file.geojson>] [--lang de] [--size 1280x720] [--fps 15] \
 *     [--from 2] [--said 0] [--presses 5] [--hold 2.4] [--pace 0.45] [--card]
 *
 * The film starts at stop --from (1 is the first) as it shows after --said presses of Next (0: as it
 * opens), and then presses Next --presses times. Each step is held long enough to read: --pace
 * seconds for every word that came with the press, on top of 1.5 s, and at least --hold seconds
 * (longer while the camera flies). In class nothing moves on by itself, the teacher presses; a film
 * has to press for the viewer, and one that presses every two or three seconds is too fast to read.
 * So a film is the exception: play.mjs and page.mjs make pictures to click through, which is how the
 * lesson works. --card keeps the card beside the model instead of the projector view. Needs ffmpeg.
 * Where the model shows, the buildings are not the app's own: see stage.mjs before showing a film
 * to anyone. A lesson on an empty stage (no model) needs neither --cache nor --buildings.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { arg, arrived, openStage } from './stage.mjs';

const out = arg('out');
if (!out) {
  console.error('usage: node tools/preview/film.mjs --out <file.mp4> [--cache <folder>] [--open "#ex=philosophers"] [--buildings <file.geojson>] [--lang de] [--size 1280x720] [--fps 15] [--from 2] [--said 0] [--presses 5] [--hold 2.4] [--pace 0.45] [--card]');
  process.exit(2);
}
const open = arg('open', '#ex=philosophers');
const [width, height] = arg('size', '1280x720').split('x').map(Number);
const fps = Number(arg('fps', '15'));
const from = Math.max(1, Number(arg('from', '1')));
const said = Math.max(0, Number(arg('said', '0')));
const presses = Math.max(0, Number(arg('presses', '5')));
const hold = Number(arg('hold', '2.4'));
const pace = Number(arg('pace', '0.45'));
const projector = !process.argv.includes('--card');
const frames = mkdtempSync(join(tmpdir(), 'film-'));
mkdirSync(dirname(resolve(out)), { recursive: true });

const stage = await openStage({ dist: arg('dist', 'dist'), buildings: arg('buildings'), cache: arg('cache'), width, height, lang: arg('lang', 'en') });
const { page } = stage;
const playing = () => page.evaluate(() => window.__yourPlace.lesson().playing);
/** How many words there are to read in what the last press brought: the opening, a line of the scene, or the task. */
const wordsToRead = () =>
  page.evaluate(() => {
    const words = (text) => (text ?? '').trim().split(/\s+/).filter(Boolean).length;
    const p = window.__yourPlace.lesson().playing;
    const text = (id) => (document.getElementById(id)?.hidden ? '' : document.getElementById(id)?.textContent);
    if (p.phase === 'opening') return words(text('lesson-figure')) + words(text('lesson-headline'));
    const c = window.__yourPlace.comic();
    const line = c ? (c.current === 'caption' ? c.caption : c[c.current]?.text) : '';
    // the task comes with the scene's last line, or alone
    return (p.said ? words(line) : 0) + (p.phase === 'task' ? words(text('lesson-task')) : 0);
  });
/** Seconds a step is held so that it can be read. */
const readingTime = async () => Math.max(hold, 1.5 + pace * (await wordsToRead()));
/** the camera stands still, and a scene's figures (if the stop has one) stand there */
const settled = () => page.evaluate(() => !window.__yourPlace.moving() && window.__yourPlace.comic()?.arrived !== false);

try {
  // the clock runs as usual until the film starts
  await page.clock.install();
  await page.goto(`${stage.site}app/${open}`);
  await page.waitForFunction(() => window.__yourPlace?.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  await arrived(page);
  if (projector) {
    await page.click('#lesson-projector');
    await page.waitForTimeout(800);
  }
  if (from > 1) {
    // the lesson's own link, at the stop
    await page.evaluate((s) => (location.hash = location.hash.replace(/&s=\d+$/, `&s=${s}`)), from);
    await page.waitForFunction((k) => window.__yourPlace.lesson().playing?.index === k, from - 1, { timeout: 30000 });
  }
  await arrived(page);
  for (let i = 0; i < said; i++) {
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(300);
  }
  await page.waitForFunction(() => window.__yourPlace.comic()?.arrived !== false && (!window.__yourPlace.spotlight() || window.__yourPlace.spotlight().strength >= 1), null, { timeout: 30000, polling: 200 }).catch(() => undefined);
  await page.waitForTimeout(1500);
  console.log('the film starts at', JSON.stringify(await playing()));

  // from here on time moves only when the film says so
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50));
  const step = 1000 / fps;
  let t = 0;
  let n = 0;
  const frame = async () => {
    await page.clock.fastForward(step);
    t += step;
    // the page's CSS animations and transitions: each paused, and moved to where it is by now
    await page.evaluate((now) => {
      const started = (window.__film ??= new Map());
      for (const a of document.getAnimations()) {
        if (!started.has(a)) {
          started.set(a, now);
          a.pause();
        }
        a.currentTime = now - started.get(a);
      }
    }, t);
    await page.screenshot({ path: join(frames, `${String(n++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92, timeout: 120000 });
  };
  /** Hold what shows: at least `seconds`, and until the camera has arrived (20 s at most). */
  const run = async (seconds) => {
    const least = Math.round(seconds * fps);
    for (let i = 0; i < 20 * fps; i++) {
      await frame();
      if (i + 1 >= least && (await settled())) break;
    }
  };
  await run(await readingTime());
  for (let i = 0; i < presses; i++) {
    const before = await playing();
    await page.keyboard.press('PageDown');
    const now = await playing();
    const seconds = await readingTime();
    console.log(`press ${i + 1}: stop ${now.index + 1}, ${now.phase}, line ${now.said} of ${now.lines}, held ${seconds.toFixed(1)} s (${n} frames so far)`);
    // on to another stop: the flight, then a moment for the place before anyone speaks
    await run(now.index !== before.index ? seconds + 0.8 : seconds);
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(frames, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  console.log(`${out}: ${n} frames, ${(n / fps).toFixed(1)} s`);
} finally {
  await stage.close();
  rmSync(frames, { recursive: true, force: true });
}
