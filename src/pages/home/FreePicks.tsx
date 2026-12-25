import { getService } from '../../data/catalog.ts';
import { REGIONS } from '../../data/labels.ts';
import { inRegion } from '../../lib/query.ts';
import { useStore } from '../../lib/store.ts';
import { ServiceTile } from '../../components/ServiceTile.tsx';

/** In order of preference; the first eight that work in your region are shown. */
const PICKS = [
  'nfb', 'museindia', 'nasaplus', 'mxplayer', 'tubi', 'itsanime', 'iplayer', 'archive', 'kanopy', 'libby', 'dcm',
  'redbull', 'gundaminfo', 'olympics', 'aljazeera',
];

export function FreePicks() {
  const region = useStore((s) => s.region);
  const picks = PICKS.map((id) => getService(id)!).filter((s) => inRegion(s, region)).slice(0, 8);
  return (
    <section className="picks">
      <div className="picks-head">
        <h2>Start here if you’d rather not pay</h2>
        <p>Our pick of the free ones{region ? ` that work in ${REGIONS[region].phrase}` : ''}.</p>
      </div>
      <ul className="picks-row" tabIndex={0} aria-label="Free picks, scrolls sideways">
        {picks.map((s) => <ServiceTile key={s.id} service={s} />)}
      </ul>
    </section>
  );
}
