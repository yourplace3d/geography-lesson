/**
 * End-to-end checks for presenting a lesson, run by smoke.mjs:
 * - between stops of the same place the camera flies (it rises on a far move and comes down on the
 *   new stop) instead of jumping;
 * - a stop can open with a big number or year and a sentence; its task follows on the next press,
 *   then its board part, then the next stop; going back shows a stop as it was left;
 * - a stop's spotlight fades the model outside a circle on the ground, once the camera has arrived;
 *   the next stop without one puts it out;
 * - the projector view keeps the screen for the model: the stop's text in a bar along the bottom with
 *   a small dock of buttons, the board picture at the top right only when needed;
 * - in the editor: the opening's fields and the spotlight, saved with the lesson.
 */

import { inflateSync } from 'node:zlib';

const A = { lat: 48.7765, lon: 9.1772 };
const view = (cam) => `lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5&cam=${cam}`;
// metres per degree here, as the app reckons them (geo/projection.ts)
const phi = (A.lat * Math.PI) / 180;
const M_LAT = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
const M_LON = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);
const spotAt = (e, n, r) => `${(A.lat + n / M_LAT).toFixed(5)},${(A.lon + e / M_LON).toFixed(5)},${r}`;

const FLIGHT = {
  format: 'geography-lesson',
  version: 2,
  title: 'Flug',
  lang: 'en',
  stops: [
    { title: 'Overview', task: 'Look at the whole square.', view: view('0,20,2600,0,0') },
    { title: 'West', task: 'A close look at the west.', view: view('0,35,700,-650,250') },
    { title: 'East', task: 'And now the east.', view: view('40,35,700,650,-250') },
  ],
};

const WEST = '0,35,700,-650,250';
const LESSON = {
  format: 'geography-lesson',
  version: 2,
  title: 'Die Burg',
  subject: 'hist',
  lang: 'de',
  stops: [
    { title: 'Überblick', task: 'Beschreibe, was du auf dem Modell siehst.', view: view('0,20,2600,0,0'), op: 'beschreiben' },
    {
      title: 'Die Burg',
      figure: '1250',
      headline: 'Die Burg wird zum ersten Mal in einer Urkunde genannt.',
      task: 'Erkläre, warum die Burg gerade hier steht. Nutze die Höhen und den Fluss.',
      view: view(WEST),
      op: 'erklären',
      board: 'Schutz: steile Hänge, der Fluss davor',
      focus: spotAt(-650, 250, 120),
    },
    { title: 'Ohne Licht', task: 'Vergleiche die Lage der Burg mit der Stadt und beurteile, welche Lage besser schützt.', view: view(WEST), op: 'vergleichen', expect: 'Urteil mit zwei Belegen' },
  ],
};

/** Chromium's screenshots: 8-bit RGB(A), not interlaced. */
function decodePng(buf) {
  let pos = 8;
  let width = 0;
  let height = 0;
  let type = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const kind = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (kind === 'IHDR') [width, height, type] = [data.readUInt32BE(0), data.readUInt32BE(4), data[9]];
    else if (kind === 'IDAT') idat.push(data);
    else if (kind === 'IEND') break;
    pos += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const px = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[y * stride + x - bpp] : 0;
      const b = y > 0 ? px[(y - 1) * stride + x] : 0;
      const c = x >= bpp && y > 0 ? px[(y - 1) * stride + x - bpp] : 0;
      let v = raw[y * (stride + 1) + 1 + x];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[y * stride + x] = v & 255;
    }
  }
  return { width, bpp, px };
}

/** A box of the picture: its mean colourfulness (0–1), its contrast (spread of brightness) and its mean colour. */
function region(img, x0, y0, w, h) {
  let sat = 0;
  let l1 = 0;
  let l2 = 0;
  const sum = [0, 0, 0];
  let n = 0;
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++) {
      const i = (y * img.width + x) * img.bpp;
      const [r, g, b] = [img.px[i], img.px[i + 1], img.px[i + 2]];
      const max = Math.max(r, g, b);
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sat += max ? (max - Math.min(r, g, b)) / max : 0;
      l1 += l;
      l2 += l * l;
      sum[0] += r;
      sum[1] += g;
      sum[2] += b;
      n++;
    }
  return { sat: sat / n, contrast: Math.sqrt(Math.max(0, l2 / n - (l1 / n) ** 2)), rgb: sum.map((v) => v / n) };
}

