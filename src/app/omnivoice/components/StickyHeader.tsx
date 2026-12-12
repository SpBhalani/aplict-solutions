'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { HEAD, clamp, onScrollFrame } from '../hooks';
import { track } from '../hooks/track';
import { scrollToId } from './scrollToId';

const NAV = [
  { id: 'inbound-crisis', label: 'The problem' },
  { id: 'engine', label: 'How it works' },
  { id: 'call-flow', label: 'Live call' },
  { id: 'plans', label: 'Beta plans' },
  { id: 'faq', label: 'FAQ' },
];

export default function StickyHeader() {
  const [state, setState] = useState({ scrolled: false, active: '' });
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => onScrollFrame(() => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.current?.style.setProperty('--read', String(clamp(window.scrollY / Math.max(1, max))));
    let active = '';
    NAV.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= HEAD + window.innerHeight * 0.35) active = id;
    });
    const scrolled = window.scrollY > 16;
    setState((s) => (s.scrolled === scrolled && s.active === active ? s : { scrolled, active }));
  }), []);

  const go = (id: string) => { setOpen(false); scrollToId(id); };

  return (
    <header ref={bar} className={`ov-header ${state.scrolled || open ? 'is-solid' : ''}`}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false); }}>
      <div className="ov-header-row">
        <Link href="/" aria-label="Aplict Solutions home" className="ov-logo">
          <Image src="/logo-light.png" alt="" fill sizes="140px" />
        </Link>
        <nav aria-label="Page sections" id="ov-nav" className={open ? 'is-open' : ''}>
          {NAV.map((n) => (
            <button key={n.id} type="button" aria-current={state.active === n.id ? 'true' : undefined} onClick={() => go(n.id)}>{n.label}</button>
          ))}
        </nav>
        <button type="button" className="ov-btn ov-btn-primary ov-btn-small ov-btn-join" onClick={() => { track('omnivoice_apply_click', { place: 'header' }); go('apply'); }}>
          Join<span className="ov-wide">&nbsp;the Beta</span>
        </button>
        <button type="button" className="ov-menu" aria-expanded={open} aria-controls="ov-nav" aria-label="Sections menu" onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
            <path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
          </svg>
        </button>
      </div>
      <i className="ov-progress" aria-hidden="true" />
    </header>
  );
}
