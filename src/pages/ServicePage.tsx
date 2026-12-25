import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight, Share2 } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { CATALOG, getService } from '../data/catalog.ts';
import { KINDS, REGIONS } from '../data/labels.ts';
import type { Service } from '../data/types.ts';
import { browseHref, domainOf, inRegion, related } from '../lib/query.ts';
import { store, useStore } from '../lib/store.ts';
import { useMagnetic } from '../lib/motion.ts';
import { isTyping, share, useTitle } from '../lib/ui.ts';
import { stage, useStageStatus } from '../scene/stage.ts';
import { Ident } from '../components/Ident.tsx';
import { SaveButton, toggleSaved } from '../components/SaveButton.tsx';
import { ServiceTile } from '../components/ServiceTile.tsx';
import { NotFound } from './Errors.tsx';

export function ServicePage() {
  const { id = '' } = useParams();
  const service = getService(id);
  return service ? <Detail service={service} /> : <NotFound />;
}

function Detail({ service: s }: { service: Service }) {
  useTitle(s.name);
  const region = useStore((st) => st.region);
  const status = useStageStatus();
  const box = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const navigate = useNavigate();
  const cameFromSite = useLocation().key !== 'default';
  const available = inRegion(s, region);
  useMagnetic(cta);

  useLayoutEffect(() => {
    stage.set({ primary: box.current, wall: null, morph: 0, focus: s.id });
    return () => stage.reset();
  }, [s.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 's' || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector('dialog[open]')) return;
      toggleSaved(s);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [s]);

  return (
    <div className="page detail">
      <section className="detail-top">
        <div className="detail-copy">
          {cameFromSite ? (
            <button type="button" className="back" onClick={() => navigate(-1)}><ArrowLeft size={16} aria-hidden="true" />Back</button>
          ) : (
            <Link className="back" to="/browse" viewTransition><ArrowLeft size={16} aria-hidden="true" />Browse all</Link>
          )}
          <h1>{s.name}</h1>
          <p className="detail-blurb">{s.blurb}</p>
          {!available && region && (
            <p className="notice">Not listed for {REGIONS[region].phrase}. It may not open, or may show less, from there.</p>
          )}
          <div className="actions">
            <a ref={cta} className="btn btn-main" href={s.url} target="_blank" rel="noopener noreferrer" onClick={() => store.opened(s.id)}>
              Open {domainOf(s.url)}
              <span className="btn-icon"><ArrowUpRight size={18} aria-hidden="true" /></span>
              <span className="sr-only"> in a new tab</span>
            </a>
            <SaveButton service={s} wide />
            <button type="button" className="btn btn-quiet" onClick={() => share(s.name, `/service/${s.id}`)}>
              <Share2 size={17} aria-hidden="true" />Share
            </button>
          </div>
        </div>
        <div ref={box} className="detail-box">{status === 'unavailable' && <Ident service={s} />}</div>
      </section>

      <dl className="facts">
        <div data-price={s.price}><dt><span className="swatch" aria-hidden="true" />Cost</dt><dd>{s.cost}</dd></div>
        <div>
          <dt>Works in</dt>
          <dd>{s.regions === 'world' ? 'Most countries. What’s on it varies.' : s.regions.map((r) => REGIONS[r].label).join(', ')}</dd>
        </div>
        <div><dt>Listed under</dt><dd><Link to={browseHref({ kind: s.kind })} viewTransition>{KINDS[s.kind].label}</Link></dd></div>
        <div>
          <dt>Good for</dt>
          <dd className="tags">{s.tags.map((t) => <Link key={t} to={browseHref({ text: t })} viewTransition>{t}</Link>)}</dd>
        </div>
      </dl>

      <section className="group">
        <h2>If you like {s.name}</h2>
        <ul className="tiles tiles-four">
          {related(CATALOG, s, region).map((o) => <ServiceTile key={o.id} service={o} />)}
        </ul>
      </section>
    </div>
  );
}
