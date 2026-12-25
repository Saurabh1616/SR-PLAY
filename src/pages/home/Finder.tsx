import { useEffect, useMemo, useState, type RefObject } from 'react';
import { Shuffle } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { CATALOG } from '../../data/catalog.ts';
import { KINDS, KIND_ORDER, PRICES, PRICE_ORDER, REGIONS, REGION_ORDER } from '../../data/labels.ts';
import type { Kind, Price, Region } from '../../data/types.ts';
import { browseHref, filterServices } from '../../lib/query.ts';
import { store, useStore } from '../../lib/store.ts';
import { stage, useStageStatus } from '../../scene/stage.ts';
import { Ident } from '../../components/Ident.tsx';

interface BlankProps<T extends string> {
  label: string;
  value: T | null;
  any: string;
  options: { value: T; text: string }[];
  onChange: (v: T | null) => void;
}

/** A gap in the sentence. A native select sits over the text, so it works everywhere. */
function Blank<T extends string>({ label, value, any, options, onChange }: BlankProps<T>) {
  const text = options.find((o) => o.value === value)?.text ?? any;
  return (
    <span className="blank">
      <span aria-hidden="true">{text}</span>
      <select aria-label={label} value={value ?? ''} onChange={(e) => onChange((e.target.value || null) as T | null)}>
        <option value="">{any}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.text}</option>)}
      </select>
    </span>
  );
}

export function Finder({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const [kind, setKind] = useState<Kind | null>(null);
  const [price, setPrice] = useState<Price | null>('free');
  const region = useStore((s) => s.region);
  const status = useStageStatus();
  const navigate = useNavigate();
  const matches = useMemo(() => filterServices(CATALOG, { kind, price, region, text: '' }), [kind, price, region]);

  useEffect(() => stage.set({ matches: new Set(matches.map((s) => s.id)) }), [matches]);

  const surprise = () => {
    const s = matches[Math.floor(Math.random() * matches.length)];
    if (s) navigate(`/service/${s.id}`, { viewTransition: true });
  };

  return (
    <section id="find" className="finder" data-stage-area>
      <div className="finder-copy">
        <h2 className="sentence">
          I want{' '}
          <Blank label="What you want" value={kind} any="anything" onChange={setKind}
            options={KIND_ORDER.map((k) => ({ value: k, text: KINDS[k].phrase }))} />{' '}
          in{' '}
          <Blank<Region> label="Where you are" value={region} any="any country" onChange={store.setRegion}
            options={REGION_ORDER.map((r) => ({ value: r, text: REGIONS[r].phrase }))} />
          ,{' '}
          <Blank label="What you want to pay" value={price} any="at any price" onChange={setPrice}
            options={PRICE_ORDER.map((p) => ({ value: p, text: PRICES[p].phrase }))} />.
        </h2>
        <div className="finder-result">
          <p role="status">
            {matches.length === 0
              ? 'Nothing fits all three. Change one of them.'
              : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}
          </p>
          {matches.length > 0 && (
            <div className="actions">
              <button type="button" className="btn btn-main" onClick={surprise}>
                Pick one for me
                <span className="btn-icon"><Shuffle size={17} aria-hidden="true" /></span>
              </button>
              <Link to={browseHref({ kind, price })} viewTransition className="btn btn-quiet">Read about them</Link>
            </div>
          )}
        </div>
      </div>
      <div ref={box} className="finder-box">
        {status === 'unavailable' && (
          <ul className="flat-wall">
            {matches.map((s) => (
              <li key={s.id}><Link to={`/service/${s.id}`} aria-label={s.name}><Ident service={s} /></Link></li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
