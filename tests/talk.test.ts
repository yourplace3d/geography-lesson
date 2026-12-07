import { describe, expect, it } from 'vitest';
import { artMarkup } from '../src/comic/art';
import { figureMarkup } from '../src/comic/figures';
import { ARTS, castOf, cleanTalk, figureFor, FIGURES, parseTalk, plainName, stageAt, TALK_LINE_MAX, TALK_LINES, TALK_MAX } from '../src/comic/talk';
import { cleanLesson, lessonFile, onStage, packLesson, parseLessonFile, unpackLesson, type Lesson } from '../src/lesson';

const script = ['Auf dem Markt von Athen.', 'Sokrates: Sag mir: Was ist Mut?', 'Laches: (Hm …)', '', 'Platon: [[cave-shadows]] Stellt euch eine Höhle vor.', '  Sokrates:   Und dann?  '].join('\n');

describe('a scene’s script', () => {
  it('reads one bubble per line: who speaks, a thought in brackets, the narrator without a name, a picture panel', () => {
    const lines = parseTalk(script);
    expect(lines).toEqual([
      { name: null, figure: null, kind: 'caption', text: 'Auf dem Markt von Athen.', art: null },
      // only the first colon ends the name: the line itself may have more
      { name: 'Sokrates', figure: 'socrates', kind: 'say', text: 'Sag mir: Was ist Mut?', art: null },
      { name: 'Laches', figure: 'soldier', kind: 'think', text: 'Hm …', art: null },
      { name: 'Platon', figure: 'plato', kind: 'say', text: 'Stellt euch eine Höhle vor.', art: 'cave-shadows' },
      { name: 'Sokrates', figure: 'socrates', kind: 'say', text: 'Und dann?', art: null },
    ]);
    expect(castOf(lines)).toEqual(['socrates', 'soldier', 'plato']);
    expect(parseTalk('')).toEqual([]);
    expect(parseTalk(null)).toEqual([]);
  });

  it('takes a panel alone, leaves out a panel it doesn’t know, and reads a time of day or a web address as the narrator’s', () => {
    expect(parseTalk('Platon: [[cave-sun]]')).toEqual([{ name: 'Platon', figure: 'plato', kind: 'say', text: '', art: 'cave-sun' }]);
    expect(parseTalk('Platon: [[hologram]] Seht her!')).toEqual([{ name: 'Platon', figure: 'plato', kind: 'say', text: 'Seht her!', art: null }]);
    expect(parseTalk('Platon: [[hologram]]')).toEqual([]);
    // no letter before the colon, or no space after it: not a speaker
    expect(parseTalk('8:15 Uhr auf dem Markt').map((l) => l.kind)).toEqual(['caption']);
    expect(parseTalk('Mehr unter https://example.org').map((l) => l.kind)).toEqual(['caption']);
    // the narrator can think aloud too: brackets without a name stay as written
    expect(parseTalk('(Später am Abend)')[0]).toMatchObject({ kind: 'caption', text: '(Später am Abend)' });
  });

  it('gives the cast their figures by name in German, English, Spanish and Portuguese, and anyone else a plain one', () => {
    expect(['Sokrates', 'Socrates', 'Sócrates', 'SOKRATES '].map(figureFor)).toEqual(['socrates', 'socrates', 'socrates', 'socrates']);
    expect(['Platon', 'Plato', 'Platón', 'Platão'].map(figureFor)).toEqual(['plato', 'plato', 'plato', 'plato']);
    expect(['Aristoteles', 'Aristotle', 'Aristóteles'].map(figureFor)).toEqual(['aristotle', 'aristotle', 'aristotle']);
    expect(['Diogenes', 'Diógenes'].map(figureFor)).toEqual(['diogenes', 'diogenes']);
    expect(['Epikur', 'Epicurus', 'Epicuro'].map(figureFor)).toEqual(['epicurus', 'epicurus', 'epicurus']);
    expect(['Eule', 'Owl', 'Búho', 'Coruja'].map(figureFor)).toEqual(['owl', 'owl', 'owl', 'owl']);
    expect(['Laches', 'Laques', 'Feldherr', 'Soldier'].map(figureFor)).toEqual(['soldier', 'soldier', 'soldier', 'soldier']);
    expect(['Mädchen', 'Schülerin', 'Junge', 'Niño', 'Lehrerin', 'Lehrer'].map(figureFor)).toEqual(['girl', 'girl', 'boy', 'boy', 'woman', 'man']);
    expect(plainName(' Sókrates-der ’Weise’ ')).toBe('sokratesderweise');
    // a name the cast doesn't know: a plain figure, the same one every time, and the name stays as written
    const anyone = figureFor('Frau Öztürk');
    expect(['woman', 'man']).toContain(anyone);
    expect(figureFor('Frau Öztürk')).toBe(anyone);
    expect(parseTalk('Frau Öztürk: Guten Morgen!')[0]).toMatchObject({ name: 'Frau Öztürk', figure: anyone, kind: 'say' });
    expect(new Set(['Ada', 'Bo', 'Cem', 'Dana', 'Emil', 'Fee'].map(figureFor)).size).toBe(2);
  });

  it('is kept trimmed and within its limits: twelve lines, none longer than a bubble holds', () => {
    expect(cleanTalk(`  \n${script}\n\n`)).toBe(['Auf dem Markt von Athen.', 'Sokrates: Sag mir: Was ist Mut?', 'Laches: (Hm …)', 'Platon: [[cave-shadows]] Stellt euch eine Höhle vor.', 'Sokrates:   Und dann?'].join('\n'));
    expect(cleanTalk('a\u0000b\tc')).toBe('a b c');
    expect(cleanTalk(42)).toBe('');
    expect(cleanTalk(' \n \n')).toBe('');
    const long = Array.from({ length: 20 }, (_, i) => `Eule: ${String(i).repeat(300)}`).join('\n');
    const kept = cleanTalk(long);
    expect(kept.length).toBeLessThanOrEqual(TALK_MAX);
    expect(kept.split('\n').every((l) => l.length <= TALK_LINE_MAX)).toBe(true);
    expect(cleanTalk(Array.from({ length: 20 }, (_, i) => `Eule: ${i}`).join('\n')).split('\n')).toHaveLength(TALK_LINES);
    expect(parseTalk(Array.from({ length: 20 }, (_, i) => `Eule: ${i}`).join('\n'))).toHaveLength(TALK_LINES);
    // cleaning again changes nothing
    expect(cleanTalk(kept)).toBe(kept);
  });
});

