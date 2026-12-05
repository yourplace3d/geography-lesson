/**
 * End-to-end checks for lessons, run by smoke.mjs: a teacher collects three views as stops (two of
 * one place, one of another), writes titles and tasks, puts them in order, and starts the lesson;
 * the player shows a stop at a time and the link names the lesson; a pupil opens the link on
 * another device and sees the same stops; a link to stop 2; a damaged link; the lesson as a file
 * and back; a file that isn't one; "Change this lesson"; a reload keeps the lesson being built;
 * and a phone.
 */

import { readFileSync } from 'node:fs';

const A = { lat: 48.7765, lon: 9.1772 };
const B = { lat: 48.81, lon: 9.21 };

export async function lessonChecks({ browser, base, routeAll, expect, watchConsole, waitStage, settle, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1, acceptDownloads: true });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'lesson');
  page.on('dialog', (d) => d.accept());
  const info = (p = page) => p.evaluate(() => window.__yourPlace.lesson());
  const st = (p = page) => p.evaluate(() => window.__yourPlace.state());
  const hash = (p = page) => p.evaluate(() => location.hash);
  const near = (c, place) => !!c && Math.abs(c.lat - place.lat) < 1e-4 && Math.abs(c.lon - place.lon) < 1e-4;

  // ---- building: nothing yet, then three stops
  await page.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
  await waitStage(page, ['ready', 'error']);
  expect((await info()).stops === 0 && (await page.isVisible('#lesson-add')) && (await page.isVisible('#lesson-intro')) && (await page.isHidden('#lesson-actions')) && (await page.isHidden('#lesson-bar')), 'a lesson starts empty: one button, “Add this view as a stop”, and a line on what a lesson is');

  await page.click('#lesson-add');
  expect((await info()).stops === 1 && (await info()).editing === 0 && (await page.isVisible('.lesson-edit-title')), 'adding a view makes stop 1 and opens its title and task');
  await page.fill('.lesson-edit-title', 'Überblick');
  await page.fill('.lesson-edit-task', 'Wo ist es steil? Begründe.');
  await page.click('.lesson-done');
  expect(/1\. Überblick/.test(await page.textContent('.lesson-go')) && /Wo ist es steil/.test(await page.textContent('.lesson-task-preview')), 'the stop shows its number, title and task in the list');

  // the same place, another view: contour lines on, taller terrain, the camera turned
  await page.click('#contour-switch');
  await page.evaluate(() => {
    const yp = window.__yourPlace;
    yp.setCamera({ ...yp.camera(), azimuth: 120, tilt: 35 });
  });
  await settle(page, 500);
  await page.click('#lesson-add');
  await page.fill('.lesson-edit-title', 'Höhenlinien');
  await page.fill('.lesson-edit-task', 'Zeile 1\nZeile 2');
  await page.click('.lesson-done');

  // another place
  await page.evaluate((b) => (location.hash = `#lat=${b.lat}&lon=${b.lon}&km=1&ex=3`), B);
  await page.waitForFunction((b) => Math.abs((window.__yourPlace.state().center?.lat ?? 0) - b.lat) < 1e-4 && window.__yourPlace.stage === 'ready', B, { timeout: 60000 });
  await page.click('#lesson-add');
  await page.fill('.lesson-edit-title', 'Vergleich');
  await page.click('.lesson-done');
  await page.fill('#lesson-name', 'Relief lesen');
  expect((await info()).stops === 3 && (await page.textContent('#lesson-summary')) === '3 stops' && (await page.isVisible('#lesson-actions')), 'three stops, counted in the panel, with what to do with them');

  // order: the third stop up, and down again
  await page.click('.lesson-stop:nth-child(3) .lesson-up');
  let titles = await page.$$eval('.lesson-go', (els) => els.map((e) => e.textContent));
  expect(/2\. Vergleich/.test(titles[1]) && /3\. Höhenlinien/.test(titles[2]), `a stop moves up (${titles.join(' | ')})`);
  await page.click('.lesson-stop:nth-child(2) .lesson-down');
  titles = await page.$$eval('.lesson-go', (els) => els.map((e) => e.textContent));
  expect(/2\. Höhenlinien/.test(titles[1]) && /3\. Vergleich/.test(titles[2]) && (await page.isDisabled('.lesson-stop:nth-child(1) .lesson-up')) && (await page.isDisabled('.lesson-stop:nth-child(3) .lesson-down')), 'and down again; the first cannot go up, the last cannot go down');

  // a reload keeps the lesson being built (on this device)
  await page.reload();
  await waitStage(page, ['ready', 'error']);
  expect((await info()).stops === 3 && (await page.inputValue('#lesson-name')) === 'Relief lesen', 'a reload keeps the lesson being built');

  // a tap on a stop in the list shows it
  await page.click('.lesson-stop:nth-child(2) .lesson-go');
  await page.waitForFunction((a) => Math.abs((window.__yourPlace.state().center?.lat ?? 0) - a.lat) < 1e-4 && window.__yourPlace.stage === 'ready', A, { timeout: 60000 });
  let s = await st();
  expect(near(s.center, A) && s.contours && s.size === 2000, 'a tap on a stop in the list shows its view: the place, its size, the contour lines');

  // ---- playing
  await page.click('#lesson-play');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0);
  await page.waitForFunction(() => window.__yourPlace.stage === 'ready', null, { timeout: 60000 });
  s = await st();
  let h = await hash();
  expect(/^#ls=[zj][\w-]+&s=1$/.test(h), `while a lesson plays, the link names the lesson and the stop (${h.length} characters)`);
  expect(
    (await page.isVisible('#lesson-bar')) && (await page.textContent('#lesson-count')) === 'Relief lesen · Stop 1 of 3' && (await page.textContent('#lesson-stop-title')) === 'Überblick' && /Wo ist es steil/.test(await page.textContent('#lesson-task')),
    'the player shows the lesson’s title, “Stop 1 of 3”, the stop’s title and its task',
  );
  expect((await page.isHidden('#search-form')) && (await page.isHidden('#lesson-control')) && (await page.isDisabled('#lesson-back')) && !(await page.isDisabled('#lesson-next')), 'no search box and no builder while playing; Back is off on the first stop');
  expect(near(s.center, A) && !s.contours, 'stop 1 is shown as it was saved: no contour lines');
  await shot(page, '40-lesson-player');

  await page.click('#lesson-next');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1 && !window.__yourPlace.moving(), null, { timeout: 20000 });
  s = await st();
  const cam = await page.evaluate(() => window.__yourPlace.camera());
  expect(s.contours && Math.abs(cam.azimuth - 120) < 1 && Math.abs(cam.tilt - 35) < 1 && /&s=2$/.test(await hash()), `Next: the same place turns to stop 2’s view, contour lines on (azimuth ${cam.azimuth.toFixed(0)}°)`);
  expect((await page.textContent('#lesson-task')) === 'Zeile 1\nZeile 2', 'a task keeps its lines');
  // moving the camera doesn't put the view into the link
  await page.evaluate(() => {
    const yp = window.__yourPlace;
    yp.setCamera({ ...yp.camera(), azimuth: 10 });
  });
  await settle(page, 700);
  expect(/^#ls=[zj][\w-]+&s=2$/.test(await hash()), 'looking around doesn’t change the lesson link');

  await page.click('#lesson-next');
  await page.waitForFunction((b) => Math.abs((window.__yourPlace.state().center?.lat ?? 0) - b.lat) < 1e-4 && window.__yourPlace.stage === 'ready', B, { timeout: 60000 });
  s = await st();
  expect(near(s.center, B) && s.size === 1000 && s.exaggeration === 3 && (await page.isDisabled('#lesson-next')) && (await page.isHidden('#lesson-task')), 'Next again: another place loads, with its size and terrain height; Next is off on the last stop, and a stop without a task shows none');
  const link = await page.evaluate(() => location.href);

  // back to building: the same lesson, nothing asked
  await page.click('#lesson-edit');
  expect((await page.isHidden('#lesson-bar')) && (await page.isVisible('#lesson-control')) && (await page.isVisible('#search-form')) && (await info()).stops === 3 && /^#lat=/.test(await hash()), '“Change this lesson” goes back to building; the link is the view’s again');

  // ---- a pupil opens the link on another device
  const pupilCtx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  await routeAll(pupilCtx);
  const pupil = await pupilCtx.newPage();
  watchConsole(pupil, 'lesson pupil');
  pupil.on('dialog', (d) => d.accept());
  await pupil.goto(link.replace(/&s=\d+$/, '&s=1'));
  await pupil.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0 && window.__yourPlace.stage === 'ready', null, { timeout: 60000 });
  s = await st(pupil);
  expect(near(s.center, A) && (await pupil.textContent('#lesson-stop-title')) === 'Überblick' && (await pupil.isVisible('#lesson-bar')) && (await pupil.isHidden('#welcome')), 'the lesson link opens the lesson on another device: stop 1, its task, the model');
  expect((await info(pupil)).stops === 0, 'playing a lesson builds nothing on that device');
  await pupil.goto(link.replace(/&s=\d+$/, '&s=2'));
  await pupil.reload();
  await pupil.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1 && window.__yourPlace.stage === 'ready', null, { timeout: 60000 });
  s = await st(pupil);
  expect(s.contours && (await pupil.textContent('#lesson-stop-title')) === 'Höhenlinien', 'a link to stop 2 opens stop 2');

  // "Change this lesson" on the pupil's device: the lesson played becomes the one to build on
  await pupil.click('#lesson-edit');
  expect((await info(pupil)).stops === 3 && (await pupil.inputValue('#lesson-name')) === 'Relief lesen' && (await pupil.isVisible('#lesson-add')), 'whoever gets a lesson can build on it');

  // a damaged link
  await pupil.goto(`${base}#ls=zAAAA&s=1`);
  await pupil.reload();
  await pupil.waitForSelector('#toast:not([hidden])');
  expect(/incomplete or damaged/.test(await pupil.textContent('#toast')) && (await pupil.isVisible('#welcome')) && (await pupil.isHidden('#lesson-bar')), 'a damaged lesson link says so and opens the start page');
  await pupilCtx.close();

  // ---- the lesson as a file, and back
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#lesson-save')]);
  const file = JSON.parse(readFileSync(await download.path(), 'utf8'));
  expect(download.suggestedFilename() === 'relief-lesen.lesson.json' && file.format === 'geography-lesson' && file.stops.length === 3 && file.stops[1].title === 'Höhenlinien' && /^lat=/.test(file.stops[0].view), `the lesson saves as a readable file (${download.suggestedFilename()})`);

  const otherCtx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  await routeAll(otherCtx);
  const other = await otherCtx.newPage();
  watchConsole(other, 'lesson file');
  await other.goto(`${base}#lat=${B.lat}&lon=${B.lon}&km=1&ex=1.5`);
  await waitStage(other, ['ready', 'error']);
  await other.setInputFiles('#lesson-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"type":"FeatureCollection","features":[]}') });
  await other.waitForSelector('#lesson-note:not([hidden])');
  expect(/not a lesson file/.test(await other.textContent('#lesson-note')) && (await info(other)).stops === 0, 'a file that isn’t a lesson is refused, in words');
  await other.setInputFiles('#lesson-file', { name: 'relief.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await other.waitForFunction((a) => window.__yourPlace.lesson().stops === 3 && Math.abs((window.__yourPlace.state().center?.lat ?? 0) - a.lat) < 1e-4 && window.__yourPlace.stage === 'ready', A, { timeout: 60000 });
  expect((await other.inputValue('#lesson-name')) === 'Relief lesen', 'a lesson file opens on another device, at its first stop');
  await otherCtx.close();

  // ---- removing a stop, and starting anew
  await page.click('.lesson-stop:nth-child(3) .lesson-del');
  expect((await info()).stops === 2, 'a stop can be removed');
  await page.click('#lesson-clear');
  expect((await info()).stops === 0 && (await page.isVisible('#lesson-intro')) && (await page.evaluate(() => localStorage.getItem('gl:lesson'))) === null, '“Start a new lesson” empties it, on the device too');
  await ctx.close();

  // ---- a phone
  const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await routeAll(phoneCtx);
  const phone = await phoneCtx.newPage();
  watchConsole(phone, 'lesson phone');
  await phone.goto(link.replace(/&s=\d+$/, '&s=1'));
  await phone.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0 && window.__yourPlace.stage === 'ready', null, { timeout: 60000 });
  const box = await phone.locator('#lesson-next').boundingBox();
  const bar = await phone.locator('#lesson-bar').boundingBox();
  expect(!!box && !!bar && box.x >= 0 && box.x + box.width <= 390 && bar.y + bar.height < 780 * 0.6 && box.height >= 36, `on a phone the player fits the top of the screen and Next is easy to hit (${Math.round(bar?.height ?? 0)} px high)`);
  await phone.tap('#lesson-next');
  await phone.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1);
  expect((await phone.textContent('#lesson-count')) === 'Relief lesen · Stop 2 of 3', 'and Next works by touch');
  await shot(phone, '41-lesson-phone');
  await phoneCtx.close();
}
