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

  // Next adds a stop's board part first, then goes on: two presses per stop
  await page.click('#lesson-next');
  expect(
    (await page.evaluate(() => window.__yourPlace.lesson().playing?.index)) === 0 && (await page.$$('.lesson-board-part')).length === 1,
    'Next first adds the stop’s part to the board picture, then moves on',
  );
  // a checked task: stop 3 asks for the highest point
  await page.click('#lesson-next');
  await page.click('#lesson-next');
  await page.click('#lesson-next');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 2 && window.__yourPlace.stage === 'ready' && !window.__yourPlace.moving(), null, { timeout: 60000 });
  // it opens with the height difference measured on the place; the task follows on the next press
  const relief = await page.evaluate(() => window.__yourPlace.stats().maxElev - window.__yourPlace.stats().minElev);
  const figure = await page.textContent('#lesson-figure');
  expect(
    figure === `${Math.round(relief)} m` && /lowest to the highest point/.test(await page.textContent('#lesson-headline')) && (await page.isHidden('#lesson-check')),
    `stop 3 opens with the height difference measured on the place (“${figure}”); its task waits for the next press`,
  );
  await page.click('#lesson-next');
  await page.waitForTimeout(600);
  expect((await page.isVisible('#lesson-check')) && /highest point/.test(await page.textContent('#lesson-check-hint')), 'stop 3 has a checked task: put the pin on the highest point');
  await page.click('#lesson-check-btn');
  expect(/First tap the model/.test(await page.textContent('#lesson-check-result')), 'checking before the pin is placed asks for the pin first');
  // the highest and lowest ground the camera sees, found by sampling the screen
  const spots = await page.evaluate(() => {
    const yp = window.__yourPlace;
    const r = document.getElementById('scene').getBoundingClientRect();
    let hi = null;
    let lo = null;
    for (let x = r.left + 420; x < r.right - 30; x += 12) {
      for (let y = r.top + 230; y < r.bottom - 60; y += 12) {
        const hit = yp.pick(x, y);
        if (!hit || hit.building) continue;
        const h = yp.elevation(hit.e, hit.n);
        if (h == null) continue;
        if (!hi || h > hi.h) hi = { x, y, h };
        if (!lo || h < lo.h) lo = { x, y, h };
      }
    }
    return { hi, lo, stats: yp.stats() };
  });
  expect(!!spots.hi && !!spots.lo && spots.hi.h - spots.lo.h > 10, `the square has relief to find (${Math.round(spots.lo?.h ?? 0)}–${Math.round(spots.hi?.h ?? 0)} m on screen, ${Math.round(spots.stats.minElev)}–${Math.round(spots.stats.maxElev)} m in all)`);
  await page.mouse.click(spots.lo.x, spots.lo.y);
  await page.waitForTimeout(300);
  await page.click('#lesson-check-btn');
  expect(/Not yet: there is higher ground/.test(await page.textContent('#lesson-check-result')) && (await page.isHidden('#notice')), 'the pin on low ground: “Not yet”, with a hint, and no offer to move the square');
  await page.mouse.click(spots.hi.x, spots.hi.y);
  await page.waitForTimeout(300);
  expect((await page.textContent('#lesson-check-result')) === '', 'moving the pin clears the last verdict');
  await page.click('#lesson-check-btn');
  const verdict = await page.textContent('#lesson-check-result');
  expect(verdict === 'Right!', `the pin on the highest ground in view: “${verdict}” (pin at ${Math.round(spots.hi.h)} m, highest ${Math.round(spots.stats.maxElev)} m)`);
  await shot(page, '62-checked-task');

  // on a wide screen the card doesn't cover the place's name in the panel
  const card = await page.locator('#lesson-bar').boundingBox();
  const name = await page.locator('#place-title').boundingBox();
  const overlap = card && name && card.x < name.x + name.width && name.x < card.x + card.width && card.y < name.y + name.height && name.y < card.y + card.height;
  expect(!!card && !!name && !overlap, 'on a wide screen the lesson card stands beside the panel, not over the place’s name');
  await shot(page, '61-ready-playing');
  await page.click('#lesson-edit');

  // the teacher's own spot: put the pin on the answer, choose “Where the pin is now”
  await page.click('.lesson-stop:nth-child(1) .lesson-go');
  await page.waitForFunction(() => window.__yourPlace.stage === 'ready' && !window.__yourPlace.moving(), null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.click('.lesson-stop:nth-child(1) .lesson-pen');
  await page.selectOption('.lesson-edit-check', 'p');
  expect(/put the pin on the answer first/.test(await page.textContent('#lesson-note')), 'a spot needs the pin on the answer first');
  const answerAt = { x: 900, y: 520 };
  await page.mouse.click(answerAt.x, answerAt.y);
  await page.waitForTimeout(300);
  if (await page.isVisible('#notice')) await page.click('#notice-close');
  await page.click('.lesson-stop:nth-child(1) .lesson-pen');
  if (!(await page.isVisible('.lesson-edit-check'))) await page.click('.lesson-stop:nth-child(1) .lesson-pen');
  await page.selectOption('.lesson-edit-check', 'p');
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gl:lesson')).stops[0]);
  expect(/^p:-?\d+\.\d+,-?\d+\.\d+,100$/.test(saved.check) && !/pin=/.test(saved.view) && /Saved: the answer is where the pin is/.test(await page.textContent('#lesson-note')), `the stop keeps the spot as its answer and starts without the pin (${saved.check})`);
  await page.click('.lesson-done');
  expect(/✓ The teacher’s spot/.test(await page.textContent('.lesson-stop:nth-child(1)')), 'the list shows that the stop is checked');
  await page.click('#lesson-play');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0 && window.__yourPlace.stage === 'ready' && !window.__yourPlace.moving(), null, { timeout: 60000 });
  await page.waitForTimeout(600);
  await page.mouse.click(answerAt.x - 330, answerAt.y + 200);
  await page.waitForTimeout(300);
  await page.click('#lesson-check-btn');
  const far = await page.textContent('#lesson-check-result');
  expect(/Not yet: your pin is about .+ away/.test(far), `a pin elsewhere: how far it is from the answer (“${far}”)`);
  await page.mouse.click(answerAt.x, answerAt.y);
  await page.waitForTimeout(300);
  await page.click('#lesson-check-btn');
  expect((await page.textContent('#lesson-check-result')) === 'Right!', 'the pin on the teacher’s spot: “Right!”');
  await page.click('#lesson-edit');

  // a stop on a layer the link can't carry says so
  await page.click('#data-layer-group [data-value="homes"]');
  await page.click('#lesson-add');
  expect(/not in the link/.test(await page.textContent('#lesson-note')) && (await info()).stops === 8, 'a stop on Homes says that the class sees it without data loaded on this device');
  await ctx.close();
}
