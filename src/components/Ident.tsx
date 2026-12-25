import type { Service } from '../data/types.ts';
import { fitIdent } from '../lib/ident.ts';

/** A service's name set to fill a panel, in its price colour. Matches the 3D panels. */
export function Ident({ service, className = '' }: { service: Service; className?: string }) {
  const { lines, size, stretch } = fitIdent(service.name);
  return (
    <span className={`ident ${className}`} data-price={service.price} aria-hidden="true">
      <span className="ident-text" style={{ fontSize: `${size}cqw`, fontStretch: `${stretch}%` }}>
        {lines.map((l) => (
          <span key={l}>{l} </span>
        ))}
      </span>
    </span>
  );
}
