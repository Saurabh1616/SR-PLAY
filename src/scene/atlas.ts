import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { identLines } from '../lib/ident.ts';

const FAMILY = '"Anybody Variable", system-ui, sans-serif';
const STRETCHES: CanvasFontStretch[] = [
  'extra-expanded', 'expanded', 'semi-expanded', 'normal', 'semi-condensed', 'condensed', 'extra-condensed', 'ultra-condensed',
];

/** Every name, set as large as its panel allows, on one texture: one draw call for the lot. */
export async function buildAtlas(names: string[], cellWidth: number) {
  const CELL_W = cellWidth;
  const CELL_H = cellWidth / 1.6;
  const PAD = cellWidth * 0.078;
  await Promise.race([
    document.fonts.load(`800 60px ${FAMILY}`, 'SR PLAY').catch(() => null),
    new Promise((r) => setTimeout(r, 2500)),
  ]);

  const cols = 10;
  const rows = Math.ceil(names.length / cols);
  const canvas = document.createElement('canvas');
  canvas.width = cols * CELL_W;
  canvas.height = rows * CELL_H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const stretches = 'fontStretch' in ctx ? STRETCHES : [undefined];

  let sliceStart = performance.now();
  for (const [i, name] of names.entries()) {
    // Typeset in short slices so the page stays responsive on slow phones.
    if (performance.now() - sliceStart > 8) {
      await new Promise((r) => setTimeout(r));
      sliceStart = performance.now();
    }
    const lines = identLines(name);
    const maxSize = Math.min(cellWidth * 0.3, (CELL_H - PAD * 2) / (lines.length * 0.92));
    let size = 0;
    let stretch: CanvasFontStretch | undefined;
    for (const s of stretches) {
      // Assigning `font` resets the stretch, so the order matters.
      ctx.font = `800 100px ${FAMILY}`;
      if (s) ctx.fontStretch = s;
      const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const fit = Math.min(maxSize, ((CELL_W - PAD * 2) / widest) * 100);
      // Widest cut wins ties, so short names stretch to fill their panel.
      if (fit > size * 1.02) [size, stretch] = [fit, s];
    }
    ctx.font = `800 ${size}px ${FAMILY}`;
    if (stretch) ctx.fontStretch = stretch;
    const x = (i % cols) * CELL_W + PAD;
    const bottom = (Math.floor(i / cols) + 1) * CELL_H - PAD;
    lines.forEach((line, j) => ctx.fillText(line, x, bottom - (lines.length - 1 - j) * size * 0.92));
  }

  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 8;
  return { texture, cols, rows };
}