const diff = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export async function presentationChecks({ browser, base, routeAll, expect, watchConsole, waitStage, shot }) {
  await flightChecks({ browser, base, routeAll, expect, watchConsole, waitStage, shot });

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'presentation');
  page.on('dialog', (d) => d.accept());
  const info = () => page.evaluate(() => window.__yourPlace.lesson());
  const at = (i, phase) => page.waitForFunction(([n, ph]) => window.__yourPlace.lesson().playing?.index === n && (!ph || window.__yourPlace.lesson().playing.phase === ph), [i, phase]);
  const still = () => page.waitForFunction(() => !window.__yourPlace.moving(), null, { timeout: 20000, polling: 100 });
  const lit = (strength) => page.waitForFunction((s) => (s ? window.__yourPlace.spotlight()?.strength === 1 : !window.__yourPlace.spotlight()), strength, { timeout: 20000, polling: 100 });
  const shown = (sel) => page.isVisible(sel);

  await page.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
  await waitStage(page, ['ready', 'error']);
  await page.setInputFiles('#lesson-file', { name: 'burg.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(LESSON)) });
  await page.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
  const preview = await page.textContent('.lesson-stop:nth-child(2) .lesson-opening-preview');
  const spotPreview = await page.textContent('.lesson-stop:nth-child(2) .lesson-focus-preview');
  expect(preview === '1250 Die Burg wird zum ersten Mal in einer Urkunde genannt.' && spotPreview === '◎ Spotlight: 120 m around a spot', `the list shows a stop’s opening and its spotlight (“${preview}”, “${spotPreview}”)`);

  // ---- the opening: a big number and a sentence first, the task on the next press
  await page.click('#lesson-play');
  await at(0, 'task');
  await still();
  await page.keyboard.press('PageDown');
  await at(1, 'opening');
  expect(
    (await page.textContent('#lesson-figure')) === '1250' && (await shown('#lesson-headline')) && !(await shown('#lesson-task')) && !(await shown('#lesson-op')) && !(await shown('#lesson-board-add')),
    'a stop with an opening shows its big number and sentence first; the task and the board part wait',
  );
  await lit(true);
  const spot = await page.evaluate(() => window.__yourPlace.spotlight());
  expect(spot.radius === 120 && Math.abs(spot.e + 650) <= 2 && Math.abs(spot.n - 250) <= 2, `once the camera has arrived, the stop’s spotlight is lit where the teacher put it (${spot.e} E, ${spot.n} N, ${spot.radius} m)`);
  await shot(page, '46-presentation-opening-card');

  // ---- the projector view: the model takes the screen, the text runs along the bottom
  await page.click('#lesson-projector');
  await page.waitForTimeout(400);
  const bar = await page.locator('#lesson-bar').boundingBox();
  const figure = await page.$eval('#lesson-figure', (e) => parseFloat(getComputedStyle(e).fontSize));
  expect(
    !!bar && bar.x < 20 && bar.width > 1440 - 40 && bar.y + bar.height > 900 - 20 && bar.height < 900 * 0.32 && figure >= 56,
    `the projector view keeps the screen for the model: the opening in a bar along the bottom (${Math.round(bar?.height ?? 0)} px of 900, the number ${figure}px)`,
  );
  await shot(page, '47-presentation-projector-opening');
  await page.keyboard.press('PageDown');
  await at(1, 'task');
  const task = await page.$eval('#lesson-task', (e) => parseFloat(getComputedStyle(e).fontSize));
  const small = await page.$eval('#lesson-figure', (e) => parseFloat(getComputedStyle(e).fontSize));
  const taskBar = await page.locator('#lesson-bar').boundingBox();
  expect(
    (await shown('#lesson-task')) && (await shown('#lesson-op')) && (await shown('#lesson-figure')) && small < 24 && task >= 26 && taskBar.height < 900 * 0.32,
    `the next press brings the task in large type (${task}px); the opening stays above it, small (${small}px); the bar is ${Math.round(taskBar.height)} px high`,
  );
  const board = await page.locator('#lesson-board').boundingBox();
  expect(
    (await page.isHidden('#lesson-board-list')) && !!board && board.height < 70 && board.y < 60 && board.x > 1440 / 2,
    `the board picture waits as a small tab at the top right, with the button for the stop’s part (${Math.round(board?.width ?? 0)} × ${Math.round(board?.height ?? 0)} px)`,
  );
  const dock = await page.locator('.lesson-nav').boundingBox();
  expect(!!dock && dock.x > 1440 * 0.7 && dock.width < 340 && dock.y > taskBar.y, `the buttons sit in a small dock at the bar’s end (${Math.round(dock?.width ?? 0)} px wide)`);
  await shot(page, '48-presentation-projector-task');
  const withSpot = decodePng(await page.screenshot());

  // ---- the board part, then the next stop: the spotlight goes out there
  await page.keyboard.press('PageDown');
  await page.waitForFunction(() => document.querySelectorAll('.lesson-board-part').length === 1);
  const open = await page.locator('#lesson-board').boundingBox();
  expect((await shown('#lesson-board-list')) && open.width > 300 && (await info()).playing.index === 1, `the press after adds the board part: the board picture opens at the top right (${Math.round(open.width)} px wide)`);
  await shot(page, '49-presentation-projector-board');
  await page.keyboard.press('PageDown');
  await at(2, 'task');
  await lit(false);
  await still();
  await page.waitForTimeout(300);
  expect(await page.isHidden('#lesson-board-list'), 'at the next stop the board picture folds to its tab again');
  const withoutSpot = decodePng(await page.screenshot());
  await shot(page, '50-presentation-spotlight-off');
  // the same view with and without the spotlight: outside the circle the model fades back (less colour, less contrast), inside it stays
  const cx = 720;
  const cy = Math.round((900 - 180) / 2);
  const inside = [region(withSpot, cx - 50, cy - 40, 100, 80), region(withoutSpot, cx - 50, cy - 40, 100, 80)];
  const outside = [
    [region(withSpot, 40, 120, 220, 160), region(withoutSpot, 40, 120, 220, 160)],
    [region(withSpot, 1180, 220, 220, 160), region(withoutSpot, 1180, 220, 220, 160)],
  ];
  const faded = outside.every(([on, off]) => on.sat < off.sat * 0.7 && on.contrast < off.contrast * 0.6);
  const kept = diff(inside[0].rgb, inside[1].rgb) < 12;
  expect(
    faded && kept,
    `the spotlight fades the model outside its circle (colour ${outside.map(([on, off]) => `${off.sat.toFixed(2)} → ${on.sat.toFixed(2)}`).join(', ')}; contrast ${outside.map(([on, off]) => `${off.contrast.toFixed(0)} → ${on.contrast.toFixed(0)}`).join(', ')}) and keeps it inside (change ${diff(inside[0].rgb, inside[1].rgb).toFixed(1)})`,
  );
  expect(await page.isDisabled('#lesson-next'), 'on the last stop, with nothing left to show, Next is off');

  // ---- back: the stop as it was left, its spotlight lit again
  await page.keyboard.press('PageUp');
  await at(1, 'task');
  expect((await shown('#lesson-task')) && (await page.isHidden('#lesson-board-add')), 'going back shows the stop as it was left: its task in view, its board part added');
  await lit(true);

  // ---- leaving the projector view: the card again, the board unfolded
  await page.click('#lesson-projector');
  await page.waitForTimeout(300);
  const card = await page.locator('#lesson-bar').boundingBox();
  expect(card.y < 200 && card.width < 700 && (await shown('#lesson-board-list')), 'leaving the projector view brings the card back, the board picture open');

  // ---- the editor: the opening and the spotlight are kept with the lesson
  await page.click('#lesson-edit');
  await page.waitForFunction(() => !window.__yourPlace.lesson().playing);
  await page.click('.lesson-stop:nth-child(2) .lesson-pen');
  expect((await page.inputValue('.lesson-edit-figure')) === '1250' && (await page.$eval('.lesson-edit-focus', (s) => s.selectedOptions[0].textContent)) === '120 m around the pin', 'the stop’s editor shows its opening and its spotlight');
  await page.fill('.lesson-edit-figure', '1252');
  await page.fill('.lesson-edit-headline', '');
  await page.selectOption('.lesson-edit-focus', '250');
  let draft = await page.evaluate(() => JSON.parse(localStorage.getItem('gl:lesson')));
  const pin = await page.evaluate(() => window.__yourPlace.state().pin ?? window.__yourPlace.state().center);
  const [lat, lon, r] = draft.stops[1].focus.split(',').map(Number);
  expect(
    draft.stops[1].figure === '1252' && !('headline' in draft.stops[1]) && r === 250 && Math.abs(lat - pin.lat) < 1e-5 && Math.abs(lon - pin.lon) < 1e-5 && /spotlight is around where the pin is/.test(await page.textContent('#lesson-note')),
    `edits to the opening are kept, an emptied sentence removed; a new spotlight goes where the pin is (${draft.stops[1].focus})`,
  );
  await page.waitForFunction(() => window.__yourPlace.spotlight()?.radius === 250, null, { timeout: 20000 });
  await shot(page, '51-presentation-editor');
  await page.selectOption('.lesson-edit-focus', '');
  draft = await page.evaluate(() => JSON.parse(localStorage.getItem('gl:lesson')));
  expect(!('focus' in draft.stops[1]), 'no spotlight: the stop keeps none');
  await page.click('.lesson-done');
  await lit(false);
  expect(true, 'with the editor closed, nothing is lit');
  await ctx.close();

  // ---- the projector view in German, at the sizes projectors have
  for (const [width, height] of [
    [1024, 768],
    [1280, 800],
  ]) {
    const de = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'de-DE' });
    await routeAll(de);
    const p = await de.newPage();
    watchConsole(p, `presentation ${width}`);
    await p.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
    await waitStage(p, ['ready', 'error']);
    await p.setInputFiles('#lesson-file', { name: 'burg.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(LESSON)) });
    await p.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
    await p.click('#lesson-play');
    await p.click('#lesson-projector');
    await p.keyboard.press('PageDown');
    await p.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1);
    await p.waitForFunction(() => window.__yourPlace.spotlight()?.strength === 1, null, { timeout: 20000 });
    await shot(p, `52-presentation-opening-de-${width}`);
    await p.keyboard.press('PageDown');
    await p.waitForFunction(() => window.__yourPlace.lesson().playing?.phase === 'task');
    await p.waitForTimeout(300);
    const bar = await p.locator('#lesson-bar').boundingBox();
    const next = await p.locator('#lesson-next').boundingBox();
    const text = await p.$eval('#lesson-task', (e) => parseFloat(getComputedStyle(e).fontSize));
    expect(
      bar.x >= 0 && bar.x + bar.width <= width && bar.y + bar.height <= height && bar.height < height * 0.4 && next.y + next.height <= height && text >= 22 && (await p.textContent('#lesson-projector')) === 'Beamer-Ansicht beenden',
      `${width} × ${height} in German: the bar fits along the bottom (${Math.round(bar.height)} px high, task ${text}px), “Weiter” in view`,
    );
    await shot(p, `53-presentation-task-de-${width}`);
    await de.close();
  }

  // ---- dark, and with less motion asked for: the camera is at the next stop at once, the spotlight too, fading to the dark page
  const calm = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'reduce' });
  await routeAll(calm);
  const c = await calm.newPage();
  watchConsole(c, 'presentation calm');
  await c.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
  await waitStage(c, ['ready', 'error']);
  await c.setInputFiles('#lesson-file', { name: 'burg.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(LESSON)) });
  await c.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
  await c.click('#lesson-play');
  await c.click('#lesson-projector');
  await c.keyboard.press('PageDown');
  await c.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1);
  const cam = await c.evaluate(() => window.__yourPlace.camera());
  expect(Math.abs(cam.targetE + 650) < 2 && Math.abs(cam.distance - 700) < 2, `with less motion asked for, the camera is at the next stop at once (${Math.round(cam.targetE)} E, ${Math.round(cam.distance)} m)`);
  await c.waitForFunction(() => window.__yourPlace.spotlight()?.strength === 1, null, { timeout: 5000 });
  expect(true, 'and the spotlight is there without a fade');
  await c.waitForTimeout(300);
  await shot(c, '54-presentation-dark');
  await calm.close();
}

