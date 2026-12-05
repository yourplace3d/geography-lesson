/**
 * End-to-end checks for the landing page, run by smoke.mjs: its head and texts, the ready-made lessons
 * leading into the app, a lesson file opened from it, a file that isn't one, links meant for the app
 * passed on to it, German, and a phone.
 */

const A = { lat: 48.7765, lon: 9.1772 };

export async function landingChecks({ browser, site, base, routeAll, expect, watchConsole, waitStage, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'landing');
  const broken = [];
  page.on('response', (r) => {
    if (r.url().startsWith(site) && r.status() >= 400) broken.push(`${r.status()} ${r.url()}`);
  });

  await page.goto(site);
  await page.waitForSelector('#land-ready .ready-card');
  const head = await page.evaluate(() => {
    let ld = null;
    try {
      ld = JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? '');
    } catch {}
    return {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
      ld,
      h1: document.querySelectorAll('h1').length,
      cards: [...document.querySelectorAll('#land-ready .ready-card a')].map((a) => a.getAttribute('href')),
      body: document.body.textContent,
    };
  });
  expect(/^3D Teaching/.test(head.title) && head.title.length <= 70 && head.h1 === 1, `the landing page is 3D Teaching’s, with one heading (“${head.title}”)`);
  expect(head.description.length >= 100 && head.description.length <= 170 && /^https:\/\/.+\/$/.test(head.canonical) && !/app\/$/.test(head.canonical), `its description and address fit search results (${head.canonical})`);
  expect(head.ld?.['@type'] === 'WebApplication' && head.ld.name === '3D Teaching' && head.ld.url === head.canonical, 'structured data describes 3D Teaching');
  expect(head.cards.includes('app/#tpl=hometown') && /Our town in 3D/.test(head.body) && /7 stops/.test(head.body), 'the ready-made lessons are listed, each leading into the app');
  expect(!/Your Place|3dcitydata/.test(head.body), 'nothing of the old name is left on it');
  expect(broken.length === 0, `the landing page loads its own files (${broken.join(', ') || 'no 404s'})`);
  await shot(page, '50-landing');

  // "Open the app"
  await page.click('.top .btn');
  await page.waitForSelector('#welcome', { state: 'visible' });
  expect(new URL(page.url()).pathname === '/app/', '“Open the app” opens the app');

  // a lesson file opened from the landing page plays in the app
  await page.goto(site);
  await page.setInputFiles('#land-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await page.waitForSelector('#land-note:not([hidden])');
  expect(/not a lesson file/.test(await page.textContent('#land-note')), 'a file that isn’t a lesson is refused on the landing page, in words');
  const file = { format: 'geography-lesson', version: 1, title: 'Probe', stops: [{ title: 'Eins', task: 'Schau.', view: `lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5` }] };
  await Promise.all([page.waitForURL(/\/app\/#ls=/), page.setInputFiles('#land-file', { name: 'probe.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) })]);
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0 && window.__yourPlace.stage === 'ready', null, { timeout: 60000 });
  expect((await page.textContent('#lesson-stop-title')) === 'Eins', 'a lesson file opened on the landing page plays in the app, at stop 1');

  // a view link that lands on the landing page goes on to the app
  await page.goto(`${site}#lat=${A.lat}&lon=${A.lon}&km=1`);
  await page.waitForURL(/\/app\/#lat=/);
  await waitStage(page, ['ready', 'error']);
  expect(Math.abs((await page.evaluate(() => window.__yourPlace.state().size)) - 1000) < 1, 'a view link to the landing page opens the view in the app');

  // German
  await page.goto(site);
  await page.evaluate(() => localStorage.setItem('yp:lang', 'de'));
  await page.reload();
  await page.waitForSelector('#land-ready .ready-card');
  expect(/Jeder Ort als 3D-Modell/.test(await page.textContent('h1')) && /Unser Ort in 3D/.test(await page.textContent('#land-ready')) && /Erdkunde/.test(await page.title()), 'in German, the page and the ready-made lessons are in German');
  await page.evaluate(() => localStorage.removeItem('yp:lang'));
  await ctx.close();

  // a phone
  const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await routeAll(phoneCtx);
  const phone = await phoneCtx.newPage();
  watchConsole(phone, 'landing phone');
  await phone.goto(site);
  await phone.waitForSelector('#land-ready .ready-card');
  expect(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'landing page: no horizontal overflow on a phone');
  await shot(phone, '51-landing-phone');
  await phoneCtx.close();
  void base;
}
