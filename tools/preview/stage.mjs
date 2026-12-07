/**
 * A stage for previews of real places, for sessions that can't reach the app's map tiles: it serves
 * the built site (run `npm run build` first) and answers the app's requests, so that a place shows
 * with its real terrain, its real satellite pictures and, where a GeoJSON file of footprints is
 * given, buildings. Used by play.mjs and cameras.mjs.
 *
 * The buildings then are Overture Maps' (see overture-buildings.py), not the app's own (OpenStreetMap
 * through OpenFreeMap): close, not the same, and without roads, water and green. Say so with any
 * picture made this way. With a buildings file the stage also puts its real sources into the credit
 * line that shows in every picture, in place of the app's: "© OpenStreetMap contributors, Overture
 * Maps Foundation" (the line Overture asks for with its buildings, which are under the ODbL), and the
 * terrain as in the app.
 *
 * Terrain tiles are downloaded once into the cache folder (with curl). The satellite archive is
 * passed through with fetch: where Node needs a proxy to get out (cloud sessions), run with
 * NODE_USE_ENV_PROXY=1. The geocoder and the counter are not answered.
 *
 * A lesson whose stops all show an empty stage (no model) asks for none of this: its pictures are
 * the app's own, with nothing standing in, and it needs no cache folder and no buildings file.
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve } from 'node:path';

const require = createRequire(import.meta.url);

/** The value after `--name` on the command line, or the fallback. */
export function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
}

/** Metres east and north of a centre, as the app reckons them (src/geo/projection.ts). */
export function toLocal(centre, lat, lon) {
  const phi = (centre.lat * Math.PI) / 180;
  const mLat = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
  const mLon = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);
  return { e: (lon - centre.lon) * mLon, n: (lat - centre.lat) * mLat };
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'range', 'access-control-expose-headers': 'content-range' };

/** Vector tiles with a `building` layer cut from a GeoJSON file of footprints; empty tiles without one. */
function tileSource(file) {
  if (!file) return () => Buffer.alloc(0);
  const geojsonvt = require('geojson-vt');
  const vtpbf = require('vt-pbf');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const index = (geojsonvt.default ?? geojsonvt)(data, { maxZoom: 14, indexMaxZoom: 5, extent: 4096, buffer: 64, tolerance: 1 });
  console.log(`${data.features.length} footprints from ${file}`);
  return (z, x, y) => {
    const t = index.getTile(z, x, y);
    return t ? Buffer.from(vtpbf.fromGeojsonVt({ building: t }, { version: 2, extent: 4096 })) : Buffer.alloc(0);
  };
}

/**
 * Open the stage: a page in headless Chromium whose requests are answered as described above.
 * `dist` is the built site, `cache` a folder for terrain tiles (null: no terrain, for a lesson that
 * shows no model), `buildings` a GeoJSON file or null.
 * Returns the page, the site's address (the app is at `${site}app/`) and `close()`.
 */
export async function openStage({ dist = 'dist', buildings = null, cache, width = 1280, height = 800, scale = 1, lang = 'en' }) {
  const { chromium } = require('playwright');
  const root = resolve(dist);
  if (!existsSync(join(root, 'app', 'index.html'))) throw new Error(`${root} is not the built site: run "npm run build" first`);
  if (cache) mkdirSync(cache, { recursive: true });
  const tile = tileSource(buildings);

  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    let file = join(root, path);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) return res.writeHead(404).end('not found');
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const site = `http://127.0.0.1:${server.address().port}/`;

  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  await context.route(/tiles\.openfreemap\.org\/planet(\?.*)?$/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: JSON.stringify({ tiles: ['https://tiles.openfreemap.org/planet/preview/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 14 }) }),
  );
  await context.route(/tiles\.openfreemap\.org\/planet\/.+\.pbf/, (route) => {
    const m = /\/(\d+)\/(\d+)\/(\d+)\.pbf/.exec(route.request().url());
    route.fulfill({ status: 200, contentType: 'application/x-protobuf', headers: CORS, body: tile(+m[1], +m[2], +m[3]) });
  });
  // no name for the place (it shows as coordinates), no search, no counting
  await context.route(/photon\.komoot\.io\/reverse/, (route) => route.fulfill({ status: 200, contentType: 'application/json', headers: CORS, body: '{"type":"FeatureCollection","features":[]}' }));
  await context.route(/photon\.komoot\.io\/api|nominatim\.openstreetmap\.org|overpass|maps\.mail\.ru|supabase\.co/, (route) => route.fulfill({ status: 503, headers: CORS, body: 'not on the stage' }));
  await context.route(/elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png/, (route) => {
    if (!cache) return route.fulfill({ status: 502, body: 'no folder for terrain tiles (--cache)' });
    const m = /terrarium\/(\d+)\/(\d+)\/(\d+)\.png/.exec(route.request().url());
    const file = join(cache, `${m[1]}-${m[2]}-${m[3]}.png`);
    if (!existsSync(file)) {
      try {
        execFileSync('curl', ['-sS', '-f', '-m', '30', '-o', file, route.request().url()]);
      } catch {
        return route.fulfill({ status: 502, body: 'tile download failed' });
      }
    }
    route.fulfill({ status: 200, contentType: 'image/png', headers: CORS, body: readFileSync(file) });
  });
  await context.route(/sentinel-cogs\.s3\.us-west-2\.amazonaws\.com/, async (route) => {
    // a range request from another site is asked about first
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    const range = route.request().headers().range;
    try {
      const r = await fetch(route.request().url(), { headers: range ? { range } : {} });
      const headers = { ...CORS };
      const part = r.headers.get('content-range');
      if (part) headers['content-range'] = part;
      route.fulfill({ status: r.status, contentType: r.headers.get('content-type') ?? 'application/octet-stream', headers, body: Buffer.from(await r.arrayBuffer()) });
    } catch (err) {
      route.fulfill({ status: 502, body: String(err) });
    }
  });
  await context.addInitScript((l) => {
    try {
      localStorage.setItem('yp:lang', l);
      // the one-time tips are not part of the picture
      localStorage.setItem('yp:tip-pin', '1');
      localStorage.setItem('yp:hint-mouse', '1');
    } catch {
      // no storage: the tips show
    }
  }, lang);

  if (buildings) {
    // the credit line names what the stage really shows: Overture's buildings, not the app's map tiles
    await context.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const credits = document.querySelector('.attribution');
        if (!credits) return;
        // the page has put its words into the visitor's language by now
        const word = (key, fallback) => credits.querySelector(`[data-t="${key}"]`)?.textContent || fallback;
        credits.textContent = `© OpenStreetMap ${word('footerContributors', 'contributors')}, Overture Maps Foundation · ${word('footerTerrain', 'Terrain:')} Mapzen, AWS Terrain Tiles`;
      });
    });
  }

  const page = await context.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(`[console error] ${m.text()}`);
  });
  page.on('pageerror', (e) => console.log(`[page error] ${e.message}`));
  page.on('dialog', (d) => d.accept());
  return {
    page,
    site,
    close: async () => {
      await browser.close();
      server.close();
    },
  };
}

/** Wait until the model is ready and the camera has stopped. A stop on an empty stage has no model to wait for. */
export async function arrived(page, timeout = 180000) {
  await page.waitForFunction(() => document.getElementById('app')?.dataset.shows === 'stage' || (['ready', 'error'].includes(window.__yourPlace?.stage) && !window.__yourPlace.moving()), null, { timeout, polling: 250 });
  await page.waitForTimeout(400);
}
