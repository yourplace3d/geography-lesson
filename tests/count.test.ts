import { describe, expect, it } from 'vitest';
import { counting, visitKind } from '../src/count';

describe('counting', () => {
  it('tells a new browser, the first visit of a day and another visit that day apart', () => {
    expect(visitKind(null, '2026-12-05')).toBe('new');
    expect(visitKind('2026-12-04', '2026-12-05')).toBe('back');
    expect(visitKind('2026-12-05', '2026-12-05')).toBeNull();
  });

  it('counts on the site, never on this computer’s own addresses or under automation', () => {
    expect(counting({ hostname: 'yourplace3d.github.io' }, {})).toBe(true);
    expect(counting({ hostname: 'yourplace3d.github.io' }, { webdriver: false })).toBe(true);
    for (const hostname of ['localhost', '127.0.0.1', '[::1]', 'mac.local']) expect(counting({ hostname }, {})).toBe(false);
    expect(counting({ hostname: 'yourplace3d.github.io' }, { webdriver: true })).toBe(false);
  });
});
