import { Link } from 'react-router';
import { CATALOG } from '../../data/catalog.ts';
import { KINDS, KIND_ORDER, PRICES, PRICE_ORDER } from '../../data/labels.ts';
import { browseHref, inRegion } from '../../lib/query.ts';
import { useStore } from '../../lib/store.ts';

/** Five categories as five lines of type. Each bar shows its real mix of free and paid. */
export function Shelves() {
  const region = useStore((s) => s.region);
  return (
    <section className="shelves" aria-label="Categories">
      <ul>
        {KIND_ORDER.map((k) => {
          const here = CATALOG.filter((s) => s.kind === k && inRegion(s, region));
          const counts = PRICE_ORDER.map((p) => ({ p, n: here.filter((s) => s.price === p).length }));
          return (
            <li key={k}>
              <Link to={browseHref({ kind: k })} viewTransition>
                <span className="shelf-name">{KINDS[k].label}</span>
                <span className="shelf-blurb">{KINDS[k].blurb}</span>
                <span className="shelf-bar" role="img"
                  aria-label={counts.map(({ p, n }) => `${n} ${PRICES[p].label.toLowerCase()}`).join(', ')}>
                  {counts.map(({ p, n }) => n > 0 && <i key={p} data-price={p} style={{ flexGrow: n }}>{n}</i>)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
