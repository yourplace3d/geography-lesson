/**
 * End-to-end checks for the ready-made lessons, run by smoke.mjs: one picked from a link asks for a
 * place; a place without a town keeps it waiting; a town gets the lesson, seven stops made for it,
 * which plays; and a stop on a layer whose data the link can't carry says so when it's added. Also: on
 * a wide screen, the playing lesson's card leaves the place's name in the panel free.
 */

import { RURAL } from './fixtures/synthetic-city.mjs';

const A = { lat: 48.7765, lon: 9.1772 };

export async function readyChecks({ browser, base, routeAll, expect, watchConsole, waitStage, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'ready');
  page.on('dialog', (d) => d.accept());
  const ready = () => page.evaluate(() => window.__yourPlace.ready());
  const info = () => page.evaluate(() => window.__yourPlace.lesson());

  // picked from a link (the landing page's): it asks for a place
  await page.goto(`${base}#tpl=hometown`);
  await page.waitForSelector('#notice:not([hidden])');
  expect((await ready()).pending === 'hometown' && /Our town in 3D/.test(await page.textContent('#notice-text')) && (await page.evaluate(() => location.hash)) === '', 'a ready-made lesson from a link asks for a place, and the link is tidied');
  expect((await page.locator('#ready-list .ready-item').count()) >= 1 && (await page.evaluate(() => window.__yourPlace.state().size)) === 2000, 'the start screen lists the ready-made lessons; the place will open at the lesson’s size');

  // open country: no town there, no lesson
  await page.evaluate((r) => (location.hash = `#lat=${r.lat}&lon=${r.lon}&km=2`), RURAL);
  await page.waitForFunction((r) => Math.abs((window.__yourPlace.state().center?.lat ?? 0) - r.lat) < 1e-4 && ['ready', 'error'].includes(window.__yourPlace.stage), RURAL, { timeout: 60000 });
  await page.waitForTimeout(800);
  expect((await info()).stops === 0 && (await ready()).pending === 'hometown', 'in open country the town lesson isn’t made, and waits for another place');

  // a town: the lesson is made for it
  await page.evaluate((a) => (location.hash = `#lat=${a.lat}&lon=${a.lon}&km=2`), A);
  await page.waitForFunction(() => window.__yourPlace.lesson().stops === 7, null, { timeout: 90000 });
  const made = await page.evaluate(() => JSON.parse(localStorage.getItem('gl:lesson')));
  const views = made.stops.map((s) => new URLSearchParams(s.view));
  expect(made.stops.length === 7 && /^Our town in 3D/.test(made.title) && made.stops[0].title === 'Where we are' && /North is at the top/.test(made.stops[0].task), `a town gets the lesson: seven stops, in English (“${made.title}”)`);
  expect(
    views.every((v) => Math.abs(+v.get('lat') - A.lat) < 1e-4 && v.get('cam')) && views[2].get('ct') === '1' && views[2].get('ex') === '3' && views[3].get('dl') === 'steep' && views[4].get('ly') === 'wg' && views[6].get('km') === '4',
    'its stops are views of that place: contour lines and taller hills, steep streets, only water and green, the larger region',
  );
  expect((await ready()).pending === null && (await page.isVisible('#lesson-actions')) && /ready/.test(await page.textContent('#toast')), 'the lesson is ready to change or share, and it says so');
  await shot(page, '60-ready-made');

  // it plays like any lesson
  await page.click('#lesson-play');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0 && window.__yourPlace.stage === 'ready', null, { timeout: 60000 });
  expect(/Stop 1 of 7/.test(await page.textContent('#lesson-count')), 'it plays: stop 1 of 7');

  // on a wide screen the card doesn't cover the place's name in the panel
  const card = await page.locator('#lesson-bar').boundingBox();
  const name = await page.locator('#place-title').boundingBox();
  const overlap = card && name && card.x < name.x + name.width && name.x < card.x + card.width && card.y < name.y + name.height && name.y < card.y + card.height;
  expect(!!card && !!name && !overlap, 'on a wide screen the lesson card stands beside the panel, not over the place’s name');
  await shot(page, '61-ready-playing');
  await page.click('#lesson-edit');

  // a stop on a layer the link can't carry says so
  await page.click('#data-layer-group [data-value="homes"]');
  await page.click('#lesson-add');
  expect(/not in the link/.test(await page.textContent('#lesson-note')) && (await info()).stops === 8, 'a stop on Homes says that the class sees it without data loaded on this device');
  await ctx.close();
}
