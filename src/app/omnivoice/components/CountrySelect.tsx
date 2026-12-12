'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { COUNTRIES, Country, flagOf } from '../data/countries';

/** True when this browser draws country flag emoji as flags (Windows does not). */
function drawsFlags() {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (!x) return true;
    x.textBaseline = 'top';
    x.font = '32px sans-serif';
    x.fillText(flagOf('IN'), 0, 0);
    const d = x.getImageData(0, 0, 40, 40).data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 200 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 60) return true;
    }
    return false;
  } catch {
    return true;
  }
}

interface Props {
  iso: string;
  onChange: (country: Country) => void;
  onBlur?: () => void;
  invalid?: boolean;
  describedBy?: string;
}

export default function CountrySelect({ iso, onChange, onBlur, invalid, describedBy }: Props) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [polyfill, setPolyfill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const onBlurRef = useRef(onBlur);
  onBlurRef.current = onBlur;
  const close = useCallback((refocus: boolean) => {
    setOpen(false);
    setQuery('');
    if (refocus) button.current?.focus();
    onBlurRef.current?.();
  }, []);

  const current = COUNTRIES.find((c) => c.iso === iso) ?? COUNTRIES[0];
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q || c.dial.slice(1).startsWith(q));
  }, [query]);

  // the flag font is only used (and downloaded) where the browser cannot draw flags itself
  useEffect(() => { setPolyfill(!drawsFlags()); }, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) close(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const i = Math.max(0, COUNTRIES.findIndex((c) => c.iso === iso));
    setActive(i);
    requestAnimationFrame(() => list.current?.children[i]?.scrollIntoView({ block: 'center' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => { list.current?.children[active]?.scrollIntoView({ block: 'nearest' }); }, [active]);

  const pick = (c: Country) => { onChange(c); close(true); };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(shown.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(shown.length - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (shown[active]) pick(shown[active]); }
    else if (e.key === 'Tab') close(false);
  };

  return (
    <div ref={root} className={`ov-cc${polyfill ? ' is-polyfill' : ''}`}>
      <button ref={button} type="button" className="ov-cc-btn" aria-haspopup="listbox" aria-expanded={open}
        aria-label={`Country code: ${current.name} ${current.dial}`} data-invalid={invalid || undefined} aria-describedby={describedBy}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}>
        <span className="ov-flag" aria-hidden="true">{flagOf(current.iso)}</span>
        <span className="ov-cc-dial">{current.dial}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
      {open && (
        <div className="ov-cc-pop" onKeyDown={onKey}>
          <input ref={search} type="search" className="ov-cc-search" placeholder="Search country or code" autoComplete="off"
            aria-label="Search countries" role="combobox" aria-expanded="true" aria-controls={`${uid}-list`}
            aria-activedescendant={shown[active] ? `${uid}-${shown[active].iso}` : undefined}
            value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }} />
          <ul ref={list} id={`${uid}-list`} role="listbox" aria-label="Countries">
            {shown.map((c, i) => (
              <li key={c.iso} id={`${uid}-${c.iso}`} role="option" aria-selected={c.iso === iso} className={i === active ? 'is-active' : undefined}
                onPointerMove={() => setActive(i)} onClick={() => pick(c)}>
                <span className="ov-flag" aria-hidden="true">{flagOf(c.iso)}</span>
                <span className="ov-cc-name">{c.name}</span>
                <span className="ov-cc-code">{c.dial}</span>
              </li>
            ))}
            {!shown.length && <li className="ov-cc-none" role="presentation">No country found</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
