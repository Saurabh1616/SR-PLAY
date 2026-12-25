import type { Kind, Price, Region, Service } from '../data/types.ts';
import { KINDS, KIND_ORDER, PRICES, PRICE_ORDER } from '../data/labels.ts';

export interface Filters {
  kind: Kind | null;
  price: Price | null;
  region: Region | null;
  text: string;
}

export const NO_FILTERS: Filters = { kind: null, price: null, region: null, text: '' };

const fold = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+]+/g, ' ').trim();

export function domainOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

export function inRegion(s: Service, region: Region | null): boolean {
  return region === null || s.regions === 'world' || s.regions.includes(region);
}

/** Is `q` a subsequence of `s`? Catches skipped letters: "crnchyroll". */
function isSubsequence(q: string, s: string): boolean {
  let i = 0;
  for (const ch of s) if (ch === q[i]) i++;
  return i === q.length;
}

/** 0 means no match. Every word typed has to match something. */
export function score(s: Service, text: string): number {
  const q = fold(text);
  if (!q) return 1;
  const name = fold(s.name);
  const compact = name.replaceAll(' ', '');
  const joined = q.replaceAll(' ', '');
  if (compact === joined) return 100;
  if (compact.startsWith(joined)) return 80;
  if (joined.length > 1 && compact.includes(joined)) return 60;

  const tags = s.tags.map(fold);
  const kind = fold(KINDS[s.kind].label);
  const rest = fold(`${s.blurb} ${s.cost} ${domainOf(s.url)} ${PRICES[s.price].label}`);
  let total = 0;
  for (const word of q.split(' ')) {
    if (name.split(' ').some((w) => w.startsWith(word))) total += 40;
    else if (tags.some((t) => t.split(' ').some((w) => w.startsWith(word)))) total += 30;
    else if (kind.split(' ').some((w) => w.startsWith(word))) total += 20;
    else if (rest.split(' ').some((w) => w.startsWith(word))) total += 10;
    else return joined.length >= 4 && compact[0] === joined[0] && isSubsequence(joined, compact) ? 5 : 0;
  }
  return total / q.split(' ').length;
}

export function filterServices(all: readonly Service[], f: Filters): Service[] {
  const hits = all.filter(
    (s) => (!f.kind || s.kind === f.kind) && (!f.price || s.price === f.price) && inRegion(s, f.region),
  );
  if (!f.text.trim()) return hits;
  return hits
    .map((s) => ({ s, n: score(s, f.text) }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.s);
}

const pick = <T extends string>(v: string | null, allowed: readonly T[]): T | null =>
  allowed.includes(v as T) ? (v as T) : null;

/** Region lives in preferences, not the URL, so links work for anyone. */
export function filtersFromParams(p: URLSearchParams, region: Region | null): Filters {
  return {
    kind: pick(p.get('type'), KIND_ORDER),
    price: pick(p.get('price'), PRICE_ORDER),
    region,
    text: p.get('q') ?? '',
  };
}

export function browseHref(f: Partial<Filters>): string {
  const p = new URLSearchParams();
  if (f.kind) p.set('type', f.kind);
  if (f.price) p.set('price', f.price);
  if (f.text) p.set('q', f.text);
  const qs = p.toString();
  return qs ? `/browse?${qs}` : '/browse';
}

/** Same kind first, then shared tags, then same price. */
export function related(all: readonly Service[], s: Service, region: Region | null, n = 4): Service[] {
  const rank = (o: Service) =>
    (o.kind === s.kind ? 4 : 0) + o.tags.filter((t) => s.tags.includes(t)).length * 3 + (o.price === s.price ? 1 : 0);
  return all
    .filter((o) => o.id !== s.id && inRegion(o, region))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, n);
}
