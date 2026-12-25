import type { PointerEvent } from 'react';
import { Link } from 'react-router';
import type { Service } from '../data/types.ts';
import { PRICES } from '../data/labels.ts';
import { Ident } from './Ident.tsx';
import { SaveButton } from './SaveButton.tsx';

/** Feeds the cursor position to CSS, which leans the panel and moves its light. */
function track(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', String((e.clientX - r.left) / r.width));
  e.currentTarget.style.setProperty('--my', String((e.clientY - r.top) / r.height));
}

export function ServiceTile({ service, row = false }: { service: Service; row?: boolean }) {
  return (
    <li className={row ? 'tile tile-row' : 'tile'} onPointerMove={row ? undefined : track}>
      <Link to={`/service/${service.id}`} viewTransition className="tile-link" aria-label={service.name}>
        <Ident service={service} />
      </Link>
      <div className="tile-meta">
        <p className="tile-blurb">{service.blurb}</p>
        <p className="tile-cost" data-price={service.price}>
          <span className="swatch" aria-hidden="true" />
          {row ? service.cost : PRICES[service.price].label}
        </p>
      </div>
      <SaveButton service={service} />
    </li>
  );
}
