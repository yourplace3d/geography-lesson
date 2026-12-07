/**
 * End-to-end checks for a stop's scene (the comic) on the model, run by smoke.mjs, on the example
 * lesson “What is a good life? Philosophers in Athens”. The example itself plays on an empty stage
 * (stage-checks.mjs); here it is played on the model: by its own link, with what puts each stop on
 * the stage taken off (which is what a lesson made before stages looks like, and what unticking
 * “empty stage” at every stop gives).
 * - it plays in one 4 km square of Athens, as an ethics lesson;
 * - a scene's figures stand on the model where the stop's pin is, and take the pin's place;
 * - after the opening each press of Next brings one line; the task comes when the scene is done;
 * - to the next stop the camera flies and the owl flies along; the figures come when it has arrived;
 * - a thought, the narrator's box, a picture panel: all of the stage shows, clear of the stop's card;
 * - Back shows a stop with its scene played; on to it again, the scene starts from its first line;
 * - on the projector everything is larger, and stays above the stop's text;
 * - the builder shows each stop's scene as a script; written there, it shows on the model at once;
 * - a lesson link carries the scene; a phone shows one bubble at a time, above the figures;
 * - with less motion asked for, nothing flies and nothing hops.
 * The map tiles here are a synthetic town near Stuttgart, so Athens has its real terrain and no buildings.
 */

import { inflateRawSync } from 'node:zlib';

const CENTRE = { lat: 37.982, lon: 23.726 };

/**
 * A lesson link's lesson with every stop on the model: the twelfth part of a stop, which says what
 * it shows in the model's place, is cut off (src/lesson.ts). Written plain ("j…"), as a browser
 * that can't deflate writes it.
 */
