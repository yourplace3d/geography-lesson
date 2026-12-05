/**
 * End-to-end checks for class mode, run by smoke.mjs: a lesson file with operators, board parts and
 * expected answers opens and plays; each stop shows its operator and level with a one-line hint; the
 * board picture grows stop by stop, the newest part marked; the expected answer stays hidden until
 * the teacher shows it, and hides again on the next stop; the projector view puts the card beside the
 * model in large type with the panel away, and ends when the lesson is changed; in the editor, an
 * operator is picked from the three levels and the lesson's path of levels shows below the stops.
 */

const A = { lat: 48.7765, lon: 9.1772 };
const view = (az) => `lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5&cam=${az},40,2600,0,0`;

const LESSON = {
  format: 'geography-lesson',
  version: 2,
  title: 'Burgen',
  stops: [
    { title: 'Lage', task: 'Beschreibe die Lage der Burg.', view: view(0), op: 'beschreiben', board: '1. Lage: auf dem Berg, über dem Fluss', expect: 'Berg, Fluss, Straße im Tal' },
    { title: 'Warum hier?', task: 'Erkläre, warum die Burg hier steht.', view: view(90), op: 'erklären', board: '2. Schutz: steile Hänge\nSicht: weit ins Tal' },
    { title: 'Urteil', task: 'Beurteile im Heft, ob die Lage Schutz bot.', view: view(180), op: 'beurteilen', expect: 'Urteil mit zwei Belegen' },
  ],
};

export async function classChecks({ browser, base, routeAll, expect, watchConsole, waitStage, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'class');
  page.on('dialog', (d) => d.accept());
  const info = () => page.evaluate(() => window.__yourPlace.lesson());

  await page.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
  await waitStage(page, ['ready', 'error']);
  await page.setInputFiles('#lesson-file', { name: 'burgen.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(LESSON)) });
  await page.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
  expect((await page.textContent('#lesson-levels')) === 'Levels: I → II → III', `the lesson's levels show below its stops (“${await page.textContent('#lesson-levels')}”)`);
  expect(/I\s*describe/.test(await page.textContent('.lesson-stop:nth-child(1) .lesson-op-preview')), 'each stop in the list shows its level and operator');

  // ---- playing: operator, board picture, expected answer
  await page.click('#lesson-play');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0);
  expect(
    (await page.textContent('#lesson-level')) === 'Level I' && (await page.textContent('#lesson-op-name')) === 'describe' && /in order/.test(await page.textContent('#lesson-op-hint')),
    'a stop shows its operator, its level and what the operator asks for',
  );
  const board = () => page.$$eval('.lesson-board-part', (li) => li.map((x) => ({ text: x.textContent, isNew: x.classList.contains('is-new') })));
  let parts = await board();
  expect(parts.length === 1 && parts[0].isNew, 'the board picture starts with the first stop’s part');
  expect((await page.isVisible('#lesson-expect-btn')) && (await page.isHidden('#lesson-expect-text')), 'the expected answer is hidden, with a button to show it');
  await page.click('#lesson-expect-btn');
  expect((await page.isVisible('#lesson-expect-text')) && /Berg, Fluss/.test(await page.textContent('#lesson-expect-text')) && (await page.textContent('#lesson-expect-btn')) === 'Hide the expected answer', 'the teacher can show the expected answer');

  await page.click('#lesson-next');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1);
  parts = await board();
  expect(parts.length === 2 && !parts[0].isNew && parts[1].isNew && /Sicht/.test(parts[1].text), 'the board grows by one part, the newest marked');
  expect(await page.isHidden('#lesson-expect'), 'a stop without an expected answer has no button for it');

  await page.click('#lesson-next');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 2);
  expect((await board()).length === 2 && (await page.textContent('#lesson-level')) === 'Level III' && (await page.isHidden('#lesson-expect-text')), 'a stop without a board part keeps the board; the expected answer starts hidden again');

  await page.click('#lesson-board-btn');
  expect((await page.isHidden('#lesson-board-list')) && (await page.getAttribute('#lesson-board-btn', 'aria-expanded')) === 'false', 'the board picture can be folded away');
  await page.click('#lesson-board-btn');

  // ---- the projector view
  await page.click('#lesson-projector');
  await page.waitForTimeout(300);
  const bar = await page.locator('#lesson-bar').boundingBox();
  const fontSize = await page.$eval('#lesson-task', (e) => parseFloat(getComputedStyle(e).fontSize));
  expect(
    (await info()).projector && (await page.isHidden('#sheet')) && (await page.isHidden('#fabs')) && (await page.isHidden('#notice')) && (await page.isHidden('#mouse-hint')) && !!bar && bar.x < 40 && bar.width > 500 && fontSize >= 26,
    `the projector view: the card beside the model in large type (${fontSize}px), the panel, buttons and hints away`,
  );
  expect((await page.getAttribute('#lesson-projector', 'aria-pressed')) === 'true' && (await page.textContent('#lesson-projector')) === 'Leave projector view', 'the button says how to leave it');
  await page.click('#lesson-back');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1);
  await page.waitForTimeout(600);
  await shot(page, '42-class-projector');

  await page.click('#lesson-edit');
  expect(!(await info()).projector && !(await info()).playing && (await page.isVisible('#sheet')), 'changing the lesson ends the projector view');

  // ---- the editor: pick an operator
  await page.click('.lesson-stop:nth-child(3) .lesson-pen');
  await page.selectOption('.lesson-edit-op', 'nennen');
  expect((await page.textContent('#lesson-levels')).startsWith('Levels: I → II → I') && /No task at level III/.test(await page.textContent('#lesson-levels')), 'picking an operator changes the path of levels, with a note when no task judges');
  await page.fill('.lesson-edit-board', '3. Neu');
  await page.fill('.lesson-edit-expect', '');
  await page.click('.lesson-done');
  const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('gl:lesson')));
  expect(draft.version === 2 && draft.stops[2].op === 'nennen' && draft.stops[2].board === '3. Neu' && !('expect' in draft.stops[2]), 'the edits are kept on the device, an emptied part removed');
  await ctx.close();
}
