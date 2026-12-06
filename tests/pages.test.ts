import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const app = readFileSync('app/index.html', 'utf8');
const landing = readFileSync('index.html', 'utf8');
const about = readFileSync('about/index.html', 'utf8');

const duplicateIds = (html: string) => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  return ids.filter((id, i) => ids.indexOf(id) !== i);
};

describe('the app page', () => {
  it('is 3D Teaching’s, with the lesson builder, the ready-made lessons, the data layers and the route', () => {
    expect(app).toContain('<title>3D Teaching');
    expect(app).toContain('id="lesson-control"');
    expect(app).toContain('id="ready-list"');
    expect(app).toContain('id="example-list"');
    expect(app).toContain('id="welcome-open"');
    expect(app).toMatch(/data-layer-group[\s\S]*route-control/);
    expect(app).toContain('id="route-file"');
    expect(app).toContain('id="transit-file"');
    expect(app).toContain('id="poster-btn"');
  });

  it('stands on its own: no 3D print, and the only way out is the site’s own pages', () => {
    expect(app).not.toMatch(/stl-btn|print-block|print-details|print-size|tiles-range|3D print/);
    expect(app).not.toMatch(/other-app|part-of/);
    const up = [...app.matchAll(/href="(\.\.\/[^"]*)"/g)].map((m) => m[1]);
    expect(up.every((h) => /^\.\.\/(about\/|icon\.svg|icon-192\.png|apple-touch-icon\.png|manifest\.webmanifest)$/.test(h))).toBe(true);
  });

  it('leaves no placeholders but the site address, and no duplicate ids', () => {
    expect(app).not.toMatch(/only:|%ROOT%|app-body/);
    expect(app).toContain('href="%SITE_URL%app/"');
    expect(duplicateIds(app)).toEqual([]);
  });
});

describe('the landing page and the about page', () => {
  it('are 3D Teaching’s, with no trace of the old name', () => {
    for (const page of [app, landing, about]) {
      expect(page).not.toMatch(/Your Place|3dcitydata|yourplace3d\.github\.io/);
    }
    expect(landing).toContain('href="%SITE_URL%"');
    expect(landing).toContain('id="land-ready"');
    expect(landing).toContain('id="land-example"');
    expect(landing).toContain('href="./app/"');
    expect(duplicateIds(landing)).toEqual([]);
  });

  it('pass lesson, view, ready-made and example links that land on the landing page on to the app', () => {
    expect(landing).toMatch(/\(ls\|lat\|tpl\|ex\)=/);
    expect(landing).toContain("location.replace('app/' + location.hash)");
  });

  it('say what is counted, on the about page', () => {
    expect(about).toMatch(/We count, per day/);
    expect(about).not.toMatch(/no analytics/);
  });
});
