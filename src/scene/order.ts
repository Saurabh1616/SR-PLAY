import { CATALOG } from '../data/catalog.ts';
import { KIND_ORDER, PRICE_ORDER } from '../data/labels.ts';

/**
 * Panel order, left to right: paid, then free and paid, then free at the tip.
 * The sculpture is therefore a chart of how much of the catalogue costs nothing.
 */
export const PANELS = [...CATALOG].sort(
  (a, b) =>
    PRICE_ORDER.indexOf(b.price) - PRICE_ORDER.indexOf(a.price) ||
    KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind),
);
export const PANEL_INDEX = new Map(PANELS.map((s, i) => [s.id, i]));
