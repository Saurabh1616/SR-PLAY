import { useSyncExternalStore } from 'react';

export type StageStatus = 'pending' | 'live' | 'unavailable';

/**
 * The bridge between React pages and the render loop. Pages say which boxes the
 * panels should occupy; the loop reads this every frame. Only `status` re-renders.
 */
export interface StageState {
  /** Box for the play triangle, or for the single panel when `focus` is set. */
  primary: HTMLElement | null;
  /** Box for the filtered wall, if the page has one. */
  wall: HTMLElement | null;
  /** 0 is all triangle, 1 is all wall. Driven by scroll. */
  morph: number;
  /** Ids shown on the wall. */
  matches: ReadonlySet<string>;
  focus: string | null;
}

const EMPTY: StageState = { primary: null, wall: null, morph: 0, matches: new Set(), focus: null };

let status: StageStatus = 'pending';
const listeners = new Set<() => void>();

export const stage = {
  state: { ...EMPTY },
  set(patch: Partial<StageState>) {
    Object.assign(stage.state, patch);
    stage.wake();
  },
  reset() {
    stage.state = { ...EMPTY };
    stage.wake();
  },
  /** Replaced by the render loop once it exists. */
  wake: () => {},
  get status() {
    return status;
  },
  setStatus(next: StageStatus) {
    if (next === status) return;
    status = next;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
};

export const useStageStatus = () => useSyncExternalStore(stage.subscribe, () => status);
