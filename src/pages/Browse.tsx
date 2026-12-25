import { useEffect, useState } from 'react';
import { LayoutGrid, Rows3, Search, X } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { CATALOG } from '../data/catalog.ts';
import { KINDS, KIND_ORDER, PRICES, PRICE_ORDER, REGIONS } from '../data/labels.ts';
import type { Service } from '../data/types.ts';
import { filterServices, filtersFromParams } from '../lib/query.ts';
import { store, useStore } from '../lib/store.ts';
import { useTitle } from '../lib/ui.ts';
import { ServiceTile } from '../components/ServiceTile.tsx';

type View = 'panels' | 'list';
const VIEW_KEY = 'srplay_view';
const readView = (): View => {
  try { return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'panels'; } catch { return 'panels'; }
};

export function Browse() {
  const [params, setParams] = useSearchParams();
  const region = useStore((s) => s.region);
  const [view, setView] = useState<View>(readView);
  const f = filtersFromParams(params, region);
  const results = filterServices(CATALOG, f);
  const searching = f.text.trim() !== '';
  useTitle(f.kind ? KINDS[f.kind].label : 'Browse');

  useEffect(() => { try { localStorage.setItem(VIEW_KEY, view); } catch { /* not remembered */ } }, [view]);

  const update = (key: 'type' | 'price' | 'q', value: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true, preventScrollReset: true });

  const clear = () => {
    setParams({}, { replace: true, preventScrollReset: true });
    store.setRegion(null);
  };

  const list = (items: Service[]) => (
    <ul className={view === 'list' ? 'tiles tiles-list' : 'tiles'}>
      {items.map((s) => <ServiceTile key={s.id} service={s} row={view === 'list'} />)}
    </ul>
  );

  return (
    <div className="page browse">
      <header className="page-head">
        <h1>{f.kind ? KINDS[f.kind].label : 'Browse'}</h1>
        <p role="status">
          {results.length} {results.length === 1 ? 'service' : 'services'}
          {region ? ` that work in ${REGIONS[region].phrase}` : ', from everywhere'}
        </p>
        <div className="view-toggle" role="group" aria-label="View">
          <button type="button" aria-label="Panels" aria-pressed={view === 'panels'} onClick={() => setView('panels')}><LayoutGrid size={18} aria-hidden="true" /></button>
          <button type="button" aria-label="List" aria-pressed={view === 'list'} onClick={() => setView('list')}><Rows3 size={18} aria-hidden="true" /></button>
        </div>
      </header>

      <div className="filters">
        <div className="filter-search">
          <Search size={18} aria-hidden="true" />
          <input type="text" aria-label="Filter by name, genre or language" placeholder="Name, genre or language"
            autoComplete="off" value={f.text} onChange={(e) => update('q', e.target.value)} />
          {f.text && (
            <button type="button" aria-label="Clear search" onClick={() => update('q', null)}><X size={16} aria-hidden="true" /></button>
          )}
        </div>
        <div className="chips" role="group" aria-label="Category">
          <button type="button" aria-pressed={!f.kind} onClick={() => update('type', null)}>Everything</button>
          {KIND_ORDER.map((k) => (
            <button key={k} type="button" aria-pressed={f.kind === k} onClick={() => update('type', f.kind === k ? null : k)}>
              {KINDS[k].label}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Price">
          {PRICE_ORDER.map((p) => (
            <button key={p} type="button" data-price={p} aria-pressed={f.price === p} onClick={() => update('price', f.price === p ? null : p)}>
              <span className="swatch" aria-hidden="true" />{PRICES[p].label}
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="empty">
          <h2>Nothing fits those filters</h2>
          <p>
            {searching ? `No service here matches “${f.text}”. ` : ''}
            {region ? `You’re only seeing what works in ${REGIONS[region].phrase}.` : 'Try removing one of them.'}
          </p>
          <button type="button" className="btn btn-main" onClick={clear}>Clear all filters</button>
        </div>
      ) : searching || f.kind ? (
        list(results)
      ) : (
        KIND_ORDER.map((k) => {
          const items = results.filter((s) => s.kind === k);
          return items.length > 0 && (
            <section key={k} className="group" aria-labelledby={`g-${k}`}>
              <h2 id={`g-${k}`}>{KINDS[k].label}</h2>
              {list(items)}
            </section>
          );
        })
      )}
    </div>
  );
}
