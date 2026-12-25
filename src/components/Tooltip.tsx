import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { getService } from '../data/catalog.ts';
import { PRICES } from '../data/labels.ts';

export interface TooltipHandle {
  show(id: string | null, x: number, y: number): void;
}

/** Follows the cursor over the 3D panels. Position is written straight to the node. */
export function Tooltip({ ref }: { ref: Ref<TooltipHandle> }) {
  const el = useRef<HTMLDivElement>(null);
  const [id, setId] = useState<string | null>(null);
  useImperativeHandle(ref, () => ({
    show(next, x, y) {
      setId(next);
      if (!next || !el.current) return;
      const flip = x > innerWidth - 300;
      el.current.style.transform = `translate(${x + (flip ? -18 : 18)}px, ${y + 18}px) translateX(${flip ? '-100%' : '0'})`;
    },
  }), []);
  const s = id ? getService(id) : null;
  return (
    <div ref={el} className="tip" data-on={s ? '' : undefined} data-price={s?.price} aria-hidden="true">
      {s && (<><strong>{s.name}</strong><span><i className="swatch" />{PRICES[s.price].label}</span></>)}
    </div>
  );
}
