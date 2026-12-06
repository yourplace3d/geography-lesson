/**
 * End-to-end checks for class mode, run by smoke.mjs: a history lesson file in German, with operators,
 * board parts and expected answers, opens and plays in an English browser; each stop shows its
 * operator in the lesson's language with the level the subject gives it ("vergleichen" is level III in
 * history, II in geography) and a one-line hint; the board picture grows stop by stop, the newest part
 * marked; the expected answer stays hidden until the teacher shows it, and hides again on the next
 * stop; a stop's board part waits until the teacher adds it, by its button or by "next" (like a build
 * in a slide show); a presenter's clicker (Page Down, Page Up) and the arrow keys on the card move between stops;
 * the projector view keeps the screen for the model, the stop's text in large type in a bar along the
 * bottom, the panel, buttons and hints away, and ends when the lesson is changed; in the editor, the subject changes the levels, an
 * operator the subject's list lacks stays and says so, and edits are kept; and the projector view in
 * German at the sizes projectors have (1024 × 768, 1280 × 800).
 */

import { readFileSync } from 'node:fs';

const A = { lat: 48.7765, lon: 9.1772 };
const view = (az) => `lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5&cam=${az},40,2600,0,0`;

const LESSON = {
  format: 'geography-lesson',
  version: 2,
  title: 'Burgen',
  subject: 'hist',
  lang: 'de',
  stops: [
    { title: 'Lage', task: 'Beschreibe die Lage der Burg.', view: view(0), op: 'beschreiben', board: 'Lage: auf dem Berg, über dem Fluss', expect: 'Berg, Fluss, Straße im Tal' },
    { title: 'Warum hier?', task: 'Erkläre, warum die Burg hier steht.', view: view(90), op: 'erklären', board: 'Schutz: steile Hänge\nSicht: weit ins Tal' },
    { title: 'Zwei Burgen', task: 'Vergleiche die Lage der beiden Burgen und beurteile, welche besser schützt.', view: view(180), op: 'vergleichen', expect: 'Urteil mit zwei Belegen' },
  ],
};

