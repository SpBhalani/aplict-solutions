'use client';

import React, { Component, ReactNode, useEffect, useRef, useState } from 'react';
import { PRICE_DISCLAIMER } from '../data/content';
import { HEAD, onScrollFrame, sceneProgress, useCountUp, useInView, useReducedMotion } from '../hooks';

export class SceneBoundary extends Component<{ children: ReactNode; label: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="ov-section">
        <svg viewBox="0 0 600 80" width="100%" height="80" role="img" aria-label={this.props.label}>
          <path d="M0 40 Q75 5 150 40 T300 40 T450 40 T600 40" fill="none" stroke="#65DD93" strokeWidth="2" />
        </svg>
        <p className="ov-center ov-muted">{this.props.label}</p>
      </section>
    );
  }
}

export const PriceNote = () => <p className="ov-price-note">{PRICE_DISCLAIMER}</p>;

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  return (
    <div ref={ref} className={`ov-reveal ${inView ? 'is-in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function Count({ to, suffix = '', prefix = '' }: { to: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const value = useCountUp(to, inView);
  return (
    <span ref={ref} className="ov-num">
      <span aria-hidden="true">{prefix}{value.toLocaleString('en-IN')}{suffix}</span>
      <span className="ov-sr">{prefix}{to.toLocaleString('en-IN')}{suffix}</span>
    </span>
  );
}

/** Card with a gentle pointer tilt and glow (fine pointers only). */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
  };
  return (
    <div ref={ref} className={`ov-card ov-tilt ${className}`} onPointerMove={move}
      onPointerLeave={() => { if (ref.current) ref.current.style.transform = ''; }}>
      {children}
    </div>
  );
}

/**
 * Sticky, scroll-scrubbed scene. Falls back to normal flow when the content does not fit
 * the viewport or the visitor prefers reduced motion.
 */
export function PinnedScene({ id, length = 240, className = '', labelledBy, onProgress, children }: {
  id: string; length?: number; className?: string; labelledBy: string;
  onProgress: (p: number) => void; children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [fits, setFits] = useState(true);
  const cb = useRef(onProgress);
  useEffect(() => { cb.current = onProgress; });

  useEffect(() => {
    const content = inner.current;
    if (!content) return;
    const check = () => setFits(content.offsetHeight <= window.innerHeight - HEAD);
    const ro = new ResizeObserver(check);
    ro.observe(content);
    window.addEventListener('resize', check);
    return () => { ro.disconnect(); window.removeEventListener('resize', check); };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) { cb.current(1); return; }
    let last = -1;
    return onScrollFrame(() => {
      const p = Math.round(sceneProgress(el) * 500) / 500;
      if (p === last) return;
      last = p;
      el.style.setProperty('--p', String(p));
      cb.current(p);
    });
  }, [reduced, fits]);

  const pinned = fits && !reduced;
  return (
    <section ref={ref} id={id} aria-labelledby={labelledBy} data-pinned={pinned}
      className={`ov-scene ${pinned ? '' : 'is-flow'} ${className}`} style={{ '--len': `${length}vh` } as React.CSSProperties}>
      <div className="ov-sticky"><div ref={inner} className="ov-scene-inner">{children}</div></div>
    </section>
  );
}
