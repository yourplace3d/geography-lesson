/**
 * Counting, per day and nothing else: visits (new or returning browser), lessons made and opened,
 * ready-made lessons used. Each count is one word (and a fixed detail) sent to a database function
 * that adds 1 to that day's number; no address, place, lesson text or anything about the visitor.
 *
 * To tell a new visit from a returning one, the browser keeps one note in its own storage: the day of
 * its last visit. Nothing is counted on this computer's own addresses (development, tests) or when a
 * browser is driven by a program.
 */

const ENDPOINT = 'https://lecaoamodyjubwuvhpcq.supabase.co/rest/v1/rpc/count_teach';
/** the project's publishable key: it only lets a browser call the counting function */
const KEY = 'sb_publishable__R5VVIzkFXK-ozBm18IYjg_UTw7guWe';
const SEEN = 'tl:seen';

export type CountKind = 'new' | 'back' | 'made' | 'opened' | 'ready';
export type Where = 'landing' | 'app' | 'lesson';

/** Whether this page counts: not on a local address, not under automation. */
export function counting(loc: { hostname: string } = location, nav: { webdriver?: boolean } = navigator): boolean {
  if (nav.webdriver) return false;
  return !/^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|::1|0\.0\.0\.0)$/.test(loc.hostname) && !loc.hostname.endsWith('.local');
}

export function count(kind: CountKind, detail = ''): void {
  if (!counting()) return;
  try {
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { apikey: KEY, 'content-type': 'application/json' },
      body: JSON.stringify({ kind, detail }),
      keepalive: true,
      credentials: 'omit',
    }).catch(() => undefined);
  } catch {
    // counting never gets in the way
  }
}

/** 'new' for a browser never seen, 'back' for the first visit of a day, null for another visit that day. */
export function visitKind(last: string | null, today: string): 'new' | 'back' | null {
  if (!last) return 'new';
  return last === today ? null : 'back';
}

/** Count this visit once a day. */
export function countVisit(where: Where): void {
  if (!counting()) return;
  const today = new Date().toISOString().slice(0, 10);
  let last: string | null = null;
  try {
    last = localStorage.getItem(SEEN);
    localStorage.setItem(SEEN, today);
  } catch {
    // no storage (private mode): every visit counts as new
  }
  const kind = visitKind(last, today);
  if (kind) count(kind, where);
}
