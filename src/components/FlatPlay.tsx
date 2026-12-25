import { PRICES } from '../data/labels.ts';
import { PANEL_H, PANEL_W, playLayout } from '../scene/layouts.ts';
import { PANELS } from '../scene/order.ts';

const { slots, width, height } = playLayout(PANELS.length);

/** The hero sculpture without WebGL, from the same coordinates. */
export function FlatPlay() {
  return (
    <svg className="flat-play" viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`} aria-hidden="true">
      {slots.slice(0, 81).map((s, i) => (
        <rect
          key={PANELS[i]!.id}
          x={s.x - PANEL_W / 2}
          y={-s.y - PANEL_H / 2}
          width={PANEL_W}
          height={PANEL_H}
          rx={0.07}
          fill={PRICES[PANELS[i]!.price].hex}
        />
      ))}
    </svg>
  );
}
