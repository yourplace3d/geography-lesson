/**
 * A lesson: a title and a list of stops in order. A stop is a saved view of the model (the same
 * text a share link carries: place, size, layer, camera, pin, satellite picture) with a title and a
 * task for the class.
 *
 * A lesson travels in a link, in the part after the "#", which browsers never send to a server:
 * `#ls=<code>&s=<stop>`. The code is the lesson as compact JSON, deflated where the browser can,
 * in base64url. The same JSON, readable, is the lesson file.
 */

import { decodeState } from './state';

export interface Stop {
  title: string;
  task: string;
  /** the view, as encodeState writes it */
  view: string;
}

export interface Lesson {
  title: string;
  stops: Stop[];
}

export const MAX_STOPS = 24;
export const TITLE_MAX = 80;
export const TASK_MAX = 500;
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
  const [title, task, view] = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [(raw as Stop).title, (raw as Stop).task, (raw as Stop).view] : [];
  if (typeof view !== 'string' || view.length > VIEW_MAX || !decodeState(view).center) return null;
  return { title: text(title, TITLE_MAX), task: text(task, TASK_MAX), view };
}

/** A lesson from anything read from a link or a file: only what is valid, or null if no stop is. */
export function cleanLesson(raw: unknown): Lesson | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as { t?: unknown; s?: unknown; title?: unknown; stops?: unknown };
  const list = Array.isArray(o.s) ? o.s : Array.isArray(o.stops) ? o.stops : null;
  if (!list) return null;
  const stops = list.slice(0, MAX_STOPS).map(cleanStop).filter((s): s is Stop => !!s);
  return stops.length ? { title: text(o.t ?? o.title, TITLE_MAX), stops } : null;
}

/** The lesson file: readable JSON, with a marker so another app's JSON isn't taken for one. */
export function lessonFile(lesson: Lesson): string {
  return JSON.stringify({ format: 'geography-lesson', version: 1, title: lesson.title, stops: lesson.stops }, null, 2);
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
  const bytes = new TextEncoder().encode(JSON.stringify({ t: lesson.title, s: lesson.stops.map((s) => [s.title, s.task, s.view]) }));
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
