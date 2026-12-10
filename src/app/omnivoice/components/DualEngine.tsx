'use client';

import React, { useRef, useState } from 'react';
import { LANES, Lane } from '../data/content';
import { useInView } from '../hooks';
import { Count } from './ui';

function Diagram({ id }: { id: Lane['id'] }) {
  if (id === 'inbound') {
    return (
      <svg viewBox="0 0 320 150" aria-hidden="true">
        {[12, 33, 54, 75, 96, 117, 138].map((y, i) => (
          <path key={y} className="ov-draw" pathLength={1} style={{ transitionDelay: `${i * 80}ms` }} d={`M8 ${y} C130 ${y} 160 75 262 75`} />
        ))}
        <circle cx="284" cy="75" r="22" className="ov-node" />
        <path className="ov-node-wave" d="M272 75q3-9 6 0t6 0 6 0 6 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true">
      <rect x="8" y="52" width="76" height="46" rx="10" className="ov-node" />
      <text x="46" y="80" textAnchor="middle">New lead</text>
      <path className="ov-draw" pathLength={1} d="M84 75 C130 75 130 28 180 28 S235 75 262 75" />
      <circle cx="284" cy="75" r="22" className="ov-node ov-ping" />
      <path className="ov-node-wave" d="M277 68c0 9 5 14 14 14l1-5-5-2-2 2c-3-1-4-3-5-5l2-2-2-4z" />
    </svg>
  );
}

export default function DualEngine() {
  const ref = useRef<HTMLDivElement>(null);
  const drawn = useInView(ref, { once: true, threshold: 0.25 });
  const [open, setOpen] = useState<Lane['id'] | null>(null);

  return (
    <section className="ov-section" id="engine" aria-labelledby="ov-engine-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">One platform, two engines</p>
          <h2 id="ov-engine-title">Answer every call. Call every lead.</h2>
        </div>
        <div ref={ref} className={`ov-lanes ${drawn ? 'is-drawn' : ''}`}>
          {LANES.map((lane) => (
            <div key={lane.id} className={`ov-card ov-lane lane-${lane.id} ${open === lane.id ? 'is-open' : ''}`}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(lane.id); }}
              onPointerLeave={(e) => { if (e.pointerType === 'mouse') setOpen(null); }}>
              <h3>{lane.name}</h3>
              <Diagram id={lane.id} />
              <p className="ov-lane-count">
                <strong><Count to={lane.count} /> {lane.unit}</strong> <span>{lane.caption}</span>
              </p>
              <button type="button" className="ov-lane-toggle" aria-expanded={open === lane.id} aria-controls={`ov-lane-${lane.id}`}
                onClick={() => setOpen(open === lane.id ? null : lane.id)}>
                What it does <span aria-hidden="true">{open === lane.id ? '−' : '+'}</span>
              </button>
              <div id={`ov-lane-${lane.id}`} className="ov-collapse">
                <ul>{lane.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            </div>
          ))}
        </div>
        <svg className={`ov-feed ${drawn ? 'is-drawn' : ''}`} viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
          <path className="ov-draw ov-blue-stroke" pathLength={1} d="M100 0 C100 40 200 20 200 60" />
          <path className="ov-draw" pathLength={1} d="M300 0 C300 40 200 20 200 60" />
        </svg>
        <div className="ov-card ov-crm-block">
          <strong>CRM</strong>
          <span>10+ customer details saved from every call</span>
        </div>
      </div>
    </section>
  );
}
