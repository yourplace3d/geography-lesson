/**
 * End-to-end checks for the example lesson (Athens), run by smoke.mjs:
 * - the landing page and the app's start screen list it; its link plays it at stop 1, and the link
 *   becomes the lesson's own;
 * - all its stops share one square: the camera flies from site to site, no other model loads;
 * - each stop opens as set up: a year or a number first, then the task with its operator and level,
 *   then its board part; the spotlights are on the sites;
 * - the checked stop: the pin on the Pnyx is right, a pin on the Acropolis says how far it is;
 * - on the projector, a message shows at the top, clear of the stop's text;
 * - "Change this lesson" puts it in the builder: seven stops, history, levels climbing from I to III;
 * - in German, it is in German.
 * The map tiles here are a synthetic town near Stuttgart, so Athens has its real terrain and no
 * buildings; the made-up satellite archive has no pictures of it.
 */

const ATHENS = { lat: 37.973, lon: 23.7275 };
// metres per degree here, as the app reckons them (geo/projection.ts)
const phi = (ATHENS.lat * Math.PI) / 180;
const M_LAT = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
const M_LON = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);
const local = (lat, lon) => ({ e: (lon - ATHENS.lon) * M_LON, n: (lat - ATHENS.lat) * M_LAT });
const PNYX = local(37.97167, 23.71944);
const ACROPOLIS = local(37.97153, 23.72656);
const AGORA = local(37.975, 23.7225);
const PARLIAMENT = local(37.97528, 23.73694);

