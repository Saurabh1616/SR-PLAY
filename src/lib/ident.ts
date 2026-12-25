/** Splits a service name into the lines it is set in, here and on the 3D panels. */
export function identLines(name: string): string[] {
  const words = name.split(' ');
  if (words.length === 1 || name.length <= 6) return [name];
  let best = [name];
  let bestLen = Infinity;
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const longest = Math.max(...pair.map((l) => l.length));
    if (longest < bestLen) [best, bestLen] = [pair, longest];
  }
  return best;
}

/**
 * Advance widths of Anybody at weight 800, in thousandths of an em, at its
 * narrowest (50) and widest (150). Widths between are linear, so any name can be
 * fitted exactly without measuring the page.
 */
const CHARS = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 !+-.&’'`;
const NARROW = [344, 337, 336, 336, 229, 228, 338, 337, 170, 335, 348, 232, 548, 435, 334, 338, 336, 341, 340, 282, 339, 350, 555, 366, 360, 232, 348, 337, 342, 338, 342, 264, 338, 336, 174, 180, 356, 170, 505, 336, 337, 337, 338, 336, 345, 254, 340, 355, 578, 358, 368, 232, 337, 296, 336, 331, 364, 332, 331, 292, 332, 331, 94, 204, 234, 218, 177, 437, 126, 134];
const WIDE = [1180, 1084, 1075, 1070, 957, 875, 1120, 1107, 493, 1066, 1000, 846, 1378, 1228, 1125, 1015, 1125, 1052, 1082, 1054, 1124, 1098, 1582, 1084, 1124, 988, 1053, 1060, 978, 1068, 1055, 789, 1074, 1044, 454, 478, 980, 454, 1524, 1038, 1062, 1060, 1061, 1032, 1036, 848, 1034, 982, 1423, 1020, 960, 918, 943, 910, 973, 978, 932, 960, 974, 879, 956, 976, 425, 366, 398, 739, 346, 1258, 304, 258];

function advance(line: string, table: number[]): number {
  let sum = 0;
  for (const c of line) sum += table[CHARS.indexOf(c)] ?? 900;
  return sum / 1000;
}

export interface Ident {
  lines: string[];
  /** Value for font-stretch, 50 to 150. */
  stretch: number;
  /** Font size as a percentage of the panel's width. */
  size: number;
}

const INNER_W = 85;
const INNER_H = 47;
const LEADING = 0.92;

/** Sets a name as tall as the panel allows, then widens it to fill the line. */
export function fitIdent(name: string): Ident {
  const lines = identLines(name);
  const narrow = Math.max(...lines.map((l) => advance(l, NARROW)));
  const wide = Math.max(...lines.map((l) => advance(l, WIDE)));
  const size = Math.min(30, INNER_H / (lines.length * LEADING), INNER_W / narrow);
  const t = (INNER_W / size - narrow) / (wide - narrow);
  return { lines, size, stretch: 50 + 100 * Math.min(1, Math.max(0, t)) };
}
