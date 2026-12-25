import { useEffect, useSyncExternalStore } from 'react';

// ── Toasts ─────────────────────────────────────────────────────────
export interface Toast {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}
let toasts: Toast[] = [];
let nextId = 1;

// ── Command palette ────────────────────────────────────────────────
let paletteOpen = false;

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export function toast(text: string, action?: Toast['action']) {
  const id = nextId++;
  toasts = [...toasts.slice(-1), { id, text, action }];
  emit();
  setTimeout(() => dismissToast(id), action ? 6000 : 3200);
}
export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}
export const useToasts = () => useSyncExternalStore(subscribe, () => toasts);

export function setPalette(open: boolean) {
  paletteOpen = open;
  emit();
}
export const usePaletteOpen = () => useSyncExternalStore(subscribe, () => paletteOpen);

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === 'SR PLAY' ? 'SR PLAY: find where to watch and read, legally' : `${title} | SR PLAY`;
  }, [title]);
}

/** True while the visitor is typing, so single-key shortcuts stay out of the way. */
export function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

/** Uses the system share sheet on phones and the clipboard elsewhere. */
export async function share(title: string, path: string) {
  const url = new URL(path, location.origin).href;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('Link copied');
  } catch {
    toast(`Couldn’t copy. The link is ${url}`);
  }
}
