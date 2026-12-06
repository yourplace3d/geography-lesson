/**
 * Tries views for one stop of a lesson, on the stage (stage.mjs): goes to the stop, shows its task,
 * then sets each candidate camera and takes a picture, to choose a stop's view by eye.
 *
 *   npm run build
 *   NODE_USE_ENV_PROXY=1 node tools/preview/cameras.mjs --stop 4 --out <folder> --cache <folder> \
 *     --cameras '[{"name":"west","at":[37.97833,23.72061],"azimuth":270,"tilt":45,"zoom":0.4}]' \
 *     [--open '#ex=athens'] [--buildings <file.geojson>] [--lang de] [--size 1280x800] [--card]
 *
 * A camera is what an example's stop has (src/examples.ts): the point it looks at (latitude,
 * longitude), the direction it looks from (0 = from the south, 90 = from the east), its tilt from
 * straight down, and how far out (1 = the whole square). Pictures: cam-<stop>-<name>.png.
 * The buildings are not the app's own: see stage.mjs before showing a picture to anyone.
 */

import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { arg, arrived, openStage, toLocal } from './stage.mjs';

const out = arg('out');
const stop = Number(arg('stop', '0'));
let cameras = null;
try {
  cameras = JSON.parse(arg('cameras', ''));
} catch {
  // said below
}
if (!out || !(stop >= 1) || !Array.isArray(cameras)) {
  console.error('usage: node tools/preview/cameras.mjs --stop <number> --out <folder> --cache <folder> --cameras \'[{"name":"a","at":[lat,lon],"azimuth":0,"tilt":45,"zoom":0.5}]\' [--open "#ex=athens"] [--buildings <file.geojson>]');
  process.exit(2);
}
mkdirSync(out, { recursive: true });
const [width, height] = arg('size', '1280x800').split('x').map(Number);
const projector = !process.argv.includes('--card');

const stage = await openStage({ dist: arg('dist', 'dist'), buildings: arg('buildings'), cache: arg('cache'), width, height, lang: arg('lang', 'en') });
const { page } = stage;
try {
  await page.goto(`${stage.site}app/${arg('open', '#ex=athens')}`);
  await page.waitForFunction(() => window.__yourPlace?.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  await arrived(page);
  if (projector) await page.click('#lesson-projector');
  // Next (a clicker's Page Down) until the stop shows, then once more for its task after an opening
  for (let i = 0; i < 80 && (await page.evaluate(() => window.__yourPlace.lesson().playing.index)) < stop - 1; i++) await page.keyboard.press('PageDown');
  await arrived(page);
  if ((await page.evaluate(() => window.__yourPlace.lesson().playing.phase)) === 'opening') await page.keyboard.press('PageDown');
  await page.waitForTimeout(1500);
  const { centre, size } = await page.evaluate(() => ({ centre: window.__yourPlace.state().center, size: window.__yourPlace.state().size }));
  const whole = await page.evaluate((s) => window.__yourPlace.squareDistance(s), size);
  for (const c of cameras) {
    const { e, n } = toLocal(centre, c.at[0], c.at[1]);
    await page.evaluate((cam) => window.__yourPlace.setCamera(cam), { azimuth: c.azimuth, tilt: c.tilt, distance: whole * c.zoom, targetE: e, targetN: n });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: join(out, `cam-${stop}-${c.name}.png`), timeout: 120000 });
    console.log(`cam-${stop}-${c.name}.png`);
  }
} finally {
  await stage.close();
}
