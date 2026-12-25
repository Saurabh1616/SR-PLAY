import { Link } from 'react-router';
import { PRICES, PRICE_ORDER } from '../data/labels.ts';
import { browseHref } from '../lib/query.ts';
import { useTitle } from '../lib/ui.ts';

const PRICE_NOTES = {
  free: 'Costs nothing. Expect adverts, or a library card for a few.',
  mixed: 'You can start without paying. Some of it sits behind a plan.',
  paid: 'You need a subscription, or you pay per title.',
} as const;

export function About() {
  useTitle('About');
  return (
    <div className="page about">
      <header className="page-head">
        <h1>About</h1>
        <p>SR PLAY is a hand-picked directory. It helps you find an official place to watch or read something, then gets out of the way.</p>
      </header>
      <section>
        <h2>What gets listed</h2>
        <p>
          A service has to own, license or publish what it shows, or be an app for media you already have. Sites that
          stream or copy work without permission aren’t listed.
        </p>
      </section>
      <section>
        <h2>What the colours mean</h2>
        <ul className="price-key">
          {PRICE_ORDER.map((p) => (
            <li key={p} data-price={p}>
              <Link to={browseHref({ price: p })} viewTransition>{PRICES[p].label}</Link>
              <span>{PRICE_NOTES[p]}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Countries</h2>
        <p>
          You can filter by India, the US and the UK. Pick your country at the top of any page and it’s remembered. Rights change
          often, so check the service itself before you pay.
        </p>
      </section>
      <section>
        <h2>Your data</h2>
        <p>
          Your saved list, recent services and country stay in this browser. The site counts visits and uses Vercel’s
          analytics, and neither is linked to your saved list.
        </p>
      </section>
      <section>
        <h2>Keyboard</h2>
        <dl className="keys">
          <div><dt><kbd>/</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd></dt><dd>Search from anywhere</dd></div>
          <div><dt><kbd>S</kbd></dt><dd>Save or remove the service you’re viewing</dd></div>
          <div><dt><kbd>Esc</kbd></dt><dd>Close search</dd></div>
        </dl>
      </section>
      <section>
        <h2>Something missing or wrong?</h2>
        <p>
          <a href="https://github.com/Saurabh1616/SR-PLAY/issues" target="_blank" rel="noopener noreferrer">Open an issue on GitHub</a>{' '}
          with a link to the service.
        </p>
      </section>
    </div>
  );
}
