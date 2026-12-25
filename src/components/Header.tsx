import { Bookmark, House, LayoutGrid, MapPin, Search } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import type { Region } from '../data/types.ts';
import { REGIONS, REGION_ORDER } from '../data/labels.ts';
import { store, useStore } from '../lib/store.ts';
import { setPalette } from '../lib/ui.ts';
import { Logo } from './Logo.tsx';

export function Header() {
  const saved = useStore((s) => s.saved.length);
  const region = useStore((s) => s.region);
  return (
    <>
      <header className="header">
        <Link to="/" viewTransition className="brand" aria-label="SR PLAY home">
          <Logo />
          <span>SR PLAY</span>
        </Link>
        <nav className="nav" aria-label="Main">
          <NavLink to="/browse" viewTransition>Browse</NavLink>
          <NavLink to="/saved" viewTransition>
            Saved{saved > 0 && <span className="count">{saved}</span>}
          </NavLink>
          <NavLink to="/about" viewTransition>About</NavLink>
        </nav>
        <div className="header-tools">
          <label className="region">
            <MapPin size={16} aria-hidden="true" />
            <span className="sr-only">Your region</span>
            <select value={region ?? ''} onChange={(e) => store.setRegion((e.target.value || null) as Region | null)}>
              <option value="">Anywhere</option>
              {REGION_ORDER.map((r) => (
                <option key={r} value={r}>{REGIONS[r].label}</option>
              ))}
            </select>
          </label>
          <button type="button" className="search-trigger" onClick={() => setPalette(true)} aria-keyshortcuts="/ Control+K">
            <Search size={16} aria-hidden="true" />
            <span>Search</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
        </div>
      </header>

      {/* Phones get their navigation where a thumb can reach it. */}
      <nav className="tabbar" aria-label="Main">
        <NavLink to="/" end viewTransition><House size={21} aria-hidden="true" />Home</NavLink>
        <NavLink to="/browse" viewTransition><LayoutGrid size={21} aria-hidden="true" />Browse</NavLink>
        <button type="button" onClick={() => setPalette(true)}><Search size={21} aria-hidden="true" />Search</button>
        <NavLink to="/saved" viewTransition>
          <Bookmark size={21} aria-hidden="true" />Saved{saved > 0 && <span className="count">{saved}</span>}
        </NavLink>
      </nav>
    </>
  );
}
