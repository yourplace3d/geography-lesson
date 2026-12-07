/**
 * End-to-end checks for stops on an empty stage, run by smoke.mjs, on the example lesson “What is a
 * good life? Philosophers in Athens”, which plays without the model:
 * - the start screen lists it and says so; it plays at once and loads nothing of the place: from
 *   the first stop to the last the page asks the map's servers for nothing;
 * - the model's canvas, panel, buttons and credits are away; the lesson's card, its board picture
 *   and the projector view are as ever;
 * - the figures stand in the middle of what the card leaves free, larger than on the model, and are
 *   there at once: on to the next stop nothing flies;
 * - Next brings a line per press, and so does a tap on the stage;
 * - a picture's bubble comes and goes without the figures moving; all of it stays clear of the card;
 * - “Change this lesson” opens the stop's place for the builder; each stop's preview says it is on
 *   an empty stage; its editor shows the stage as the class will see it, and without the tick the
 *   stop is on the model again, with its scene, its spotlight and its check;
 * - a lesson can mix both: the model is put away for a stop on the stage, and back for the next;
 * - the lesson's link carries it; a phone and less motion work as on the model.
 * The scenes themselves (figures, bubbles, pictures, the flight between stops) are checked on the
 * model, in comic-checks.mjs.
 */

const CENTRE = { lat: 37.982, lon: 23.726 };
/** what the app asks the map's servers for: tiles, terrain, the names of places, satellite pictures */
const MAP_SERVERS = /openfreemap|terrarium|photon\.komoot|overpass|maps\.mail\.ru|nominatim|sentinel-cogs/;