/** Between stops of the same place the camera flies: one zoom into a detail, a climb between two far details. */
async function flightChecks({ browser, base, routeAll, expect, watchConsole, waitStage, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'flight');
  page.on('dialog', (d) => d.accept());
  const at = (i) => page.waitForFunction((n) => window.__yourPlace.lesson().playing?.index === n, i);
  const camera = () => page.evaluate(() => window.__yourPlace.camera());
  const settled = () => page.waitForFunction(() => !window.__yourPlace.moving(), null, { timeout: 20000, polling: 100 });

  await page.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
  await waitStage(page, ['ready', 'error']);
  await page.setInputFiles('#lesson-file', { name: 'flug.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(FLIGHT)) });
  await page.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
  await page.click('#lesson-play');
  await at(0);
  await settled();

  /** Press Next and follow the camera until it rests: its path, and how long the flight took. */
  const fly = async () => {
    const t0 = Date.now();
    await page.click('#lesson-next');
    const path = [];
    // software rendering draws few frames: sample what the camera does, until it rests
    for (let i = 0; i < 400; i++) {
      const c = await page.evaluate(() => ({ ...window.__yourPlace.camera(), moving: window.__yourPlace.moving() }));
      path.push(c);
      if (i > 3 && !c.moving) break;
      await page.waitForTimeout(40);
    }
    return { path, ms: Date.now() - t0 };
  };

  // ---- overview to a detail: one smooth zoom, no climb first
  let f = await fly();
  await at(1);
  let end = await camera();
  expect(Math.abs(end.distance - 700) < 2 && Math.abs(end.targetE + 650) < 2 && Math.abs(end.targetN - 250) < 2, `the camera ends on the stop’s view (${Math.round(end.distance)} m away, at ${Math.round(end.targetE)} E ${Math.round(end.targetN)} N)`);
  const highest = Math.max(...f.path.map((c) => c.distance));
  expect(highest <= 2601 && f.path.length > 4, `from the overview into a detail the camera only zooms in (${f.path.length} samples, highest ${Math.round(highest)} m)`);

  // ---- detail to a far detail: the camera rises so the class sees where it goes, then comes down
  f = await fly();
  await at(2);
  end = await camera();
  const top = Math.max(...f.path.map((c) => c.distance));
  const between = f.path.filter((c) => c.targetE > -600 && c.targetE < 600);
  expect(Math.abs(end.distance - 700) < 2 && Math.abs(end.targetE - 650) < 2 && Math.abs(end.azimuth - 40) < 0.5, `it ends on the far stop (${Math.round(end.distance)} m, ${Math.round(end.targetE)} E, facing ${Math.round(end.azimuth)}°)`);
  expect(top > 1100 && between.length >= 2, `on a far move it rises on the way (up to ${Math.round(top)} m, from 700 m) and passes over the middle (${between.length} samples)`);
  expect(f.ms > 1200, `the flight takes its time (${f.ms} ms)`);

  // ---- back: the same flight the other way
  await page.click('#lesson-back');
  await at(1);
  await settled();
  end = await camera();
  expect(Math.abs(end.targetE + 650) < 2 && Math.abs(end.azimuth) < 0.5, 'Back flies to the stop before');
  await shot(page, '45-presentation-flight');
  await ctx.close();
}
