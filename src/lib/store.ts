import { useSyncExternalStore } from 'react';
import type { Region } from '../data/types.ts';
import { REGION_ORDER } from '../data/labels.ts';
import { resolveIds } from '../data/catalog.ts';

interface State {
  saved: string[];
  recent: string[];
  region: Region | null;
}

const KEYS = { saved: 'srplay_favorites', recent: 'srplay_recent', region: 'srplay_region' } as const;
const MAX_RECENT = 8;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the page still works, it just forgets.
  }
}

/** v1 of the site kept whole site objects under these keys. */
function readLegacySaved(): unknown[] {
  for (const key of ['srplay_sites_v5', 'srplay_sites_v4']) {
    const old = read(key);
    if (Array.isArray(old)) return old.filter((s) => s?.isFavorite).map((s) => s.id);
  }
  return [];
}

function load(): State {
  const saved = read(KEYS.saved);
  const recent = read(KEYS.recent);
  const region = read(KEYS.region);
  return {
    saved: resolveIds(Array.isArray(saved) ? saved : readLegacySaved()),
    recent: resolveIds(Array.isArray(recent) ? recent : []),
    region: REGION_ORDER.includes(region as Region) ? (region as Region) : null,
  };
}

let state = load();
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  for (const key of Object.keys(patch) as (keyof State)[]) write(KEYS[key], state[key]);
  listeners.forEach((l) => l());
}

// Keep several open tabs in step.
window.addEventListener('storage', (e) => {
  if (Object.values(KEYS).includes(e.key as never) || e.key === null) {
    state = load();
    listeners.forEach((l) => l());
  }
});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}

export const store = {
  get: () => state,
  /** Returns true if the service is saved after the call. */
  toggleSaved(id: string): boolean {
    const has = state.saved.includes(id);
    set({ saved: has ? state.saved.filter((x) => x !== id) : [id, ...state.saved] });
    return !has;
  },
  setSaved: (ids: string[]) => set({ saved: resolveIds(ids) }),
  addSaved: (ids: string[]) => set({ saved: resolveIds([...state.saved, ...ids]) }),
  opened: (id: string) => set({ recent: [id, ...state.recent.filter((x) => x !== id)].slice(0, MAX_RECENT) }),
  clearRecent: () => set({ recent: [] }),
  setRegion: (region: Region | null) => set({ region }),
};
