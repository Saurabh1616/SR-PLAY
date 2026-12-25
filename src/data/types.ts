export type Kind = 'shows' | 'anime' | 'comics' | 'live' | 'apps';
export type Price = 'free' | 'mixed' | 'paid';
export type Region = 'in' | 'us' | 'gb';

export interface Service {
  /** Stable. Used in URLs, saved lists and shared links, so never rename one. */
  id: string;
  name: string;
  url: string;
  kind: Kind;
  price: Price;
  /** 'world' means broadly available; the library still varies by country. */
  regions: 'world' | Region[];
  /** One sentence: what you'd go there for. */
  blurb: string;
  /** What it costs, in plain words. No prices: they change. */
  cost: string;
  tags: string[];
}
