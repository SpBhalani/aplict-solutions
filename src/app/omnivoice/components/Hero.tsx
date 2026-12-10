'use client';

import React from 'react';
import { HERO } from '../data/content';
import { track } from '../hooks/track';
import { scrollToId } from './scrollToId';
import Wave from './Wave';

const R = 54;
const C = 2 * Math.PI * R;

export default function Hero() {
  return (
    <section className="ov-hero is-answered" aria-labelledby="ov-h1">
      <div className="ov-hero-warm" aria-hidden="true" />
      <div className="ov-hero-body">
        <div className="ov-hero-copy">
          <p className="ov-badge">{HERO.badge}</p>
          <h1 id="ov-h1">
            Callers on hold for <span className="ov-red">52 seconds</span>? Half are gone. OmniVoice{' '}
            <span className="ov-green">answers instantly</span>.
          </h1>
          <p className="ov-lead">{HERO.sub}</p>
          <ul className="ov-chips">{HERO.chips.map((c) => <li key={c}>{c}</li>)}</ul>
          <div className="ov-actions">
            <button type="button" className="ov-btn ov-btn-primary" onClick={() => { track('omnivoice_apply_click', { place: 'hero' }); scrollToId('apply'); }}>{HERO.apply}</button>
            <button type="button" className="ov-btn ov-btn-ghost" onClick={() => scrollToId('inbound-crisis')}>{HERO.ghost}</button>
          </div>
        </div>
        <div className="ov-ring" role="img" aria-label="Answered instantly: zero seconds on hold">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={R} className="ov-ring-track" />
            <circle cx="60" cy="60" r={R} className="ov-ring-fill" strokeDasharray={C} strokeDashoffset={0} />
          </svg>
          <div aria-hidden="true">
            <strong>0<small>s</small></strong>
            <span>ANSWERED INSTANTLY</span>
          </div>
        </div>
      </div>
      <Wave bend className="ov-hero-wave" state={() => ({ alive: 1 })} />
    </section>
  );
}
