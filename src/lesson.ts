/**
 * A lesson: a title and a list of stops in order. A stop is a saved view of the model (the same
 * text a share link carries: place, size, layer, camera, pin, satellite picture) with a title and a
 * task for the class. A stop can show an empty stage instead of the model, for a scene that needs
 * no place: the lesson's frame stays the same (stops, presses, tasks, board picture).
 *
 * A lesson travels in a link, in the part after the "#", which browsers never send to a server:
 * `#ls=<code>&s=<stop>`. The code is the lesson as compact JSON, deflated where the browser can,
 * in base64url. The same JSON, readable, is the lesson file.
 */

import type { Lang } from './i18n';
import { levelOf, operatorById, SUBJECTS, type Span, type Subject } from './operators';
import { decodeState } from './state';
import { cleanTalk } from './comic/talk';

export interface Stop {
  title: string;
  task: string;
  /** the view, as encodeState writes it */
  view: string;
  /** a task the app checks with the pin (see Check); none if absent */
  check?: string;
  /** the task's operator (see operators.ts); with the lesson's subject it gives the level of demand */
  op?: string;
  /** this stop's part of the board picture: the board grows by one part per stop */
  board?: string;
  /** what a good answer contains, for the teacher; shown on the projector only when asked */
  expect?: string;
  /** a big number or year that opens the stop, large, before its task ("1250", "312 m") */
  figure?: string;
  /** one sentence that opens the stop with the figure; the task follows on the next press */
  headline?: string;
  /** the stop's spotlight: the model fades outside this circle (see Focus) */
  focus?: string;
  /** the stop's scene: figures speak in bubbles, one line per press (a script, see comic/talk.ts) */
  talk?: string;
  /**
   * What the stop shows in the model's place (none: the model, as its view says). `stage`: an empty
   * stage for its scene; the model is put away, and nothing of the place is loaded for the stop.
   * The stop keeps its view: it is the place the builder opens, and what shows if this is taken off.
   */
  shows?: 'stage';
}

/** The stop shows an empty stage instead of the model: its pin, check and spotlight have nothing to stand on. */
export const onStage = (s: Stop | null | undefined): boolean => s?.shows === 'stage';

/** The stop opens with a big number or year and a sentence: its task waits for the next press. */
export const hasOpening = (s: Stop): boolean => !!(s.figure || s.headline);

/**
 * A checked task: the class puts the pin on the answer and the app says whether it's right.
 * Written as a short string, the same in the link and the file:
 * `h` the highest point of the square, `l` the lowest, `p:<lat>,<lon>,<metres>` a spot the teacher chose.
 */
export type Check = { kind: 'high' } | { kind: 'low' } | { kind: 'spot'; lat: number; lon: number; radius: number };

export const SPOT_RADII = [50, 100, 250] as const;

export function parseCheck(raw: unknown): Check | null {
  if (raw === 'h') return { kind: 'high' };
  if (raw === 'l') return { kind: 'low' };
  const m = typeof raw === 'string' ? /^p:(-?\d{1,2}(?:\.\d{1,6})?),(-?\d{1,3}(?:\.\d{1,6})?),(\d{1,4})$/.exec(raw) : null;
  if (!m) return null;
  const [lat, lon, radius] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || radius < 10 || radius > 2000) return null;
  return { kind: 'spot', lat, lon, radius };
}

export function formatCheck(c: Check): string {
  if (c.kind === 'high') return 'h';
  if (c.kind === 'low') return 'l';
  return `p:${c.lat.toFixed(5)},${c.lon.toFixed(5)},${Math.round(c.radius)}`;
}

/** What the app knows about the pin when the class checks an answer. */
export interface PinAnswer {
  /** ground height under the pin, and the lowest and highest in the square (m) */
  elevation: number;
  min: number;
  max: number;
  /** metres from the pin to the teacher's spot (spot checks only) */
  distance?: number;
}

export type Verdict = { ok: true } | { ok: false; reason: 'higher' | 'lower' | 'far'; distance?: number };

/** How far from the highest (or lowest) point still counts: a tenth of the height range, at least 3 m. */
export const heightTolerance = (min: number, max: number): number => Math.max(3, 0.1 * (max - min));

export function judge(check: Check, a: PinAnswer): Verdict {
  if (check.kind === 'high') return a.elevation >= a.max - heightTolerance(a.min, a.max) ? { ok: true } : { ok: false, reason: 'higher' };
  if (check.kind === 'low') return a.elevation <= a.min + heightTolerance(a.min, a.max) ? { ok: true } : { ok: false, reason: 'lower' };
  const d = a.distance ?? Infinity;
  return d <= check.radius ? { ok: true } : { ok: false, reason: 'far', distance: d };
}

