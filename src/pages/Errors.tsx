import { Link } from 'react-router';
import { setPalette, useTitle } from '../lib/ui.ts';

export function NotFound() {
  useTitle('Page not found');
  return (
    <div className="page">
      <div className="empty">
        <div className="empty-panels" aria-hidden="true"><i /><i /><i /></div>
        <h1>There’s no page here</h1>
        <p>The link may be old, or the service may have been removed from the directory.</p>
        <div className="actions">
          <Link to="/browse" viewTransition className="btn btn-main">Browse services</Link>
          <button type="button" className="btn btn-quiet" onClick={() => setPalette(true)}>Search</button>
        </div>
      </div>
    </div>
  );
}

/** Last resort, outside the normal layout. */
export function Crash() {
  return (
    <main className="page">
      <div className="empty">
        <h1>This page stopped working</h1>
        <p>Your saved list is safe. Reloading usually fixes it.</p>
        <button type="button" className="btn btn-main" onClick={() => location.reload()}>Reload</button>
      </div>
    </main>
  );
}
