import { describe, expect, it } from 'vitest';
import { playLayout, wallLayout } from './layouts.ts';

describe('layouts', () => {
  it('places every panel for any catalogue size', () => {
    for (const n of [1, 2, 3, 10, 81, 85, 120]) {
      const { slots } = playLayout(n);
      expect(slots).toHaveLength(n);
      expect(slots.every((s) => Number.isFinite(s.x + s.y + s.z) && s.scale > 0)).toBe(true);
    }
  });
  it('keeps matches in front with no overlaps, even when nothing matches', () => {
    const { slots } = wallLayout([true, false, true, true], 1.5);
    const front = slots.filter((s) => s.dim === 0);
    expect(front).toHaveLength(3);
    expect(new Set(front.map((s) => `${s.x},${s.y}`)).size).toBe(3);
    expect(wallLayout([false, false], 1).slots.every((s) => s.dim === 1)).toBe(true);
  });
});