/**
 * A stop's spotlight: the model fades outside a circle on the ground, so the class looks at the part
 * the stop is about. Written `<lat>,<lon>,<metres>`, the same in the link and the file.
 */
export interface Focus {
  lat: number;
  lon: number;
  radius: number;
}

export const FOCUS_RADII = [100, 250, 500, 1000] as const;

export function parseFocus(raw: unknown): Focus | null {
  const m = typeof raw === 'string' ? /^(-?\d{1,2}(?:\.\d{1,6})?),(-?\d{1,3}(?:\.\d{1,6})?),(\d{1,4})$/.exec(raw) : null;
  if (!m) return null;
  const [lat, lon, radius] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || radius < 20 || radius > 4000) return null;
  return { lat, lon, radius };
}

export const formatFocus = (f: Focus): string => `${f.lat.toFixed(5)},${f.lon.toFixed(5)},${Math.round(f.radius)}`;

/** A view without its pin: a checked stop starts with the pin back at the centre, so it gives nothing away. */
export function withoutPin(view: string): string {
  const p = new URLSearchParams(view);
  p.delete('pin');
  return p.toString().replace(/%2C/g, ',');
}

export interface Lesson {
  title: string;
  stops: Stop[];
  /** the subject, which sets the operators' levels; geography if not given (lessons made before subjects) */
  subject?: Subject;
  /** the language the lesson is written in, so operators show in it; the viewer's if not given */
  lang?: Lang;
}

const LANGS: readonly Lang[] = ['en', 'es', 'pt', 'de'];

export const lessonSubject = (lesson: Lesson): Subject => lesson.subject ?? 'geo';

export const MAX_STOPS = 24;
export const TITLE_MAX = 80;
export const TASK_MAX = 500;
export const BOARD_MAX = 240;
export const EXPECT_MAX = 500;
/** a number or a year, with its unit: "1250", "312 m", "-40 %" */
export const FIGURE_MAX = 16;
export const HEADLINE_MAX = 160;
/** Links longer than this are refused by some messengers and school platforms; a lesson file has no such limit. */
export const LINK_COMFORT = 8000;
const VIEW_MAX = 13000;

const text = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
        .trim()
        .slice(0, max)
    : '';

/** A stop from anything read from a link or a file, or null if its view isn't one. */
function cleanStop(raw: unknown): Stop | null {
  const o = raw as Stop;
  const [title, task, view, check, op, board, expect, figure, headline, focus, talk, shows] = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object'
      ? [o.title, o.task, o.view, o.check, o.op, o.board, o.expect, o.figure, o.headline, o.focus, o.talk, o.shows]
      : [];
  if (typeof view !== 'string' || view.length > VIEW_MAX || !decodeState(view).center) return null;
  const stop: Stop = { title: text(title, TITLE_MAX), task: text(task, TASK_MAX), view };
  const c = parseCheck(check);
  if (c) stop.check = formatCheck(c);
  // an operator the app knows is kept even if the subject's list doesn't have it: the subject can change back
  if (typeof op === 'string' && operatorById(op)) stop.op = op;
  const b = text(board, BOARD_MAX);
  if (b) stop.board = b;
  const e = text(expect, EXPECT_MAX);
  if (e) stop.expect = e;
  // one line each: a figure and a headline don't break
  const f = text(figure, FIGURE_MAX).replace(/\s+/g, ' ');
  if (f) stop.figure = f;
  const h = text(headline, HEADLINE_MAX).replace(/\s+/g, ' ');
  if (h) stop.headline = h;
  const spot = parseFocus(focus);
  if (spot) stop.focus = formatFocus(spot);
  const script = cleanTalk(talk);
  if (script) stop.talk = script;
  if (shows === 'stage') stop.shows = 'stage';
  return stop;
}

/** A stop as a link carries it: an array by position, without the empty parts at the end. */
function packStop(s: Stop): string[] {
  const a = [s.title, s.task, s.view, s.check ?? '', s.op ?? '', s.board ?? '', s.expect ?? '', s.figure ?? '', s.headline ?? '', s.focus ?? '', s.talk ?? '', s.shows ?? ''];
  while (a.length > 3 && !a[a.length - 1]) a.pop();
  return a;
}

/** A lesson from anything read from a link or a file: only what is valid, or null if no stop is. */
export function cleanLesson(raw: unknown): Lesson | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as { t?: unknown; s?: unknown; title?: unknown; stops?: unknown; sj?: unknown; subject?: unknown; l?: unknown; lang?: unknown };
  const list = Array.isArray(o.s) ? o.s : Array.isArray(o.stops) ? o.stops : null;
  if (!list) return null;
  const stops = list.slice(0, MAX_STOPS).map(cleanStop).filter((s): s is Stop => !!s);
  if (!stops.length) return null;
  const lesson: Lesson = { title: text(o.t ?? o.title, TITLE_MAX), stops };
  const subject = o.sj ?? o.subject;
  if (SUBJECTS.includes(subject as Subject)) lesson.subject = subject as Subject;
  const lang = o.l ?? o.lang;
  if (LANGS.includes(lang as Lang)) lesson.lang = lang as Lang;
  return lesson;
}