export async function stageChecks({ browser, base, routeAll, expect, watchConsole, shot }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await routeAll(ctx);
  const page = await ctx.newPage();
  watchConsole(page, 'stage');
  page.on('dialog', (d) => d.accept());
  const asked = [];
  page.on('request', (r) => MAP_SERVERS.test(r.url()) && asked.push(r.url()));

  const helpers = (p) => {
    const playing = () => p.evaluate(() => window.__yourPlace.lesson().playing);
    const comic = () => p.evaluate(() => window.__yourPlace.comic());
    /** what stands in the model's place, and which of the page's parts show */
    const look = () =>
      p.evaluate(() => {
        const app = document.getElementById('app');
        const shown = (sel) => {
          const e = document.querySelector(sel);
          if (!e || e.closest('[hidden]')) return false;
          const s = getComputedStyle(e);
          return s.display !== 'none' && s.visibility !== 'hidden';
        };
        return {
          shows: app.dataset.shows ?? 'model',
          mode: app.dataset.mode,
          // idle: no place was ever opened
          loading: window.__yourPlace.stage,
          centre: window.__yourPlace.state().center,
          canvas: shown('#scene'),
          panel: shown('#sheet'),
          buttons: shown('#fabs'),
          credits: shown('.attribution'),
          card: shown('#lesson-bar'),
        };
      });
    /** a model is ready and the camera stands still */
    const arrived = () => p.waitForFunction(() => ['ready', 'error'].includes(window.__yourPlace.stage) && !window.__yourPlace.moving(), null, { timeout: 120000, polling: 200 });
    /** the figures stand there */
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
          // the leftmost and rightmost of what shows
          left: Math.round(Math.min(...boxes.map((b) => b.left))),
          right: Math.round(Math.max(...boxes.map((b) => b.right))),
          bar: { left: Math.round(bar.left), top: Math.round(bar.top), right: Math.round(bar.right), bottom: Math.round(bar.bottom) },
          off: c && c.spot && c.x !== null ? Math.round(Math.hypot(c.x - c.spot.x, c.y - c.spot.y)) : null,
        };
      });
    /** a point of the stage with nothing over it, to tap on (bubbles and figures let a tap through) */
    const freePoint = () =>
      p.evaluate(() => {
        for (const x of [innerWidth - 30, innerWidth / 2, 30])
          for (let y = innerHeight - 30; y > 30; y -= 40) if (document.elementFromPoint(x, y)?.id === 'stage') return { x, y };
        return null;
      });
    return { playing, comic, look, arrived, staged, next, toStop, toLine, layout, freePoint };
  };
  const { playing, comic, look, arrived, staged, next, toStop, toLine, layout, freePoint } = helpers(page);

  // ---------------- the start screen lists it and says how it plays; it plays at once, and loads nothing
  await page.goto(base);
  await page.waitForSelector('#example-list .example-item');
  const listed = await page.textContent('#example-list');
  expect(/What is a good life\? Philosophers in Athens/.test(listed) && /on an empty stage, without the 3D model/.test(listed), 'the start screen lists the philosophers’ lesson, and says it plays on an empty stage, without the 3D model');
  await page.click('#example-list .example-open[data-example="philosophers"]');
  await page.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  let v = await look();
  expect((await playing()).shows === 'stage' && v.shows === 'stage' && v.loading === 'idle' && v.centre === null, `it plays on an empty stage: no place is opened and no model loaded (${JSON.stringify(v)})`);
  expect(!v.canvas && !v.panel && !v.buttons && !v.credits && v.card, `the model’s canvas, its panel, buttons and credits are away; the lesson’s card is there (${JSON.stringify(v)})`);
  expect(
    /What is a good life\? Philosophers in Athens · Stop 1 of 7/.test(await page.textContent('#lesson-count')) && (await page.textContent('#lesson-figure')) === '2,400 years' && (await playing()).phase === 'opening',
    'the lesson’s frame is as ever: stop 1 of 7 opens with how old the questions are, 2,400 years',
  );

  // ---------------- the owl stands on the stage at once, beside the card, larger than on the model
  await staged();
  let c = await comic();
  expect(c.plain && c.arrived && c.spot === null && c.left?.figure === 'owl' && c.left.name === 'Owl' && !c.right && c.shown === 0 && c.left.text === null, `during the opening the owl stands on the stage and says nothing yet (${JSON.stringify({ plain: c.plain, left: c.left?.name, shown: c.shown })})`);
  let l = await layout();
  expect(l.inScreen && l.clear && l.left > l.bar.right, `it stands beside the lesson’s card, on screen (${JSON.stringify(l)})`);
  expect(c.left.box.h >= 180, `with the screen to themselves the figures are larger than on the model (${c.left.box.h} px tall)`);
  expect(
    await page.evaluate(() => {
      const light = getComputedStyle(document.querySelector('#comic .comic-stage'), '::before');
      const floor = getComputedStyle(document.querySelector('#comic .comic-stage'), '::after');
      return light.content !== 'none' && /gradient/.test(light.backgroundImage) && floor.content !== 'none' && /gradient/.test(getComputedStyle(document.getElementById('stage')).backgroundImage);
    }),
    'the stage has a wall and a floor, and the figures stand in a pool of light',
  );

  // ---------------- one line per press; a lone figure and its bubble stand in the middle together
  await next();
  c = await comic();
  expect((await playing()).phase === 'talk' && (await playing()).said === 1 && /I am the owl of the goddess Athena/.test(c.left.text) && c.current === 'left', 'the first press brings the first line, in a speech bubble');
  l = await layout();
  const middle = (l.bar.right + 1280) / 2;
  expect(Math.abs((l.left + l.right) / 2 - middle) < 70, `the owl and its bubble stand in the middle of the free part together (${l.left}–${l.right}, the middle is at ${middle})`);
  expect((await page.isHidden('#lesson-task')) && (await page.isHidden('#lesson-op')), 'the task is not shown yet');
  await toLine(5);
  expect((await playing()).phase === 'task' && /I’ll fly ahead/.test((await comic()).left.text), 'with the last line the scene is done');
  expect((await page.isVisible('#lesson-task')) && (await page.textContent('#lesson-op-name')) === 'state' && /Level I/.test(await page.textContent('#lesson-level')), 'and the task shows, with its operator and level');
  l = await layout();
  expect(l.inScreen && l.clear, `the owl and its bubble stay clear of the card, now with the task on it (${JSON.stringify(l)})`);
  await shot(page, '88-stage-owl');
  await next();
  expect((await page.$$('.lesson-board-part')).length === 1 && (await playing()).index === 0, 'then the stop’s part of the board picture');

  // ---------------- on to the next stop: nothing flies, the next cast is simply there
  await page.evaluate(() => {
    const seen = (window.__onTheWay = { frames: 0, moving: 0 });
    const watch = () => {
      const comic = window.__yourPlace.comic();
      if (window.__yourPlace.lesson().playing?.index === 1 && comic) {
        seen.frames++;
        if (comic.flying || window.__yourPlace.moving()) seen.moving++;
      }
      if (seen.frames < 40) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });
  await next();
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  await staged();
  const onTheWay = await page.evaluate(() => window.__onTheWay);
  c = await comic();
  expect(onTheWay.frames >= 1 && onTheWay.moving === 0, `on to the next stop nothing flies: there is no camera to fly, and no owl on the way (${JSON.stringify(onTheWay)})`);
  expect(c.plain && c.left?.figure === 'socrates' && c.left.name === 'Socrates' && c.right?.figure === 'soldier' && c.right.name === 'Laches', 'Socrates and the general Laches stand on the stage');
  expect((await page.textContent('#lesson-figure')) === 'c. 420 BC' && (await playing()).phase === 'opening' && (await page.evaluate(() => window.__yourPlace.spotlight())) === null, 'the stop opens with its year; its spotlight has nothing to light');

  // ---------------- a tap on the stage goes on, like Next
  const free = await freePoint();
  expect(!!free && (await page.evaluate(() => getComputedStyle(document.getElementById('stage')).cursor)) === 'pointer', `the empty stage can be tapped (${JSON.stringify(free)})`);
  await page.mouse.click(free?.x ?? 1250, free?.y ?? 770);
  await page.waitForTimeout(200);
  c = await comic();
  expect((await playing()).said === 1 && /what is courage\?/.test(c.left.text) && c.current === 'left' && c.right.text === null, 'a tap on the stage goes on like Next: Socrates asks what courage is');
  await page.mouse.click(free?.x ?? 1250, free?.y ?? 770);
  await page.waitForTimeout(200);
  c = await comic();
  expect((await playing()).said === 2 && /stays at his post/.test(c.right.text) && c.current === 'right', 'another tap: Laches answers');
  expect(c.left.bubble.x + c.left.bubble.w <= c.left.box.x + 4 && c.right.bubble.x >= c.right.box.x + c.right.box.w - 4, 'the left speaker’s bubble is on the left, the right speaker’s on the right');
  // the new bubble has popped in by now (it overshoots its size on the way)
  await page.waitForTimeout(500);
  l = await layout();
  expect(l.inScreen && l.clear && l.bubbles === 2 && !l.tight && l.left > l.bar.right, `both figures and both bubbles fit beside the card (${JSON.stringify(l)})`);
  await toLine(4);
  expect((await comic()).right.kind === 'think', 'a line in brackets is a thought');
  await shot(page, '89-stage-agora');

  // ---------------- Back shows a stop with its scene played; on to a stop again, its scene starts anew
  await page.keyboard.press('PageUp');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 0, null, { timeout: 10000 });
  await staged();
  expect((await playing()).phase === 'task' && (await playing()).said === 5 && /I’ll fly ahead/.test((await comic()).left.text) && (await comic()).plain, 'back at stop 1, its scene shows as it was left: played, the task in view');
  await next();
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  await staged();
  c = await comic();
  expect((await playing()).said === 0 && (await playing()).phase === 'talk' && c.left?.name === 'Socrates' && c.left.text === null && c.right.text === null, 'on to stop 2 again: its scene starts from the first line');

  // ---------------- Plato's cave: the pictures come and go, and the figures keep their place
  await toStop(2);
  await staged();
  c = await comic();
  expect(c.left?.figure === 'plato' && c.right?.figure === 'owl' && (await page.textContent('#lesson-figure')) === 'c. 387 BC', 'Plato and the owl; the stop opens with about 387 BC');
  const places = [{ x: c.x, y: c.y }];
  await next();
  await page.waitForTimeout(600);
  c = await comic();
  places.push({ x: c.x, y: c.y });
  const panel = await page.evaluate(() => {
    const svg = document.querySelector('#comic .comic-bubble-left svg.art-cave-shadows');
    const r = svg?.getBoundingClientRect();
    return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null;
  });
  expect(c.left.art === 'cave-shadows' && /chained in a cave since childhood/.test(c.left.text) && !!panel && panel.w > 200 && Math.abs(panel.w / panel.h - 1.6) < 0.05, `Plato’s first line comes with a picture: the cave and its shadows (${JSON.stringify(panel)})`);
  l = await layout();
  expect(l.inScreen && l.clear && l.left > l.bar.right, `the bubble with its picture stands beside the figure, all on screen and beside the card (${JSON.stringify(l)})`);
  expect(c.left.bubble.y < c.left.box.y && c.left.bubble.y + c.left.bubble.h > c.left.box.y + c.left.box.h * 0.9, `like a board beside the figure, from above its head to about its feet (${JSON.stringify(c.left.bubble)}, the figure ${JSON.stringify(c.left.box)})`);
  await shot(page, '90-stage-cave');
  for (const line of [2, 3, 4, 5]) {
    await toLine(line);
    await page.waitForTimeout(500);
    c = await comic();
    places.push({ x: c.x, y: c.y });
  }
  expect(c.left.art === 'cave-sun' && places.every((q) => Math.abs(q.x - places[0].x) < 2 && Math.abs(q.y - places[0].y) < 2), `from the opening through all three pictures the figures keep their place (${places.map((q) => `${q.x},${q.y}`).join(' ')})`);
  await toLine(8);
  expect((await playing()).phase === 'task' && (await comic()).right.kind === 'think', 'the scene ends with the owl’s thought, and the task shows');

  // ---------------- Diogenes: the narrator's box under the figures
  await toStop(3);
  await staged();
  await next();
  c = await comic();
  expect(c.current === 'caption' && /Diogenes lives in a big clay jar/.test(c.caption) && c.left?.figure === 'owl' && c.right?.figure === 'diogenes', 'a line without a name is the narrator’s: a box under the figures');
  l = await layout();
  expect(l.boxes === 3 && l.inScreen && l.clear, `the narrator’s box is on screen too (${JSON.stringify(l)})`);
  await next();
  await next();
  expect((await comic()).caption === null && /keeps the rain off/.test((await comic()).right.text), 'it leaves after the line that follows it');

  // ---------------- the projector: larger still, and above the stop's text
  const small = (await comic()).right.box;
  await page.click('#lesson-projector');
  await page.waitForTimeout(900);
  await staged();
  c = await comic();
  l = await layout();
  const type = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#comic .comic-bubble-right')).fontSize));
  expect(c.plain && c.right.box.h > small.h * 1.15 && type >= 19, `on the projector the figures are larger still (${small.h} → ${c.right.box.h} px) and the bubbles read from the back of the room (${type} px)`);
  expect(l.inScreen && l.clear && c.right.box.y + c.right.box.h <= l.bar.top, `figures and bubbles stand above the stop’s text (${JSON.stringify(l)})`);
  v = await look();
  expect(v.shows === 'stage' && !v.canvas && !v.credits && v.card, 'the projector view shows the stage and the stop’s text, and nothing of a map');
  await shot(page, '91-stage-projector');
  // the crowded end of a stop: the task makes the bar taller, and the board picture opens
  await toLine(8);
  await page.waitForTimeout(900);
  l = await layout();
  expect((await playing()).phase === 'task' && l.inScreen && l.clear && l.bubbles >= 1, `with the task in the bar, the figures, their names and the line being read stay above it (${JSON.stringify(l)})`);
  await next();
  await page.waitForTimeout(1200);
  const open = await page.evaluate(() => document.getElementById('lesson-board').dataset.open === 'true' && document.querySelectorAll('.lesson-board-part').length === 4);
  l = await layout();
  expect(open && l.inScreen && l.clear && l.bubbles >= 1, `with the board picture open as well, everything that shows is still clear of both (${JSON.stringify(l)})`);
  await shot(page, '92-stage-crowded');
  await page.click('#lesson-projector');
  await page.waitForTimeout(600);

  // ---------------- to the end of the lesson without one request to the map's servers
  await toStop(4);
  await staged();
  await toLine(3);
  c = await comic();
  expect(c.left?.figure === 'aristotle' && c.left.art === 'balance', 'Aristotle shows the middle on a balance');
  await toStop(6);
  await staged();
  await toLine(5);
  expect((await playing()).phase === 'task' && (await page.textContent('#lesson-op-name')) === 'judge' && /Level III/.test(await page.textContent('#lesson-level')), 'the last stop asks for a judgement (level III)');
  await next();
  expect(await page.evaluate(() => document.getElementById('lesson-next').disabled), 'after the last board part, Next has nothing more to do');
  // the whole board picture is longer than its panel on the projector: the panel shows its end, where the stop's own part is
  await page.click('#lesson-projector');
  await page.waitForTimeout(700);
  await page.click('#lesson-board-btn');
  await page.waitForTimeout(400);
  const boardEnd = await page.evaluate(() => {
    const board = document.getElementById('lesson-board');
    const box = board.getBoundingClientRect();
    const parts = [...document.querySelectorAll('.lesson-board-part')].map((e) => ({ own: e.classList.contains('is-new'), r: e.getBoundingClientRect() }));
    const inView = (r) => r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
    return { parts: parts.length, shown: parts.filter((q) => inView(q.r)).length, scrolls: board.scrollHeight > board.clientHeight + 1, own: parts.some((q) => q.own && inView(q.r)), last: parts.length ? parts[parts.length - 1].own : false };
  });
  expect(boardEnd.parts === 7 && boardEnd.last && boardEnd.own && (!boardEnd.scrolls || boardEnd.shown < 7), `on the projector the board picture’s panel shows the stop’s own part, the last of seven, also where the whole picture does not fit (${JSON.stringify(boardEnd)})`);
  await page.click('#lesson-projector');
  await page.waitForTimeout(600);
  v = await look();
  expect(asked.length === 0 && v.loading === 'idle' && v.centre === null, `through all seven stops the page asked the map’s servers for nothing: no tiles, no terrain, no names (${asked.length} requests)`);

  // ---------------- "Change this lesson": the builder opens the stop's place
  await page.click('#lesson-edit');
  await page.waitForSelector('#lesson-built:not([hidden])');
  await arrived();
  v = await look();
  const state = await page.evaluate(() => window.__yourPlace.state());
  expect(v.shows === 'model' && v.mode === 'model' && v.canvas && v.panel && Math.abs(state.center.lat - CENTRE.lat) < 1e-5 && Math.abs(state.center.lon - CENTRE.lon) < 1e-5 && state.size === 4000 && asked.length > 0, `“Change this lesson” opens the stop’s place, a 4 × 4 km square of Athens: the builder works on a model (${JSON.stringify(v)})`);
  const built = await page.evaluate(() => ({
    stops: document.querySelectorAll('#lesson-stops .lesson-stop').length,
    scenes: document.querySelectorAll('#lesson-stops .lesson-talk-preview').length,
    stages: [...document.querySelectorAll('#lesson-stops .lesson-stage-preview')].map((e) => e.textContent),
    lights: document.querySelectorAll('#lesson-stops .lesson-focus-preview').length,
    comic: window.__yourPlace.comic(),
  }));
  expect(built.stops === 7 && built.scenes === 7 && built.stages.length === 7 && /On an empty stage, without the model/.test(built.stages[0]), `each stop’s preview says it has a scene, on an empty stage (${built.stages[0]})`);
  expect(built.lights === 0 && built.comic === null, 'a spotlight that has nothing to light is not listed; in the builder no figures stand anywhere');

  // ---------------- a stop's editor shows the stage as the class will see it; without the tick the stop is on the model
  await page.locator('#lesson-stops .lesson-stop').nth(1).locator('.lesson-pen').click();
  await page.waitForSelector('.lesson-edit-stage');
  await staged();
  v = await look();
  c = await comic();
  expect((await page.isChecked('.lesson-edit-stage')) && /Show an empty stage instead of the model/.test(await page.textContent('.lesson-stage-check')), 'the stop’s editor has “Show an empty stage instead of the model” ticked');
  expect(v.shows === 'stage' && !v.canvas && v.panel && c.plain && c.shown === 8 && /no good life for me/.test(c.left.text), `and the stage shows in the model’s place, with the whole scene; the builder’s panel stays (${JSON.stringify(v)})`);
  const panelRight = await page.evaluate(() => Math.round(document.getElementById('sheet').getBoundingClientRect().right));
  l = await layout();
  expect(l.left > panelRight && l.inScreen, `the scene stands beside the panel (${l.left} > ${panelRight})`);
  expect((await page.locator('.lesson-edit-focus, .lesson-edit-check, .lesson-retake').count()) === 0, 'what needs the model (a view to take, a check with the pin, a spotlight) is not offered');
  await shot(page, '93-stage-editor');
  await page.click('.lesson-edit-stage');
  await arrived();
  await staged();
  v = await look();
  c = await comic();
  expect(!(await page.isChecked('.lesson-edit-stage')) && v.shows === 'model' && v.canvas && !c.plain && c.spot !== null && c.shown === 8, `without the tick the stop shows the model again, and its scene stands on it (${JSON.stringify(v)})`);
  expect((await page.locator('.lesson-edit-focus, .lesson-edit-check, .lesson-retake').count()) === 3 && (await page.inputValue('.lesson-edit-focus')) === '250', 'the view, the check and the spotlight can be chosen again; the stop kept its spotlight of 250 m');
  expect(await page.evaluate(() => document.activeElement?.classList.contains('lesson-edit-stage')), 'the tick keeps the keyboard’s focus');
  await page.click('.lesson-done');
  expect((await page.locator('#lesson-stops .lesson-stage-preview').count()) === 6 && (await page.locator('#lesson-stops .lesson-stop').nth(1).locator('.lesson-focus-preview').count()) === 1, 'done: six stops are on the stage, and stop 2 lists its spotlight');

  // ---------------- a lesson can mix both: the model is put away for a stop on the stage, and back for the next
  await page.click('#lesson-play');
  await page.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 30000 });
  await staged();
  v = await look();
  expect(v.shows === 'stage' && !v.canvas && !v.panel && !v.buttons && !v.credits && v.loading === 'ready' && (await comic()).plain, `played from the builder, stop 1 is on the stage: the model that is loaded is put away, with its panel, buttons and credits (${JSON.stringify(v)})`);
  await toStop(1);
  await arrived();
  await staged();
  v = await look();
  c = await comic();
  l = await layout();
  const pin = await page.evaluate(() => window.__yourPlace.pin());
  expect((await playing()).shows === 'model' && v.shows === 'model' && v.canvas && v.credits && !c.plain && l.off !== null && l.off < 260 && pin.visible === false, `stop 2, taken off the stage, shows the model with its credits: Socrates and Laches stand on the Agora, in the pin’s place (${JSON.stringify({ ...v, off: l.off })})`);
  await toStop(2);
  await staged();
  v = await look();
  expect(v.shows === 'stage' && !v.canvas && !v.credits && (await comic()).plain && (await comic()).left?.figure === 'plato', 'stop 3 is on the stage again: the model is put away');
  await page.keyboard.press('PageUp');
  await page.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  await arrived();
  await staged();
  v = await look();
  expect(v.shows === 'model' && v.canvas && !(await comic()).plain && (await playing()).said === 8, 'Back to stop 2: the model again, the scene played');

  // ---------------- the lesson's link carries it
  const link = await page.evaluate(() => location.href.replace(/&s=\d+$/, '&s=3'));
  const p2 = await ctx.newPage();
  watchConsole(p2, 'stage link');
  const asked2 = [];
  p2.on('request', (r) => MAP_SERVERS.test(r.url()) && asked2.push(r.url()));
  const h2 = helpers(p2);
  await p2.goto(link);
  await p2.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 2, null, { timeout: 60000 });
  await h2.staged();
  v = await h2.look();
  expect(v.shows === 'stage' && v.loading === 'idle' && asked2.length === 0 && (await h2.comic()).left?.figure === 'plato', `the lesson’s link carries it: opened at stop 3, Plato stands on the stage and nothing is loaded (${link.length} characters)`);
  await p2.keyboard.press('PageUp');
  await p2.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 1, null, { timeout: 10000 });
  await h2.arrived();
  await h2.staged();
  v = await h2.look();
  expect(v.shows === 'model' && v.canvas && asked2.length > 0 && !(await h2.comic()).plain, 'Back from there to stop 2, which shows the model: its place is loaded then');
  await p2.close();
  await ctx.close();

  // ---------------- a phone: one bubble at a time, above the figures; a tap goes on
  const phone = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await routeAll(phone);
  const mp = await phone.newPage();
  watchConsole(mp, 'stage phone');
  const hm = helpers(mp);
  await mp.goto(`${base}#ex=philosophers`);
  await mp.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  await hm.staged();
  for (let i = 0; i < 12 && (await hm.playing()).index < 1; i++) await mp.tap('#lesson-next');
  await hm.staged();
  for (let i = 0; i < 3; i++) await mp.tap('#lesson-next');
  await mp.waitForTimeout(700);
  c = await hm.comic();
  l = await hm.layout();
  const shownBubbles = await mp.evaluate(() => [...document.querySelectorAll('#comic .comic-bubble')].filter((b) => getComputedStyle(b).display !== 'none' && !b.hidden).length);
  expect(c.plain && (await hm.playing()).said === 3 && c.current === 'left' && shownBubbles === 1 && c.left.bubble.y + c.left.bubble.h <= c.left.box.y + 2, `on a phone only the line being read shows, above the figures (${JSON.stringify(c.left.bubble)})`);
  expect(l.inScreen && l.clear && l.bar.bottom <= c.left.bubble.y, `all of it fits the narrow screen, under the stop’s card (${JSON.stringify(l)})`);
  const spot = await hm.freePoint();
  await mp.touchscreen.tap(spot?.x ?? 195, spot?.y ?? 700);
  await mp.waitForTimeout(300);
  expect(!!spot && (await hm.playing()).said === 4 && (await hm.comic()).right.kind === 'think', `a tap on the stage goes on (${JSON.stringify(spot)})`);
  await shot(mp, '94-stage-phone');
  // the narrator's box is wider than a bubble: on a phone it still ends inside the screen
  await mp.evaluate(() => (location.hash = location.hash.replace(/&s=\d+$/, '&s=4')));
  await mp.waitForFunction(() => window.__yourPlace.lesson().playing?.index === 3, null, { timeout: 10000 });
  await hm.staged();
  await mp.tap('#lesson-next');
  await mp.waitForTimeout(800);
  c = await hm.comic();
  l = await hm.layout();
  expect(c.current === 'caption' && /Diogenes lives in a big clay jar/.test(c.caption) && !!c.captionBox && c.captionBox.x >= 0 && c.captionBox.x + c.captionBox.w <= 390 && l.inScreen, `the narrator’s box fits a phone’s screen from edge to edge (${JSON.stringify(c.captionBox)})`);
  await phone.close();

  // ---------------- less motion: nothing hops
  const calm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  await routeAll(calm);
  const cp = await calm.newPage();
  watchConsole(cp, 'stage calm');
  const hc = helpers(cp);
  await cp.goto(`${base}#ex=philosophers`);
  await cp.waitForFunction(() => window.__yourPlace.lesson()?.playing?.index === 0, null, { timeout: 60000 });
  await hc.toStop(1);
  await hc.staged();
  await hc.next();
  const still = await cp.evaluate(() => ({
    fig: getComputedStyle(document.querySelector('#comic .comic-fig')).animationName,
    body: getComputedStyle(document.querySelector('#comic .fig-body')).animationName,
    bubble: getComputedStyle(document.querySelector('#comic .comic-bubble-left')).animationName,
    text: window.__yourPlace.comic().left.text,
  }));
  expect(still.fig === 'none' && still.body === 'none' && still.bubble === 'none' && /what is courage/.test(still.text), `with less motion asked for, nothing hops on the stage; the lines still come (${JSON.stringify(still)})`);
  await calm.close();
}
