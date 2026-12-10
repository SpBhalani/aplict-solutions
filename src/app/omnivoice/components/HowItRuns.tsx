'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FORK, STEPS } from '../data/content';
import { onScrollFrame, clamp, useReducedMotion } from '../hooks';

export default function HowItRuns() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [p, setP] = useState(0);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    if (reduced) return;
    return onScrollFrame(() => {
      const r = ref.current?.getBoundingClientRect();
      if (r) setP(Math.round(clamp((window.innerHeight * 0.8 - r.top) / r.height) * 50) / 50);
    });
  }, [reduced]);
  const progress = reduced ? 1 : p;

  return (
    <section className="ov-section ov-tint" aria-labelledby="ov-how-title">
      <div className="ov-wrap ov-narrow">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Five steps</p>
          <h2 id="ov-how-title">How the beta runs</h2>
          <p className="ov-lead">Tap a step to see who does what.</p>
        </div>
        <div ref={ref} className="ov-path">
          <span className="ov-path-line" aria-hidden="true"><i style={{ transform: `scaleY(${progress})` }} /></span>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.title} className={progress >= i / STEPS.length ? 'is-lit' : ''}>
                <button type="button" aria-expanded={open === i} aria-controls={`ov-step-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  <span className="ov-step-num">{i + 1}</span>{s.title}{i === 4 && ' (15 days)'}
                </button>
                <div id={`ov-step-${i}`} className="ov-step-detail" hidden={open !== i}>
                  <p><b>You</b>{s.you}</p>
                  <p><b>We</b>{s.we}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className={`ov-fork ${progress > 0.9 ? 'is-drawn' : ''}`}>
          <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
            <path className="ov-draw" pathLength={1} d="M200 0 C200 40 100 20 100 60" />
            <path className="ov-draw ov-grey-stroke" pathLength={1} d="M200 0 C200 40 300 20 300 60" />
          </svg>
          <p className="ov-card is-stay">{FORK.stay}</p>
          <p className="ov-card">{FORK.leave}</p>
        </div>
      </div>
    </section>
  );
}