describe('the stage of a scene', () => {
  const lines = parseTalk(['Es ist Morgen.', 'Sokrates: Was ist Mut?', 'Laches: Standhalten!', 'Sokrates: Immer?', 'Eule: Schuhu!', 'Laches: (Hm.)', 'Es wird Abend.'].join('\n'));

  it('has the first two speakers standing there before anyone speaks', () => {
    const s = stageAt(lines, 0);
    expect([s.left?.name, s.right?.name]).toEqual(['Sokrates', 'Laches']);
    expect([s.left?.line, s.right?.line, s.caption, s.current]).toEqual([null, null, null, null]);
  });

  it('brings one line per step: each voice shows its latest, the narrator’s box its own', () => {
    expect(stageAt(lines, 1)).toMatchObject({ caption: { text: 'Es ist Morgen.' }, current: 'caption', left: { line: null }, right: { line: null } });
    // the narrator's box stays for the line after it, then makes room
    expect(stageAt(lines, 2)).toMatchObject({ caption: { text: 'Es ist Morgen.' }, current: 'left', left: { line: { text: 'Was ist Mut?' } }, right: { line: null } });
    expect(stageAt(lines, 3)).toMatchObject({ caption: null, current: 'right', left: { line: { text: 'Was ist Mut?' } }, right: { line: { text: 'Standhalten!' } } });
    expect(stageAt(lines, 4)).toMatchObject({ current: 'left', left: { line: { text: 'Immer?' } }, right: { line: { text: 'Standhalten!' } } });
  });

  it('lets a third speaker take the place of whoever spoke longest ago, and that one comes back the same way', () => {
    // Socrates spoke last, so the owl takes Laches' place
    const five = stageAt(lines, 5);
    expect([five.left?.name, five.right?.name, five.current]).toEqual(['Sokrates', 'Eule', 'right']);
    expect(five.right).toMatchObject({ figure: 'owl', line: { text: 'Schuhu!' } });
    // then Laches comes back, where Socrates stood
    const six = stageAt(lines, 6);
    expect([six.left?.name, six.right?.name, six.current]).toEqual(['Laches', 'Eule', 'left']);
    expect(six.left?.line).toMatchObject({ kind: 'think', text: 'Hm.' });
    expect(stageAt(lines, 7)).toMatchObject({ caption: { text: 'Es wird Abend.' }, current: 'caption' });
    // more steps than lines, or fewer than none: the scene's ends
    expect(stageAt(lines, 99)).toEqual(stageAt(lines, 7));
    expect(stageAt(lines, -3)).toEqual(stageAt(lines, 0));
  });

  it('puts a lone speaker on the left, and takes a name written with or without accents as the same voice', () => {
    const solo = parseTalk('Eule: Eins.\nEule: Zwei.');
    expect(stageAt(solo, 2)).toMatchObject({ left: { name: 'Eule', line: { text: 'Zwei.' } }, right: null, current: 'left' });
    const same = parseTalk('Sócrates: Uno.\nLaques: Dos.\nSocrates: Tres.');
    const s = stageAt(same, 3);
    expect([s.left?.name, s.right?.name, s.left?.line?.text]).toEqual(['Sócrates', 'Laques', 'Tres.']);
    // a scene of the narrator alone has no one standing there
    expect(stageAt(parseTalk('Es war einmal.'), 1)).toMatchObject({ left: null, right: null, caption: { text: 'Es war einmal.' } });
  });
});

