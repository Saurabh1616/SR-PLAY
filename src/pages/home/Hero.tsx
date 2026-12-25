import { useLayoutEffect, useRef, type RefObject } from 'react';
import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router';
import { CATALOG } from '../../data/catalog.ts';
import { PRICES, PRICE_ORDER } from '../../data/labels.ts';
import { browseHref } from '../../lib/query.ts';
import { gsap, prefersStill, scrollToId, useMagnetic } from '../../lib/motion.ts';
import { useStageStatus } from '../../scene/stage.ts';
import { FlatPlay } from '../../components/FlatPlay.tsx';

const LINES = ['There’s a', 'legal stream', 'for that.'];

export function Hero({ box }: { box: RefObject<HTMLDivElement | null> }) {
  const root = useRef<HTMLElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const status = useStageStatus();
  useMagnetic(cta);

  useLayoutEffect(() => {
    if (prefersStill()) return;
    const delay = document.documentElement.classList.contains('intro') ? 1.25 : 0.1;
    const ctx = gsap.context(() => {
      // Each line opens out to its full width, like a lens being unsqueezed.
      gsap.from('.hero-line > span', {
        yPercent: 105, fontStretch: '50%', duration: 1.15, ease: 'expo.out', stagger: 0.09, delay, clearProps: 'all',
      });
      gsap.from('.hero-rest', { y: 34, duration: 0.9, ease: 'expo.out', delay: delay + 0.15, clearProps: 'all' });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="hero" data-stage-area>
      <div className="hero-copy">
        <h1>
          {LINES.map((l) => (
            <span className="hero-line" key={l}><span>{l} </span></span>
          ))}
        </h1>
        <div className="hero-rest">
          <p>
            {CATALOG.length} official places to watch films, anime and sport, or read manga. Say what you’re in the mood
            for and see which ones work where you live.
          </p>
          <div className="actions">
            <a ref={cta} href="#find" className="btn btn-main" onClick={(e) => { e.preventDefault(); scrollToId('find'); }}>
              Find something to watch
              <span className="btn-icon"><ArrowDown size={18} aria-hidden="true" /></span>
            </a>
            <Link to="/browse" viewTransition className="btn btn-quiet">Browse all {CATALOG.length}</Link>
          </div>
        </div>
      </div>
      <div ref={box} className="hero-box">{status !== 'live' && <FlatPlay />}</div>
      <ul className="legend" aria-label="What the colours mean">
        {PRICE_ORDER.map((p) => (
          <li key={p}>
            <Link to={browseHref({ price: p })} viewTransition data-price={p}>
              <span className="swatch" aria-hidden="true" />
              {CATALOG.filter((s) => s.price === p).length} {PRICES[p].label.toLowerCase()}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
