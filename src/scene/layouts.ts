/** Pure geometry: where each panel sits. Shared by the 3D scene and the SVG fallback. */
export const PANEL_W = 1.6;
export const PANEL_H = 1;
export const GAP = 0.1;

export interface Slot {
  x: number;
  y: number;
  z: number;
  scale: number;
  /** 0 is full colour, 1 is receded into the background. */
  dim: number;
}

export interface Layout {
  slots: Slot[];
  width: number;
  height: number;
}

const STEP_X = PANEL_W + GAP;
const STEP_Y = PANEL_H + GAP;

/** Deterministic 0..1 noise, so the arrangement is the same on every visit. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * A play triangle. Rows of 1, 2 … k … 2, 1 panels use exactly k² of them;
 * leftovers trail off the tip. Slots are ordered left to right.
 */
export function playLayout(count: number): Layout {
  const k = Math.max(1, Math.floor(Math.sqrt(count)));
  const width = k * STEP_X - GAP;
  const height = (2 * k - 1) * STEP_Y - GAP;
  const slots: Slot[] = [];
  for (let row = 0; row < 2 * k - 1; row++) {
    const length = k - Math.abs(row - (k - 1));
    for (let col = 0; col < length; col++) {
      slots.push({
        x: col * STEP_X + PANEL_W / 2 - width / 2,
        y: (k - 1 - row) * STEP_Y,
        z: (hash(row * 31 + col) - 0.5) * 0.5,
        scale: 1,
        dim: 0,
      });
    }
  }
  const loose = count - slots.length;
  slots.sort((a, b) => a.x - b.x || b.y - a.y);
  for (let i = 0; slots.length < count; i++) {
    slots.push({
      x: width / 2 + 0.7 + 2 * (1 - 0.72 ** i),
      y: (hash(i + 5) - 0.5) * 5 + (i % 2 ? 1.6 : -1.6),
      z: 0.8 + hash(i + 9) * 2,
      scale: 0.72 * 0.88 ** i,
      dim: 0,
    });
  }
  // Count the loose ones in the width, so the whole composition stays in its box.
  const extra = loose > 0 ? 2 : 0;
  for (const s of slots) s.x -= extra / 2;
  return { slots, width: width + extra, height };
}

/** Matches form a tidy grid in front; everything else recedes behind it. */
export function wallLayout(matches: readonly boolean[], aspect: number): Layout {
  const n = Math.max(1, matches.filter(Boolean).length);
  let cols = 1;
  let best = 0;
  for (let c = 1; c <= n; c++) {
    const rows = Math.ceil(n / c);
    // Panel size that fits an aspect×1 box with this many columns.
    const size = Math.min(aspect / (c * STEP_X), 1 / (rows * STEP_Y));
    if (size > best) [best, cols] = [size, c];
  }
  const rows = Math.ceil(n / cols);
  const width = Math.max(cols * STEP_X - GAP, 4 * STEP_X);
  const height = Math.max(rows * STEP_Y - GAP, 3 * STEP_Y);
  const left = -(cols * STEP_X - GAP) / 2;
  const top = (rows * STEP_Y - GAP) / 2;
  let i = 0;
  const slots = matches.map((hit, index): Slot => {
    if (hit) {
      const at = i++;
      return {
        x: left + (at % cols) * STEP_X + PANEL_W / 2,
        y: top - Math.floor(at / cols) * STEP_Y - PANEL_H / 2,
        z: 0,
        scale: 1,
        dim: 0,
      };
    }
    return {
      // Biased to the right: copy sits to the left of the wall, or above it.
      x: (hash(index) * 2 - 0.35) * width,
      y: (hash(index + 200) * 1.7 - 1) * height,
      z: -width * (0.35 + hash(index + 400) * 0.5),
      scale: 1,
      dim: 1,
    };
  });
  return { slots, width, height };
}

/** One panel up close, the rest in a loose orbit far behind it. */
export function focusLayout(count: number, focus: number): Layout {
  const slots = Array.from({ length: count }, (_, i): Slot => {
    if (i === focus) return { x: 0, y: 0, z: 0, scale: 1, dim: 0 };
    // Kept clear of the copy on the left and the facts underneath.
    return {
      x: hash(i) * 3.4 - 0.5,
      y: hash(i + 77) * 2.7 - 1,
      z: -1.6 - hash(i + 33) * 2.6,
      scale: 0.26,
      dim: 0.93,
    };
  });
  return { slots, width: PANEL_W, height: PANEL_H };
}