describe('the drawings', () => {
  it('has a figure for every member of the cast, with the parts that move', () => {
    for (const id of FIGURES) {
      const svg = figureMarkup(id);
      expect(svg.length, id).toBeGreaterThan(400);
      expect(svg, id).toContain('fig-body');
      expect(svg, id).toContain('fig-eyes');
      // nothing that could carry a script or load a file
      expect(svg, id).not.toMatch(/<script|href=|url\(http|on\w+=/i);
    }
    // people raise an arm and open the mouth when they speak; the owl flaps on its way
    for (const id of FIGURES.filter((f) => f !== 'owl')) expect(figureMarkup(id), id).toMatch(/fig-arm-talk[\s\S]*fig-mouth-talk|fig-mouth-talk[\s\S]*fig-arm-talk/);
    expect(figureMarkup('owl')).toContain('owl-wing-l');
    expect(new Set(FIGURES.map(figureMarkup)).size).toBe(FIGURES.length);
  });

  it('has a panel for every picture a script can name, each with something that moves', () => {
    for (const id of ARTS) {
      const svg = artMarkup(id);
      expect(svg.length, id).toBeGreaterThan(400);
      expect(svg, id).toMatch(/class="art-(parade|glow|fire|carry|mark|rays|bird|plank|star)"/);
      expect(svg, id).not.toMatch(/<script|href=|url\(http|on\w+=/i);
    }
    // two panels of the same picture on one page don't share their clip paths and gradients
    const ids = (svg: string) => [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    const first = ids(artMarkup('cave-shadows'));
    expect(first.length).toBeGreaterThan(0);
    expect(ids(artMarkup('cave-shadows')).some((id) => first.includes(id))).toBe(false);
  });
});

describe('a lesson with a scene', () => {
  const v = 'lat=37.98200&lon=23.72600&km=4&ex=1.5&pin=37.97500,23.72250';
  const talk = 'Sokrates: Was ist Mut?\nLaches: (Hm …)\nPlaton: [[cave-shadows]] Eine Höhle.';
  const played: Lesson = {
    title: 'Philosophen',
    subject: 'eth',
    lang: 'de',
    stops: [
      { title: 'Markt', task: 'Erkläre.', view: v, op: 'erklären', talk },
      { title: 'Ohne Szene', task: 'Beschreibe.', view: v },
    ],
  };

  it('keeps the scene through the link and the file, line breaks and all', async () => {
    expect(await unpackLesson(await packLesson(played))).toEqual(played);
    expect(parseLessonFile(lessonFile(played))).toEqual(played);
    expect(lessonFile(played)).toContain('"talk": "Sokrates: Was ist Mut?\\nLaches: (Hm …)');
  });

  it('carries it as the last part of a stop in the link, so links made before still open', () => {
    const l = cleanLesson({ s: [['a', 'b', v, '', '', '', '', '', '', '', ` \n${talk}\n\n`], ['c', 'd', v], ['e', 'f', v, '', '', '', '', '', '', '', '   ']] });
    expect(l?.stops[0]).toEqual({ title: 'a', task: 'b', view: v, talk });
    expect(l?.stops[1]).toEqual({ title: 'c', task: 'd', view: v });
    expect(l?.stops[2]).toEqual({ title: 'e', task: 'f', view: v });
  });
});

describe('a stop on an empty stage', () => {
  const v = 'lat=37.98200&lon=23.72600&km=4&ex=1.5&pin=37.97500,23.72250';
  const talk = 'Sokrates: Was ist Mut?\nLaches: (Hm …)';
  const staged: Lesson = {
    title: 'Philosophen',
    subject: 'eth',
    lang: 'de',
    stops: [
      { title: 'Auf der Bühne', task: 'Erkläre.', view: v, talk, shows: 'stage' },
      { title: 'Auf dem Modell', task: 'Beschreibe.', view: v, talk },
      { title: 'Bühne, mit Aufgabe für die Nadel', task: 'Zeige.', view: v, check: 'h', focus: '37.97500,23.72250,250', shows: 'stage' },
    ],
  };

  it('is kept through the link and the file, with its view: the place the builder opens', async () => {
    expect(await unpackLesson(await packLesson(staged))).toEqual(staged);
    expect(parseLessonFile(lessonFile(staged))).toEqual(staged);
    expect(lessonFile(staged)).toContain('"shows": "stage"');
    expect(staged.stops.map(onStage)).toEqual([true, false, true]);
    expect([onStage(null), onStage(undefined)]).toEqual([false, false]);
  });

  it('is the twelfth part of a stop in the link, so links made before still open (on the model); anything else there is no stage', () => {
    const l = cleanLesson({
      s: [
        ['a', 'b', v, '', '', '', '', '', '', '', talk, 'stage'],
        ['c', 'd', v, '', '', '', '', '', '', '', talk],
        ['e', 'f', v, '', '', '', '', '', '', '', '', 'model'],
        ['g', 'h', v, '', '', '', '', '', '', '', '', true],
      ],
    });
    expect(l?.stops).toEqual([
      { title: 'a', task: 'b', view: v, talk, shows: 'stage' },
      { title: 'c', task: 'd', view: v, talk },
      { title: 'e', task: 'f', view: v },
      { title: 'g', task: 'h', view: v },
    ]);
    // a stop on a stage needs its view all the same
    expect(cleanLesson({ s: [['a', 'b', '', '', '', '', '', '', '', '', talk, 'stage']] })).toBeNull();
  });

  it('keeps a check and a spotlight it has no model for, until the stop shows the model again', () => {
    expect(cleanLesson(staged)?.stops[2]).toEqual(staged.stops[2]);
  });
});
