import { describe, expect, it } from 'vitest';
import { CATALOG, getService, resolveIds } from '../data/catalog.ts';
import { browseHref, filterServices, filtersFromParams, NO_FILTERS, related, score } from './query.ts';

const ids = (f: Partial<typeof NO_FILTERS>) => filterServices(CATALOG, { ...NO_FILTERS, ...f }).map((s) => s.id);

describe('catalogue', () => {
  it('has unique ids and names, https urls and no empty fields', () => {
    expect(new Set(CATALOG.map((s) => s.id)).size).toBe(CATALOG.length);
    expect(new Set(CATALOG.map((s) => s.name)).size).toBe(CATALOG.length);
    for (const s of CATALOG) {
      expect(s.id).toMatch(/^[a-z0-9]+$/);
      expect(new URL(s.url).protocol).toBe('https:');
      expect(s.blurb && s.cost && s.tags.length).toBeTruthy();
      expect(s.regions.length).toBeGreaterThan(0);
    }
  });
  it('carries v1 favourites forward and drops removed sites', () => {
    expect(resolveIds(['amazon_prime', 'amazon_prime_in', 'netflix', 'hdhub4u', 3])).toEqual(['primevideo', 'netflix']);
  });
});

describe('search', () => {
  it('puts the named service first', () => {
    expect(ids({ text: 'netflix' })[0]).toBe('netflix');
    expect(ids({ text: 'youtube tv' })[0]).toBe('youtubetv');
    expect(ids({ text: 'bookwalker' })[0]).toBe('bookwalker');
  });
  it('matches tags, several words and skipped letters', () => {
    expect(ids({ text: 'cricket' })).toEqual(expect.arrayContaining(['fancode', 'jiohotstar', 'sonyliv']));
    expect(ids({ text: 'free anime' })).toContain('museindia');
    expect(ids({ text: 'crnchyrol' })).toContain('crunchyroll');
  });
  it('returns nothing for nonsense', () => {
    expect(ids({ text: 'zzqx' })).toEqual([]);
    expect(score(getService('netflix')!, 'qqqq')).toBe(0);
  });
});

describe('filters', () => {
  it('respects region, and world counts everywhere', () => {
    const india = ids({ region: 'in' });
    expect(india).toContain('jiohotstar');
    expect(india).toContain('netflix');
    expect(india).not.toContain('hulu');
  });
  it('round-trips through the url and ignores junk', () => {
    const href = browseHref({ kind: 'anime', price: 'free', text: 'hindi & tamil' });
    const f = filtersFromParams(new URL(href, 'https://x.test').searchParams, null);
    expect(f).toEqual({ kind: 'anime', price: 'free', region: null, text: 'hindi & tamil' });
    expect(filtersFromParams(new URLSearchParams('type=nope'), null).kind).toBeNull();
  });
  it('suggests related services available in the region', () => {
    const r = related(CATALOG, getService('crunchyroll')!, 'in');
    expect(r).toHaveLength(4);
    expect(r[0]!.kind).toBe('anime');
    expect(r.map((s) => s.id)).not.toContain('hidive');
  });
});
