import { Share2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { getService, resolveIds } from '../data/catalog.ts';
import { store, useStore } from '../lib/store.ts';
import { share, toast, useTitle } from '../lib/ui.ts';
import { ServiceTile } from '../components/ServiceTile.tsx';

export function Saved() {
  const [params] = useSearchParams();
  const shared = resolveIds((params.get('list') ?? '').split(','));
  return shared.length > 0 ? <SharedList ids={shared} /> : <MyList />;
}

const Tiles = ({ ids }: { ids: string[] }) => (
  <ul className="tiles">{ids.map((id) => <ServiceTile key={id} service={getService(id)!} />)}</ul>
);

const plural = (n: number) => `${n} ${n === 1 ? 'service' : 'services'}`;

function MyList() {
  useTitle('Saved');
  const saved = useStore((s) => s.saved);
  const recent = useStore((s) => s.recent);
  return (
    <div className="page">
      <header className="page-head">
        <h1>Saved</h1>
        {saved.length > 0 && (
          <>
            <p>{plural(saved.length)}, kept in this browser only.</p>
            <button type="button" className="btn btn-quiet" onClick={() => share('My SR PLAY list', `/saved?list=${saved.join(',')}`)}>
              <Share2 size={17} aria-hidden="true" />Share this list
            </button>
          </>
        )}
      </header>
      {saved.length > 0 ? <Tiles ids={saved} /> : (
        <div className="empty">
          <div className="empty-panels" aria-hidden="true"><i /><i /><i /></div>
          <h2>Nothing saved yet</h2>
          <p>Use the bookmark on any service to keep it here. You can share the list as a link.</p>
          <Link to="/browse" viewTransition className="btn btn-main">Browse services</Link>
        </div>
      )}
      {recent.length > 0 && (
        <section className="group">
          <div className="group-head">
            <h2>Opened recently</h2>
            <button type="button" className="text-btn" onClick={store.clearRecent}>Clear</button>
          </div>
          <Tiles ids={recent} />
        </section>
      )}
    </div>
  );
}

function SharedList({ ids }: { ids: string[] }) {
  useTitle('Shared list');
  const saved = useStore((s) => s.saved);
  const fresh = ids.filter((id) => !saved.includes(id));
  const saveAll = () => {
    const before = store.get().saved;
    store.addSaved(ids);
    toast(`${plural(fresh.length)} saved`, { label: 'Undo', run: () => store.setSaved(before) });
  };
  return (
    <div className="page">
      <header className="page-head">
        <h1>Shared list</h1>
        <p>Someone sent you {plural(ids.length)}.</p>
        {fresh.length > 0
          ? <button type="button" className="btn btn-main" onClick={saveAll}>Save {fresh.length === ids.length ? 'all' : `the ${fresh.length} new`}</button>
          : <Link to="/saved" viewTransition className="btn btn-quiet">All saved. See your list</Link>}
      </header>
      <Tiles ids={ids} />
    </div>
  );
}