function onModel(hash) {
  const code = new URLSearchParams(hash.replace(/^#/, '')).get('ls') ?? '';
  const bytes = Buffer.from(code.slice(1), 'base64url');
  const lesson = JSON.parse((code[0] === 'z' ? inflateRawSync(bytes) : bytes).toString('utf8'));
  lesson.s = lesson.s.map((stop) => stop.slice(0, 11));
  return `#ls=j${Buffer.from(JSON.stringify(lesson), 'utf8').toString('base64url')}&s=1`;
}

export async function comicChecks({ browser, base, routeAll, expect, watchConsole, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'comic');
  page.on('dialog', (d) => d.accept());

  const helpers = (p) => {
    const playing = () => p.evaluate(() => window.__yourPlace.lesson().playing);
    const comic = () => p.evaluate(() => window.__yourPlace.comic());
    const arrived = () => p.waitForFunction(() => ['ready', 'error'].includes(window.__yourPlace.stage) && !window.__yourPlace.moving(), null, { timeout: 120000, polling: 200 });
    /** the figures stand there (the camera has arrived at the stop) */
    const staged = async () => {
      await p.waitForFunction(() => window.__yourPlace.comic()?.arrived === true && window.__yourPlace.comic().x !== null, null, { timeout: 60000, polling: 100 });
      // the stage has stepped aside as far as it will
      await p.waitForTimeout(700);
    };
    const next = async () => {
      await p.keyboard.press('PageDown');
      await p.waitForTimeout(150);
    };
    /** Next until the stop with this index shows (its opening, if it has one) */
    const toStop = async (index) => {
      for (let i = 0; i < 40 && (await playing()).index < index; i++) await next();
      await p.waitForFunction((k) => window.__yourPlace.lesson().playing?.index === k, index, { timeout: 30000 });
    };
    /** Next until the stop's scene has this many lines */
    const toLine = async (said) => {
      for (let i = 0; i < 14 && (await playing()).said < said; i++) await next();
    };
    /** the boxes of what shows on the stage (figures with their names, bubbles, the narrator's box), the stop's card and board picture, and the screen */
    const layout = () =>
      p.evaluate(() => {
        const c = window.__yourPlace.comic();
        const bar = document.getElementById('lesson-bar').getBoundingClientRect();
        const board = document.getElementById('lesson-board').getBoundingClientRect();
        // what is on screen: a bubble a crowded stage has put away is not
        const shown = [...document.querySelectorAll('#comic .comic-stage:not([hidden]) :is(.comic-slot, .comic-name, .comic-bubble, .comic-caption)')].filter((e) => !e.hidden && getComputedStyle(e).display !== 'none' && !e.closest('[hidden]'));
        const boxes = shown.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0);
        const names = shown.filter((e) => e.classList.contains('comic-name')).length;
        const bubbles = shown.filter((e) => e.classList.contains('comic-bubble')).length;
        const inScreen = boxes.every((b) => b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight);
        const apart = (b, o) => o.width === 0 || o.height === 0 || b.right <= o.left || b.left >= o.right || b.bottom <= o.top || b.top >= o.bottom;
        const clear = boxes.every((b) => apart(b, bar) && apart(b, board));
        return {
          boxes: boxes.length - names,
          bubbles,
          tight: !!c?.tight,
          inScreen,
          clear,
          bar: { top: Math.round(bar.top), bottom: Math.round(bar.bottom) },
          off: c && c.spot && c.x !== null ? Math.round(Math.hypot(c.x - c.spot.x, c.y - c.spot.y)) : null,
        };
      });
    return { playing, comic, arrived, staged, next, toStop, toLine, layout };
  };
  const { playing, comic, arrived, staged, next, toStop, toLine, layout } = helpers(page);

  // ---------------- the example's own link, its stops on the model: an ethics lesson in one square of Athens
  await page.goto(`${base}#ex=philosophers`);
  await page.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  const staged0 = await page.evaluate(() => ({ shows: window.__yourPlace.lesson().playing.shows, hash: location.hash }));
  const model = onModel(staged0.hash);
  await page.goto('about:blank');
  await page.goto(`${base}${model}`);
  await page.waitForFunction(() => window.__yourPlace?.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  expect(staged0.shows === 'stage' && (await playing()).shows === 'model' && (await page.evaluate(() => document.getElementById('app').dataset.shows)) === undefined, 'the example plays on an empty stage; its link without that part plays it on the model, as a lesson made before stages does');
  await arrived();
  const state = await page.evaluate(() => window.__yourPlace.state());
  expect(Math.abs(state.center.lat - CENTRE.lat) < 1e-5 && Math.abs(state.center.lon - CENTRE.lon) < 1e-5 && state.size === 4000, 'it shows a 4 × 4 km square of Athens: every philosopher’s place is in it');
  expect(
    /What is a good life\? Philosophers in Athens · Stop 1 of 7/.test(await page.textContent('#lesson-count')) && (await page.textContent('#lesson-figure')) === '2,400 years' && (await playing()).phase === 'opening',
    'stop 1 opens with how old the questions are: 2,400 years',
  );
  await page.evaluate(() => (window.__firstLoad = window.__yourPlace.timings));

  // ---------------- the owl stands on the Acropolis, where the stop's pin is, and takes the pin's place
  await staged();
  let c = await comic();
  expect(c.left?.figure === 'owl' && c.left.name === 'Owl' && !c.right && c.shown === 0 && c.left.text === null && c.lines === 5, `during the opening the owl stands there and says nothing yet (${JSON.stringify({ left: c.left?.name, shown: c.shown })})`);
  let l = await layout();
  expect(l.inScreen && l.clear && l.off !== null && l.off < 260, `it stands by its spot on the model, on screen and clear of the stop’s card (${JSON.stringify(l)})`);
  const pin = await page.evaluate(() => window.__yourPlace.pin());
  expect(pin.visible === false && pin.marked === false, 'the pin itself is hidden while the figures stand in its place');
  expect((await page.getAttribute('#comic', 'aria-label')) === 'Scene' && (await page.isVisible('#comic .comic-name')), 'the stage is labelled for screen readers, and the figure has its name under it');

  // ---------------- one line per press; the task waits until the scene is done
  await next();
  c = await comic();
  expect((await playing()).phase === 'talk' && (await playing()).said === 1 && /I am the owl of the goddess Athena/.test(c.left.text) && c.current === 'left', 'the first press brings the first line, in a speech bubble');
  expect((await page.isHidden('#lesson-task')) && (await page.isHidden('#lesson-op')), 'the task is not shown yet');
  expect(await page.evaluate(() => document.querySelector('#comic .comic-bubble-left').classList.contains('is-new') && document.querySelector('#comic .comic-left').classList.contains('is-speaking')), 'the new line pops in, and the figure that speaks raises its arm');
  await next();
  await next();
  c = await comic();
  expect((await playing()).said === 3 && /friends of wisdom/.test(c.left.text), 'each further press brings the next line: “philosophers … friends of wisdom”');
  await toLine(5);
  expect((await playing()).phase === 'task' && /I’ll fly ahead/.test((await comic()).left.text), 'with the last line the scene is done');
  expect((await page.isVisible('#lesson-task')) && (await page.textContent('#lesson-op-name')) === 'state' && /Level I/.test(await page.textContent('#lesson-level')), 'and the task shows, with its operator from the ethics list (“state”, level I)');
  l = await layout();
  expect(l.inScreen && l.clear, `the figures and their bubble stay clear of the card, now with the task on it (${JSON.stringify(l)})`);
  await shot(page, '80-comic-owl');
  await next();
  expect((await page.$$('.lesson-board-part')).length === 1 && (await playing()).index === 0, 'then the stop’s part of the board picture');

  // ---------------- to the Agora the camera flies, and the owl flies along
  // the flight is short, and software rendering draws few frames of it: the page itself notes, frame by frame, what shows on the way
  await page.evaluate(() => {
    const seen = (window.__onTheWay = { frames: 0, moving: 0, owl: 0, figures: 0 });
    const look = () => {
      const comic = window.__yourPlace.comic();
      if (window.__yourPlace.lesson().playing?.index === 1 && comic) {
        if (comic.arrived) return;
        seen.frames++;
        if (window.__yourPlace.moving()) seen.moving++;
        if (comic.flying && document.querySelector('#comic .comic-flyer:not([hidden]) svg.fig-owl')) seen.owl++;
        if (comic.x !== null || document.querySelector('#comic .comic-stage:not([hidden])')) seen.figures++;
      }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  await next();
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  await arrived();
  await staged();
  const onTheWay = await page.evaluate(() => window.__onTheWay);
  expect(onTheWay.frames >= 1 && onTheWay.moving >= 1 && onTheWay.owl >= 1 && onTheWay.owl >= onTheWay.frames - 1 && onTheWay.figures === 0, `on the way to the next stop the owl flies along, and no figures stand anywhere yet (${JSON.stringify(onTheWay)})`);
  c = await comic();
  expect(!c.flying && c.left?.figure === 'socrates' && c.left.name === 'Socrates' && c.right?.figure === 'soldier' && c.right.name === 'Laches', 'on the Agora stand Socrates and the general Laches, each with his own figure');
  expect(await page.evaluate(() => window.__yourPlace.timings === window.__firstLoad), 'no other model was loaded: the stops share one square');
  await page.waitForFunction(() => (window.__yourPlace.spotlight()?.strength ?? 0) >= 1, null, { timeout: 20000, polling: 200 });
  expect((await page.textContent('#lesson-figure')) === 'c. 420 BC' && (await playing()).phase === 'opening', 'the stop opens with its year, about 420 BC');
  await next();
  c = await comic();
  expect(/what is courage\?/.test(c.left.text) && c.current === 'left' && c.right.text === null, 'Socrates asks: what is courage?');
  await next();
  c = await comic();
  expect(/stays at his post/.test(c.right.text) && c.current === 'right' && /what is courage/.test(c.left.text), 'Laches answers; both bubbles show, each beside its speaker');
  expect(c.left.bubble.x + c.left.bubble.w <= c.left.box.x + 4 && c.right.bubble.x >= c.right.box.x + c.right.box.w - 4, 'the left speaker’s bubble is on the left, the right speaker’s on the right');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#comic .comic-bubble-left')).opacity < 1 && getComputedStyle(document.querySelector('#comic .comic-bubble-right')).opacity === '1'), 'the earlier line steps back for the one being read');
  await next();
  await next();
  c = await comic();
  expect((await playing()).said === 4 && c.right.kind === 'think' && /I had not thought of that/.test(c.right.text), 'a line in brackets is a thought: Laches’ thought bubble');
  l = await layout();
  expect(l.inScreen && l.clear && l.off < 260, `the whole stage is on screen, by its spot (${JSON.stringify(l)})`);
  await shot(page, '81-comic-agora');

  // ---------------- Back shows a stop with its scene played; on to a stop again, its scene starts anew
  await page.keyboard.press('PageUp');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0, null, { timeout: 10000 });
  await arrived();
  await staged();
  expect((await playing()).phase === 'task' && (await playing()).said === 5 && /I’ll fly ahead/.test((await comic()).left.text), 'back at stop 1, its scene shows as it was left: played, the task in view');
  await next();
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  await arrived();
  await staged();
  c = await comic();
  expect((await playing()).said === 0 && (await playing()).phase === 'talk' && c.left.text === null && c.right.text === null, 'on to stop 2 again: its scene starts from the first line (so Back, then Next, plays a scene again)');

  // ---------------- Plato's cave: a picture panel in the bubble, and the owl asks
  await toStop(2);
  await arrived();
  await staged();
  c = await comic();
  expect(c.left?.figure === 'plato' && c.right?.figure === 'owl' && (await page.textContent('#lesson-figure')) === 'c. 387 BC', 'at the Academy stand Plato and the owl; the stop opens with about 387 BC');
  await next();
  await page.waitForTimeout(600);
  c = await comic();
  const panel = await page.evaluate(() => {
    const svg = document.querySelector('#comic .comic-bubble-left svg.art-cave-shadows');
    const r = svg?.getBoundingClientRect();
    return r ? { w: Math.round(r.width), h: Math.round(r.height), moving: getComputedStyle(svg.querySelector('.art-parade')).animationName } : null;
  });
  expect(c.left.art === 'cave-shadows' && /chained in a cave since childhood/.test(c.left.text) && !!panel && panel.w > 200 && Math.abs(panel.w / panel.h - 1.6) < 0.05, `Plato’s first line comes with a picture: the cave and its shadows (${JSON.stringify(panel)})`);
  expect(panel?.moving === 'art-parade', 'the shadows move along the wall');
  l = await layout();
  expect(l.inScreen && l.clear, `the tall bubble with its picture is all on screen, clear of the card (${JSON.stringify(l)})`);
  await shot(page, '82-comic-cave');
  // line 3 has no picture, line 4 the next one: the figures keep their place
  await toLine(3);
  await page.waitForTimeout(600);
  const plain = await comic();
  await toLine(4);
  await page.waitForTimeout(600);
  c = await comic();
  expect(
    plain.left.art === null && c.left.art === 'cave-turn' && plain.x !== null && Math.abs(c.x - plain.x) < 2 && Math.abs(c.y - plain.y) < 2,
    `the figures do not move when a picture comes or goes: the stage made room for the whole scene at the start (${plain.x},${plain.y} → ${c.x},${c.y})`,
  );
  await toLine(5);
  c = await comic();
  expect(c.left.art === 'cave-sun' && /the sun/.test(c.left.text) && /whole world/.test(c.right.text), 'three pictures tell the story: the shadows, the fire, the sun');
  await toLine(8);
  expect((await playing()).phase === 'task' && (await comic()).right.kind === 'think' && (await page.textContent('#lesson-op-name')) === 'explain with examples', 'the scene ends with the owl’s thought, and the task asks to explain with examples');

  // ---------------- Diogenes: the narrator's box, which makes room again after a line
  await toStop(3);
  await arrived();
  await staged();
  await next();
  c = await comic();
  expect(c.current === 'caption' && /Diogenes lives in a big clay jar/.test(c.caption) && c.left?.figure === 'owl' && c.right?.figure === 'diogenes', 'a line without a name is the narrator’s: a box under the figures (the owl and Diogenes in his jar)');
  l = await layout();
  expect(l.boxes === 3 && l.inScreen && l.clear, `the narrator’s box is on screen too (${JSON.stringify(l)})`);
  await next();
  expect(/you live in a jar/.test((await comic()).left.text) && !!(await comic()).caption, 'it stays for the line that follows');
  await next();
  expect((await comic()).caption === null && /keeps the rain off/.test((await comic()).right.text), 'and leaves with the one after that');
  await shot(page, '83-comic-diogenes');

  // ---------------- the projector: larger, and above the stop's text
  const small = (await comic()).right.box;
  await page.click('#lesson-projector');
  await page.waitForTimeout(900);
  await arrived();
  await staged();
  c = await comic();
  l = await layout();
  const type = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#comic .comic-bubble-right')).fontSize));
  expect(c.right.box.h > small.h * 1.2 && type >= 18, `on the projector the figures are larger (${small.h} → ${c.right.box.h} px) and the bubbles read from the back of the room (${type} px)`);
  expect(l.inScreen && l.clear && c.right.box.y + c.right.box.h <= l.bar.top, `figures and bubbles stand above the stop’s text (${JSON.stringify(l)})`);
  await shot(page, '84-comic-projector');
  // the crowded end of a stop: the task makes the bar taller, and the board picture opens over the model
  await toLine(8);
  await page.waitForTimeout(900);
  expect((await playing()).phase === 'task', 'still on the projector, the scene is played to its end and the task shows');
  l = await layout();
  expect(l.inScreen && l.clear && l.bubbles >= 1, `with the task in the bar, the figures, their names and the line being read stay above it (${JSON.stringify(l)})`);
  await next();
  await page.waitForTimeout(1200);
  const open = await page.evaluate(() => document.getElementById('lesson-board').dataset.open === 'true' && document.querySelectorAll('.lesson-board-part').length === 4);
  l = await layout();
  expect(open && l.inScreen && l.clear && l.bubbles >= 1, `with the board picture open over the model as well, everything that shows is still clear of both (${JSON.stringify(l)})`);
  await shot(page, '87-comic-crowded');
  await page.click('#lesson-projector');
  await page.waitForTimeout(600);

  // ---------------- the last stops, and the lesson's level path
  await toStop(4);
  await arrived();
  await staged();
  await toLine(3);
  c = await comic();
  expect(c.left?.figure === 'aristotle' && c.left.art === 'balance' && /Courage lies in between/.test(c.left.text), `Aristotle shows the middle on a balance (${JSON.stringify({ left: c.left?.figure, art: c.left?.art })})`);
  await toStop(5);
  await arrived();
  await staged();
  expect((await comic()).right?.figure === 'epicurus' && (await page.evaluate(() => window.__yourPlace.spotlight())) === null, 'Epicurus stands on the road to the Academy; nothing is lit, since where his Garden lay is not known');
  await toStop(6);
  await arrived();
  await staged();
  await toLine(5);
  expect((await playing()).phase === 'task' && (await page.textContent('#lesson-op-name')) === 'judge' && /Level III/.test(await page.textContent('#lesson-level')), 'the last stop asks for a judgement (level III)');
  expect(await page.evaluate(() => window.__yourPlace.timings === window.__firstLoad), 'all seven stops were shown on the one model loaded at the start');
  await next();
  expect(await page.evaluate(() => document.getElementById('lesson-next').disabled), 'after the last board part, Next has nothing more to do');

  // ---------------- the builder: each stop's scene as a script
  await page.click('#lesson-edit');
  await page.waitForSelector('#lesson-built:not([hidden])');
  const built = await page.evaluate(() => ({
    stops: document.querySelectorAll('#lesson-stops .lesson-stop').length,
    subject: document.getElementById('lesson-subject').value,
    levels: document.getElementById('lesson-levels').textContent,
    scenes: [...document.querySelectorAll('#lesson-stops .lesson-talk-preview')].map((e) => e.textContent),
    comic: window.__yourPlace.comic(),
    pin: window.__yourPlace.pin().visible,
  }));
  expect(built.stops === 7 && built.subject === 'eth' && /I → II → II → II → II → II → III/.test(built.levels), `“Change this lesson” puts it in the builder: 7 stops, ethics, ${built.levels}`);
  expect(built.scenes.length === 7 && /Scene: 5 lines/.test(built.scenes[0]) && /Scene: 8 lines/.test(built.scenes[1]), `each stop’s preview says it has a scene (${built.scenes.slice(0, 2).join(', ')})`);
  expect(built.comic === null && built.pin === true, 'in the builder no figures stand on the model, and the pin is back');
  await page.locator('#lesson-stops .lesson-stop').nth(1).locator('.lesson-go').click();
  await arrived();
  await page.locator('#lesson-stops .lesson-stop').nth(1).locator('.lesson-pen').click();
  await page.waitForSelector('.lesson-edit-talk');
  const script = await page.inputValue('.lesson-edit-talk');
  expect(script.split('\n').length === 8 && script.startsWith('Socrates: Laches, you are a general.') && /Laches: \(Hm\. I had not thought of that …\)/.test(script), 'the stop’s editor shows the scene as a script, one line per bubble');
  await staged();
  c = await comic();
  expect(c.shown === 8 && c.left?.name === 'Socrates' && /no good life for me/.test(c.left.text) && (await page.evaluate(() => window.__yourPlace.pin().visible)), 'while a stop is being edited its whole scene shows on the model, and the pin stays to be moved');
  // written in the editor, it shows at once
  await page.fill('.lesson-edit-talk', 'Teacher: Good morning!\nMia: (Why so early?)\nThe bell rings.');
  await page.waitForTimeout(500);
  c = await comic();
  expect(
    c.left?.name === 'Teacher' && c.left.figure === 'woman' && c.left.text === 'Good morning!' && c.right?.name === 'Mia' && ['woman', 'man'].includes(c.right.figure) && c.right.kind === 'think' && c.caption === 'The bell rings.',
    `a scene written in the editor shows on the model at once; any name gets a figure (${JSON.stringify({ left: c.left?.figure, right: c.right?.figure })})`,
  );
  expect(await page.evaluate(() => !document.querySelector('#comic .is-new')), 'nothing hops while a scene is being written');
  await shot(page, '85-comic-editor');
  await page.click('.lesson-done');
  expect(/Scene: 3 lines/.test(await page.locator('#lesson-stops .lesson-stop').nth(1).locator('.lesson-talk-preview').textContent()) && (await comic()) === null, 'done: the stop’s preview counts three lines, and the figures leave the model');
  // a stop whose scene is emptied has none
  await page.locator('#lesson-stops .lesson-stop').nth(0).locator('.lesson-pen').click();
  await page.fill('.lesson-edit-talk', '   ');
  await page.click('.lesson-done');
  expect((await page.locator('#lesson-stops .lesson-talk-preview').count()) === 6, 'a scene that is emptied is gone from its stop');

  // ---------------- the lesson's link carries the scenes
  await page.click('#lesson-play');
  await page.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 30000 });
  const link = await page.evaluate(() => location.href.replace(/&s=\d+$/, '&s=2'));
  expect((await comic()) === null && (await playing()).lines === 0, 'played from the builder: stop 1 now has no scene');
  const p2 = await ctx.newPage();
  watchConsole(p2, 'comic link');
  const h2 = helpers(p2);
  await p2.goto(link);
  await p2.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 1, null, { timeout: 60000 });
  await h2.arrived();
  await h2.staged();
  // the stop's opening is left, and the first line comes
  await h2.next();
  c = await h2.comic();
  expect(c.lines === 3 && c.left?.name === 'Teacher' && c.left.text === 'Good morning!' && (await h2.playing()).said === 1, `the lesson’s link carries the scene: opened elsewhere, the teacher says good morning (${link.length} characters)`);
  await p2.close();
  await ctx.close();

  // ---------------- a phone: one bubble at a time, above the figures
  const phone = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await routeAll(phone);
  const mp = await phone.newPage();
  watchConsole(mp, 'comic phone');
  const hm = helpers(mp);
  await mp.goto(`${base}${model}`);
  await mp.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  await hm.arrived();
  await mp.tap('#lesson-next');
  await mp.tap('#lesson-next');
  for (let i = 0; i < 12 && (await hm.playing()).index < 1; i++) await mp.tap('#lesson-next');
  await hm.arrived();
  await hm.staged();
  for (let i = 0; i < 3; i++) await mp.tap('#lesson-next');
  await mp.waitForTimeout(700);
  c = await hm.comic();
  l = await hm.layout();
  const shownBubbles = await mp.evaluate(() => [...document.querySelectorAll('#comic .comic-bubble')].filter((b) => getComputedStyle(b).display !== 'none' && !b.hidden).length);
  expect((await hm.playing()).said === 3 && c.current === 'left' && shownBubbles === 1 && c.left.bubble.y + c.left.bubble.h <= c.left.box.y + 2, `on a phone only the line being read shows, above the figures (${JSON.stringify(c.left.bubble)})`);
  expect(l.inScreen && l.clear, `and all of it fits the narrow screen, clear of the stop’s card (${JSON.stringify(l)})`);
  await shot(mp, '86-comic-phone');
  await phone.close();

  // ---------------- less motion: nothing flies, nothing hops
  const calm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await routeAll(calm);
  const cp = await calm.newPage();
  watchConsole(cp, 'comic calm');
  const hc = helpers(cp);
  await cp.goto(`${base}${model}`);
  await cp.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  await hc.arrived();
  await hc.staged();
  await hc.toStop(1);
  const calmWay = await cp.evaluate(() => window.__yourPlace.comic());
  await hc.staged();
  await hc.next();
  const still = await cp.evaluate(() => ({
    fig: getComputedStyle(document.querySelector('#comic .comic-fig')).animationName,
    body: getComputedStyle(document.querySelector('#comic .fig-body')).animationName,
    bubble: getComputedStyle(document.querySelector('#comic .comic-bubble-left')).animationName,
    text: window.__yourPlace.comic().left.text,
  }));
  expect(!calmWay.flying && still.fig === 'none' && still.body === 'none' && still.bubble === 'none' && /what is courage/.test(still.text), `with less motion asked for, the owl does not fly and nothing hops; the lines still come (${JSON.stringify(still)})`);
  await calm.close();
}
