import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CornerDownLeft, Search } from 'lucide-react';
import { useNavigate } from 'react-router';
import { CATALOG, getService } from '../data/catalog.ts';
import { KINDS, KIND_ORDER, PRICES, PRICE_ORDER } from '../data/labels.ts';
import type { Price } from '../data/types.ts';
import { browseHref, filterServices, inRegion, NO_FILTERS } from '../lib/query.ts';
import { useStore } from '../lib/store.ts';
import { isTyping, setPalette, usePaletteOpen } from '../lib/ui.ts';

interface Item {
  key: string;
  label: string;
  hint: string;
  price?: Price;
  to: string;
}

const PLACES: Item[] = [
  ...KIND_ORDER.map((k) => ({ key: k, label: KINDS[k].label, hint: 'Category', to: browseHref({ kind: k }) })),
  ...PRICE_ORDER.map((p) => ({ key: p, label: `${PRICES[p].label} services`, hint: 'Price', to: browseHref({ price: p }) })),
  { key: 'saved', label: 'Saved', hint: 'Page', to: '/saved' },
  { key: 'about', label: 'About', hint: 'Page', to: '/about' },
];

export function Palette() {
  const open = usePaletteOpen();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);
  const recent = useStore((s) => s.recent);
  const region = useStore((s) => s.region);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const slash = e.key === '/' && !isTyping(e.target) && !e.ctrlKey && !e.metaKey && !e.altKey;
      const k = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (!slash && !k) return;
      e.preventDefault();
      setPalette(true);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const el = dialog.current!;
    if (open && !el.open) {
      setText('');
      setActive(0);
      el.showModal();
    } else if (!open && el.open) el.close();
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const q = text.trim().toLowerCase();
    // Search looks everywhere; services outside the chosen region say so.
    const hits = q
      ? filterServices(CATALOG, { ...NO_FILTERS, text }).slice(0, 8)
      : recent.slice(0, 4).map((id) => getService(id)!);
    const places = q ? PLACES.filter((p) => p.label.toLowerCase().includes(q)) : PLACES.slice(0, 5);
    return [
      ...hits.map((s) => ({
        key: s.id,
        label: s.name,
        hint: !q ? 'Opened recently' : inRegion(s, region) ? KINDS[s.kind].label : 'Not in your region',
        price: s.price,
        to: `/service/${s.id}`,
      })),
      ...places,
    ];
  }, [text, recent, region]);

  const go = (item: Item | undefined) => {
    if (!item) return;
    setPalette(false);
    navigate(item.to, { viewTransition: true });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const next = (active + step + items.length) % Math.max(1, items.length);
      setActive(next);
      document.getElementById(`palette-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(items[active]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Search"
      onClose={() => setPalette(false)}
      onClick={(e) => e.target === e.currentTarget && setPalette(false)}
    >
      <div className="palette-body" onKeyDown={onKeyDown}>
        <div className="palette-input">
          <Search size={20} aria-hidden="true" />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={items.length ? `palette-${active}` : undefined}
            aria-label="Search services, languages and genres"
            placeholder="Try cricket, Tamil or arthouse"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            value={text}
            onChange={(e) => { setText(e.target.value); setActive(0); }}
          />
          <button type="button" className="palette-close" onClick={() => setPalette(false)}>Close</button>
        </div>
        <ul id="palette-list" role="listbox" aria-label="Results">
          {items.map((item, i) => (
            <li
              key={item.key}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === active}
              data-price={item.price}
              onPointerMove={() => i !== active && setActive(i)}
              onClick={() => go(item)}
            >
              <span className="swatch" aria-hidden="true" />
              <span>{item.label}</span>
              <span className="hint">{item.hint}</span>
              <CornerDownLeft size={14} aria-hidden="true" />
            </li>
          ))}
        </ul>
        {items.length === 0 && (
          <p className="palette-empty">Nothing matches “{text}”. Try a genre, a language or part of a name.</p>
        )}
      </div>
    </dialog>
  );
}
