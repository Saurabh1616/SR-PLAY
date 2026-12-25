import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { countVisit } from '../lib/visits.ts';

let counted: Promise<number | null> | null = null;

export function Footer() {
  const [visits, setVisits] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    counted ??= countVisit();
    void counted.then((n) => live && setVisits(n));
    return () => void (live = false);
  }, []);
  return (
    <footer className="footer">
      <p>
        SR PLAY links to services that own or license what they show. It hosts nothing itself and isn’t affiliated with
        any of them.
      </p>
      <nav aria-label="Footer">
        <Link to="/browse" viewTransition>Browse</Link>
        <Link to="/about" viewTransition>About</Link>
        <a href="https://github.com/Saurabh1616" target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
      {visits !== null && <p className="visits">{visits.toLocaleString()} visits so far</p>}
    </footer>
  );
}
