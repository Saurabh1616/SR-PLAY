import type { Kind, Price, Region } from './types.ts';

export const KINDS: Record<Kind, { label: string; phrase: string; blurb: string }> = {
  shows: { label: 'Films & shows', phrase: 'a film or show', blurb: 'Studios, broadcasters, arthouse and Indian-language services.' },
  anime: { label: 'Anime', phrase: 'anime', blurb: 'Simulcasts, dubs and full seasons on official YouTube channels.' },
  comics: { label: 'Comics & manga', phrase: 'manga or comics', blurb: 'Publishers’ own readers, webtoons and library lending.' },
  live: { label: 'Live TV & sport', phrase: 'live TV or sport', blurb: 'Leagues, news and always-on channels.' },
  apps: { label: 'Apps', phrase: 'an app', blurb: 'Players, media servers and trackers for what you watch.' },
};
export const KIND_ORDER = Object.keys(KINDS) as Kind[];

/** Colour means price everywhere on the site, including the 3D scene. */
export const PRICES: Record<Price, { label: string; phrase: string; hex: string }> = {
  free: { label: 'Free', phrase: 'for free', hex: '#c8ff42' },
  mixed: { label: 'Free and paid', phrase: 'free to start', hex: '#49ddf5' },
  paid: { label: 'Paid', phrase: 'on a paid plan', hex: '#9b72ff' },
};
export const PRICE_ORDER = Object.keys(PRICES) as Price[];

export const REGIONS: Record<Region, { label: string; phrase: string }> = {
  in: { label: 'India', phrase: 'India' },
  us: { label: 'United States', phrase: 'the US' },
  gb: { label: 'United Kingdom', phrase: 'the UK' },
};
export const REGION_ORDER = Object.keys(REGIONS) as Region[];