export async function exampleChecks({ browser, site, base, routeAll, expect, watchConsole, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'example');
  page.on('dialog', (d) => d.accept());
  const playing = () => page.evaluate(() => window.__yourPlace.lesson().playing);
  const arrived = () =>
    page.waitForFunction(() => ['ready', 'error'].includes(window.__yourPlace.stage) && !window.__yourPlace.moving(), null, { timeout: 120000, polling: 200 });
  /** Next until the stop with this index shows (its opening, if it has one) */
  const toStop = async (index) => {
    for (let i = 0; i < 12 && (await playing()).index < index; i++) await page.keyboard.press('PageDown');
    await page.waitForFunction((k) => window.__yourPlace.lesson().playing?.index === k, index, { timeout: 30000 });
  };

  // on the landing page, with a link into the app
  await page.goto(site);
  await page.waitForSelector('#land-example .ready-card');
  const card = await page.evaluate(() => ({ href: document.querySelector('#land-example a')?.getAttribute('href'), text: document.querySelector('#land-example')?.textContent ?? '' }));
  expect(card.href === 'app/#ex=athens' && /Athens in 3D: who had a say\?/.test(card.text) && /7 stops/.test(card.text), `the landing page lists the example lesson, leading into the app (${card.href})`);
  const second = await page.evaluate(() => [...document.querySelectorAll('#land-example a')].map((a) => a.getAttribute('href')));
  expect(second.length === 2 && second[1] === 'app/#ex=philosophers' && /What is a good life\? Philosophers in Athens/.test(card.text), 'and the philosophers’ lesson after it');

  // its link plays it at once, and becomes the lesson's own link
  await Promise.all([page.waitForURL(/\/app\//), page.click('#land-example a')]);
  await page.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  expect(/^#ls=z[\w-]+&s=1$/.test(await page.evaluate(() => location.hash)), 'the example plays at stop 1, and the address becomes its lesson link');
  expect(/An example lesson/.test(await page.textContent('#toast')), 'it says it is an example, and how to move on and see how it is built');
  await arrived();
  const state = await page.evaluate(() => window.__yourPlace.state());
  expect(Math.abs(state.center.lat - ATHENS.lat) < 1e-5 && Math.abs(state.center.lon - ATHENS.lon) < 1e-5 && state.size === 2000, 'it shows a 2 × 2 km square of Athens');
  const relief = await page.evaluate(() => window.__yourPlace.stats());
  expect(relief.maxElev - relief.minElev > 80, `Athens’s real terrain: ${Math.round(relief.minElev)}–${Math.round(relief.maxElev)} m, the Acropolis rising above the city`);
  expect(
    /Athens in 3D: who had a say\? · Stop 1 of 7/.test(await page.textContent('#lesson-count')) && (await page.textContent('#lesson-figure')) === '508/507 BC' && (await playing()).phase === 'opening',
    'stop 1 opens with its year: 508/507 BC, Cleisthenes',
  );
  // the model loaded now is the only one: every stop is in the same square
  await page.evaluate(() => (window.__firstLoad = window.__yourPlace.timings));
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(300);
  expect(
    (await playing()).phase === 'task' && /Level I/.test(await page.textContent('#lesson-level')) && (await page.textContent('#lesson-op-name')) === 'name' && /North is at the top/.test(await page.textContent('#lesson-task')),
    'then the task, with its operator (“name”) and level I',
  );
  await page.keyboard.press('PageDown');
  expect((await page.$$('.lesson-board-part')).length === 1 && (await playing()).index === 0, 'then its part of the board picture');

  // the Agora: the camera flies there and its spotlight comes on
  await page.keyboard.press('PageDown');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  const flying = await page.evaluate(() => window.__yourPlace.moving());
  await arrived();
  await page.waitForFunction(() => (window.__yourPlace.spotlight()?.strength ?? 0) >= 1, null, { timeout: 20000, polling: 200 });
  const agora = await page.evaluate(() => ({ spot: window.__yourPlace.spotlight(), cam: window.__yourPlace.camera() }));
  expect(flying && Math.hypot(agora.cam.targetE - AGORA.e, agora.cam.targetN - AGORA.n) < 3, 'to the Agora the camera flies, and stops over it');
  expect(agora.spot?.radius === 250 && Math.hypot(agora.spot.e - AGORA.e, agora.spot.n - AGORA.n) < 3, `the Agora’s spotlight: 250 m around it (${JSON.stringify(agora.spot)})`);
  expect((await page.textContent('#lesson-figure')) === '500' && /Council/.test(await page.textContent('#lesson-headline')), 'it opens with the Council of 500');
  await shot(page, '70-example-agora');

  // the Pnyx: the class puts the pin on it
  await toStop(2);
  await arrived();
  expect((await page.textContent('#lesson-figure')) === '6,000', 'the Pnyx opens with the 6,000 citizens some decisions needed');
  await page.keyboard.press('PageDown');
  await page.waitForTimeout(400);
  expect((await page.isVisible('#lesson-check')) && /give reasons/.test(await page.textContent('#lesson-op-name')), 'its task is checked with the pin, and asks for reasons (level II)');
  const onScreen = (want) =>
    page.evaluate((w) => {
      const yp = window.__yourPlace;
      let best = null;
      for (let x = 20; x < innerWidth - 20; x += 8)
        for (let y = 20; y < innerHeight - 20; y += 8) {
          // only where the model itself is on top (not under the stop's card or the panel)
          if (document.elementFromPoint(x, y)?.id !== 'scene') continue;
          const hit = yp.pick(x, y);
          if (!hit) continue;
          const d = Math.hypot(hit.e - w.e, hit.n - w.n);
          if (!best || d < best.d) best = { x, y, d };
        }
      return best;
    }, want);
  const acropolis = await onScreen(ACROPOLIS);
  const pnyx = await onScreen(PNYX);
  // the rock is about 300 m long: some of it is in view, if not the Parthenon itself under the stop's card
  expect(!!acropolis && !!pnyx && acropolis.d < 150 && pnyx.d < 60, `the view shows both the Acropolis and the Pnyx (${JSON.stringify({ acropolis, pnyx })})`);
  await page.mouse.click(acropolis.x, acropolis.y);
  await page.waitForTimeout(300);
  await page.click('#lesson-check-btn');
  const far = await page.textContent('#lesson-check-result');
  expect(/Not yet: your pin is about .+ away/.test(far), `the pin on the Acropolis: not yet, and how far (“${far}”)`);
  await page.mouse.click(pnyx.x, pnyx.y);
  await page.waitForTimeout(300);
  await page.click('#lesson-check-btn');
  expect((await page.textContent('#lesson-check-result')) === 'Right!' && (await page.isHidden('#notice')), 'the pin on the Pnyx: “Right!”, with no offer to move the square');
  await shot(page, '71-example-pnyx');

  // on to the end: the Acropolis with contour lines, the parliament today
  await toStop(4);
  await arrived();
  const rock = await page.evaluate(() => ({ state: window.__yourPlace.state(), figure: document.getElementById('lesson-figure').textContent }));
  expect(rock.figure === '480 BC' && rock.state.contours && rock.state.exaggeration === 2, 'the Acropolis: 480 BC, with contour lines and heights twice as tall');
  await toStop(6);
  await arrived();
  await page.waitForFunction(() => (window.__yourPlace.spotlight()?.strength ?? 0) >= 1, null, { timeout: 20000, polling: 200 });
  const last = await page.evaluate(() => ({ spot: window.__yourPlace.spotlight(), figure: document.getElementById('lesson-figure').textContent, same: window.__yourPlace.timings === window.__firstLoad }));
  expect(last.figure === '300' && last.spot?.radius === 250 && Math.hypot(last.spot.e - PARLIAMENT.e, last.spot.n - PARLIAMENT.n) < 3, 'the last stop lights today’s parliament, with its 300 seats');
  expect(last.same, 'all seven stops were shown on the one model loaded at the start: the camera flew between them');

  // on the projector a message shows at the top, clear of the stop's text
  await page.click('#lesson-projector');
  await page.waitForTimeout(500);
  await page.evaluate(() => (location.hash = '#ex=athens'));
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0, null, { timeout: 30000 });
  await page.waitForSelector('#toast:not([hidden])');
  const boxes = await page.evaluate(() => ({ toast: document.getElementById('toast').getBoundingClientRect().bottom, bar: document.getElementById('lesson-bar').getBoundingClientRect().top }));
  expect(boxes.toast < boxes.bar, `on the projector the message is above the stop’s text (${Math.round(boxes.toast)} px, text from ${Math.round(boxes.bar)} px)`);
  await arrived();
  await shot(page, '72-example-projector');
  await page.click('#lesson-projector');

  // "Change this lesson": the builder shows how it is made
  await page.click('#lesson-edit');
  await page.waitForSelector('#lesson-built:not([hidden])');
  const built = await page.evaluate(() => ({
    stops: document.querySelectorAll('#lesson-stops .lesson-stop').length,
    subject: document.getElementById('lesson-subject').value,
    levels: document.getElementById('lesson-levels').textContent,
    name: document.getElementById('lesson-name').value,
  }));
  expect(built.stops === 7 && built.subject === 'hist' && /I → I → II → II → II → III → III/.test(built.levels) && built.name === 'Athens in 3D: who had a say?', `“Change this lesson” puts it in the builder: 7 stops, history, ${built.levels}`);
  await shot(page, '73-example-builder');

  // the start screen lists it too, and in German it is in German
  await page.goto(base);
  await page.waitForSelector('#example-list .example-item');
  expect(/Athens in 3D/.test(await page.textContent('#example-list')) && (await page.locator('#example-list .example-open').count()) === 2, 'the app’s start screen lists the example lessons, Athens first');
  await page.evaluate(() => localStorage.setItem('yp:lang', 'de'));
  await page.reload();
  await page.waitForSelector('#example-list .example-item');
  await page.click('#example-list .example-open');
  await page.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  expect(
    /Athen in 3D: Wer bestimmte mit\?/.test(await page.textContent('#lesson-count')) && (await page.textContent('#lesson-figure')) === '508/507 v. Chr.' && /Beispielstunde/.test(await page.textContent('#toast')),
    'in German, from the start screen: the example in German',
  );
  await arrived();
  await page.evaluate(() => localStorage.removeItem('yp:lang'));
  await ctx.close();
}