/** The lesson file: readable JSON, with a marker so another app's JSON isn't taken for one. */
export function lessonFile(lesson: Lesson): string {
  const { title, subject, lang, stops } = lesson;
  return JSON.stringify({ format: 'geography-lesson', version: 2, title, subject, lang, stops }, null, 2);
}

export function parseLessonFile(json: string): Lesson | null {
  try {
    const o = JSON.parse(json);
    return o && o.format === 'geography-lesson' ? cleanLesson(o) : null;
  } catch {
    return null;
  }
}

const b64 = (bytes: Uint8Array): string => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const unb64 = (code: string): Uint8Array => {
  const s = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
};

type Duplex = { readable: ReadableStream<Uint8Array>; writable: WritableStream<Uint8Array> };
type Streams = { CompressionStream?: new (f: string) => Duplex; DecompressionStream?: new (f: string) => Duplex };
const streams = globalThis as unknown as Streams;

async function pipe(bytes: Uint8Array, stream: Duplex): Promise<Uint8Array> {
  const writer = stream.writable.getWriter();
  void writer.write(bytes).then(() => writer.close()).catch(() => undefined);
  return new Uint8Array(await new Response(stream.readable).arrayBuffer());
}


/** The lesson as a link code: "z…" deflated, or "j…" plain where the browser can't deflate. */
export async function packLesson(lesson: Lesson): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify({ v: 2, t: lesson.title, sj: lesson.subject, l: lesson.lang, s: lesson.stops.map(packStop) }));
  const C = streams.CompressionStream;
  if (C) {
    try {
      return `z${b64(await pipe(bytes, new C('deflate-raw')))}`;
    } catch {
      // fall through to the plain form
    }
  }
  return `j${b64(bytes)}`;
}

/** The lesson a link code holds, or null if it isn't one (or this browser can't read it). */
export async function unpackLesson(code: string): Promise<Lesson | null> {
  if (!/^[zj][A-Za-z0-9_-]+$/.test(code)) return null;
  try {
    let bytes = unb64(code.slice(1));
    if (code[0] === 'z') {
      const D = streams.DecompressionStream;
      if (!D) return null;
      bytes = await pipe(bytes, new D('deflate-raw'));
    }
    return cleanLesson(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/** The part of a lesson link after the "#": the lesson and the stop shown (counted from 1). */
export function lessonHash(code: string, index: number): string {
  return `ls=${code}&s=${index + 1}`;
}

/** The lesson code and stop a link names, or null if the link isn't a lesson's. */
export function readLessonHash(hash: string): { code: string; index: number } | null {
  const p = new URLSearchParams(hash.replace(/^[#?]/, ''));
  const code = p.get('ls');
  if (!code) return null;
  const s = Number(p.get('s'));
  return { code, index: Number.isInteger(s) && s >= 1 ? s - 1 : 0 };
}

/** A lesson with one stop moved by one place up (-1) or down (1). */
export function moveStop(lesson: Lesson, index: number, by: -1 | 1): Lesson {
  const to = index + by;
  if (index < 0 || index >= lesson.stops.length || to < 0 || to >= lesson.stops.length) return lesson;
  const stops = [...lesson.stops];
  [stops[index], stops[to]] = [stops[to], stops[index]];
  return { ...lesson, stops };
}

/** The level of demand of each stop whose operator the subject's list has, in order (other stops are left out). */
export function levelPath(lesson: Lesson): Span[] {
  const subject = lessonSubject(lesson);
  return lesson.stops.flatMap((s) => {
    const op = operatorById(s.op);
    const level = op ? levelOf(op, subject) : null;
    return level ? [level] : [];
  });
}

/**
 * The board picture as it stands at a stop: the parts of the stops before it, and the stop's own part
 * once it was added (it secures the stop's result, so it doesn't come with the task), with their stop's index.
 */
export function boardAt(lesson: Lesson, index: number, added: boolean): { index: number; text: string }[] {
  return lesson.stops.slice(0, index + (added ? 1 : 0)).flatMap((s, i) => (s.board ? [{ index: i, text: s.board }] : []));
}

/** The lesson without its expected answers, to hand to pupils. */
export function withoutExpected(lesson: Lesson): Lesson {
  return { ...lesson, stops: lesson.stops.map(({ expect: _drop, ...stop }) => (void _drop, stop)) };
}