export async function classChecks({ browser, base, routeAll, expect, watchConsole, waitStage, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'class');
  page.on('dialog', (d) => d.accept());
  const info = () => page.evaluate(() => window.__yourPlace.lesson());
  const at = (i) => page.waitForFunction((n) => window.__yourPlace.lesson().playing?.index === n, i);
  const chip = async () => `${await page.textContent('#lesson-level')} ${await page.textContent('#lesson-op-name')}`;

  await page.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
  await waitStage(page, ['ready', 'error']);
  await page.setInputFiles('#lesson-file', { name: 'burgen.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(LESSON)) });
  await page.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
  expect((await page.inputValue('#lesson-subject')) === 'hist', 'the lesson’s subject shows in the builder');
  expect((await page.textContent('#lesson-levels')) === 'Levels: I → II → III', `the levels follow the subject: comparing is level III in history (“${await page.textContent('#lesson-levels')}”)`);
  expect(/^I\s*beschreiben$/.test(await page.textContent('.lesson-stop:nth-child(1) .lesson-op-preview')), 'each stop in the list shows its level and operator, in the lesson’s language');

  // ---- playing: operator, expected answer, and the board picture, which the teacher adds to
  await page.click('#lesson-play');
  await at(0);
  expect((await chip()) === 'AFB I beschreiben' && /geordnet/.test(await page.textContent('#lesson-op-hint')), `a German lesson shows its operator in German, even in an English browser (“${await chip()}”)`);
  const board = () => page.$$eval('.lesson-board-part', (li) => li.map((x) => ({ text: x.textContent, isNew: x.classList.contains('is-new') })));
  expect(
    (await board()).length === 0 && (await page.isVisible('#lesson-board-add')) && (await page.textContent('#lesson-board-add')) === 'Add to the board picture',
    'the stop’s board part doesn’t come with the task: it secures the result, so it waits for the teacher',
  );
  expect((await page.isVisible('#lesson-expect-btn')) && (await page.isHidden('#lesson-expect-text')), 'the expected answer is hidden, with a button to show it');
  await page.click('#lesson-expect-btn');
  expect((await page.isVisible('#lesson-expect-text')) && /Berg, Fluss/.test(await page.textContent('#lesson-expect-text')) && (await page.textContent('#lesson-expect-btn')) === 'Hide the expected answer', 'the teacher can show the expected answer');
  await page.click('#lesson-board-add');
  let parts = await board();
  expect(parts.length === 1 && parts[0].isNew && (await page.isHidden('#lesson-board-add')) && (await info()).playing.index === 0, 'the teacher adds it to the board: it shows, marked as the newest');

  // ---- a presenter's clicker sends Page Down and Page Up; like a build in a slide show, "next" adds a stop's board part before it moves on
  await page.keyboard.press('PageDown');
  await at(1);
  parts = await board();
  expect(parts.length === 1 && !parts[0].isNew && (await page.isVisible('#lesson-board-add')), 'Page Down (a clicker) goes to the next stop: the board keeps the earlier part, and the new stop’s part waits');
  expect(await page.isHidden('#lesson-expect'), 'a stop without an expected answer has no button for it');
  await page.focus('#lesson-next');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelectorAll('.lesson-board-part').length === 2);
  parts = await board();
  expect(parts[1].isNew && /Sicht/.test(parts[1].text) && (await info()).playing.index === 1, 'the next press adds the stop’s part first (here the right arrow on the card), and stays on the stop');
  await page.keyboard.press('ArrowRight');
  await at(2);
  expect(
    (await chip()) === 'AFB III vergleichen' && /beurteilen/.test(await page.textContent('#lesson-op-hint')) && (await board()).length === 2 && (await page.isHidden('#lesson-expect-text')),
    `the press after goes on; in history comparing asks for a judgement (“${await chip()}”), the board stays, the expected answer starts hidden`,
  );
  expect(await page.isDisabled('#lesson-next'), 'on the last stop, with no board part left to add, Next is off');
  await page.keyboard.press('PageUp');
  await at(1);
  expect((await board()).length === 2 && (await page.isHidden('#lesson-board-add')), 'Page Up goes back; a part once added stays on the board');
  await page.keyboard.press('PageDown');
  await at(2);

  await page.click('#lesson-board-btn');
  expect((await page.isHidden('#lesson-board-list')) && (await page.getAttribute('#lesson-board-btn', 'aria-expanded')) === 'false', 'the board picture can be folded away');
  await page.click('#lesson-board-btn');

  // ---- the projector view
  await page.click('#lesson-projector');
  await page.waitForTimeout(300);
  const bar = await page.locator('#lesson-bar').boundingBox();
  const fontSize = await page.$eval('#lesson-task', (e) => parseFloat(getComputedStyle(e).fontSize));
  expect(
    (await info()).projector && (await page.isHidden('#sheet')) && (await page.isHidden('#fabs')) && (await page.isHidden('#notice')) && (await page.isHidden('#mouse-hint')) && !!bar && bar.x < 40 && bar.width > 1440 - 80 && bar.y > 900 / 2 && fontSize >= 26,
    `the projector view: the stop’s text in large type (${fontSize}px) in a bar along the bottom, the panel, buttons and hints away`,
  );
  expect((await page.textContent('#lesson-projector')) === 'Leave projector view' && (await page.getAttribute('#lesson-projector', 'aria-pressed')) === null, 'the button says how to leave it');
  await page.keyboard.press('PageUp');
  await at(1);
  await page.waitForTimeout(600);
  await shot(page, '42-class-projector');

  await page.click('#lesson-edit');
  expect(!(await info()).projector && !(await info()).playing && (await page.isVisible('#sheet')), 'changing the lesson ends the projector view');

  // ---- the editor: the subject sets the levels
  const levels = () => page.textContent('#lesson-levels');
  await page.selectOption('#lesson-subject', 'geo');
  expect((await levels()).startsWith('Levels: I → II → II') && /No task at level III/.test(await levels()), `in geography comparing is level II, and the builder notes that no task judges (“${await levels()}”)`);
  await page.selectOption('#lesson-subject', 'hist');
  await page.click('.lesson-stop:nth-child(3) .lesson-pen');
  const group = await page.$eval('.lesson-edit-op', (s) => s.selectedOptions[0]?.parentElement?.getAttribute('label') ?? '');
  expect(group.startsWith('Anforderungsbereich III'), `the operator list is the subject’s, by level, in the lesson’s language (“${group}”)`);
  await page.selectOption('.lesson-edit-op', 'interpretieren');
  expect((await levels()) === 'Levels: I → II → I–III', `an operator that asks for all three levels counts as a judgement (“${await levels()}”)`);
  // the stop's editor stays open while the subject changes
  await page.selectOption('#lesson-subject', 'geo');
  const kept = await page.$eval('.lesson-edit-op', (s) => s.selectedOptions[0]?.textContent ?? '');
  expect(kept === 'interpretieren (not in this subject’s list)' && (await levels()).startsWith('Levels: I → II'), `an operator the subject’s list lacks stays, and says so (“${kept}”)`);
  const inside = await page.evaluate(() => {
    const panel = document.getElementById('sheet').getBoundingClientRect();
    return [...document.querySelectorAll('.lesson-editor select, .lesson-editor textarea, .lesson-editor input, #lesson-subject')].every((e) => e.getBoundingClientRect().right <= panel.right - 4);
  });
  expect(inside, 'long operator names don’t push the stop’s editor out of the panel');
  await shot(page, '44-class-editor');
  await page.fill('.lesson-edit-board', '3. Neu');
  await page.fill('.lesson-edit-expect', '');
  await page.click('.lesson-done');
  const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('gl:lesson')));
  expect(
    draft.version === 2 && draft.subject === 'geo' && draft.lang === 'de' && draft.stops[2].op === 'interpretieren' && draft.stops[2].board === '3. Neu' && !('expect' in draft.stops[2]),
    'the edits are kept on the device with the subject and language, an emptied part removed',
  );

  // ---- handing it out: by default with the expected answers (the teacher's own lesson on the classroom computer); a tick leaves them out
  expect((await page.isVisible('#lesson-handout')) && (await page.isChecked('#lesson-no-expect')) === false, 'by default the lesson leaves with its expected answers; a tick, off at first, leaves them out');
  const saved = async () => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#lesson-save')]);
    return JSON.parse(readFileSync(await download.path(), 'utf8'));
  };
  let file = await saved();
  expect(file.stops[0].expect === 'Berg, Fluss, Straße im Tal', 'the file keeps the expected answers by default');
  await page.check('#lesson-no-expect');
  file = await saved();
  expect(file.stops.every((stop) => 'expect' in stop === false) && file.stops[0].board === 'Lage: auf dem Berg, über dem Fluss' && file.stops.length === 3, 'ticked, the file leaves them out and keeps everything else');
  await ctx.close();

  // ---- the projector view in German, at the sizes projectors have
  for (const [width, height] of [
    [1024, 768],
    [1280, 800],
  ]) {
    const de = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'de-DE' });
    await routeAll(de);
    const p = await de.newPage();
    watchConsole(p, `class ${width}`);
    await p.goto(`${base}#lat=${A.lat}&lon=${A.lon}&km=2&ex=1.5`);
    await waitStage(p, ['ready', 'error']);
    await p.setInputFiles('#lesson-file', { name: 'burgen.lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(LESSON)) });
    await p.waitForFunction(() => window.__yourPlace.lesson().stops === 3);
    await p.click('#lesson-play');
    await p.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0);
    await p.keyboard.press('PageDown');
    await p.waitForFunction(() => document.querySelectorAll('.lesson-board-part').length === 1);
    await p.keyboard.press('PageDown');
    await p.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1);
    await p.click('#lesson-projector');
    await p.waitForTimeout(500);
    const next = await p.locator('#lesson-next').boundingBox();
    const card = await p.locator('#lesson-bar').boundingBox();
    const task = await p.$eval('#lesson-task', (e) => parseFloat(getComputedStyle(e).fontSize));
    expect(
      !!next && !!card && next.y + next.height <= height && card.x + card.width <= width && card.y + card.height <= height && card.height < height * 0.4 && task >= 20 && (await p.textContent('#lesson-projector')) === 'Beamer-Ansicht beenden' && (await p.textContent('#lesson-level')) === 'AFB II',
      `${width} × ${height} in German: the whole bar fits along the bottom (${Math.round(card?.width ?? 0)} × ${Math.round(card?.height ?? 0)} px, task ${task}px), “Weiter” in view`,
    );
    await p.waitForTimeout(400);
    await shot(p, `43-class-projector-de-${width}`);
    await de.close();
  }
}
