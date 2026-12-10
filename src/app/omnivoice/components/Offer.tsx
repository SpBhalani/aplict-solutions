'use client';

import React, { useRef } from 'react';
import { OFFER } from '../data/content';
import { useInView } from '../hooks';
import OvIcon from '../assets/icons';
import { Tilt } from './ui';

function Ring({ value, unit }: { value: string; unit: string }) {
  return (
    <div className="ov-offer-ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" className="ov-ring-track" />
        <circle cx="50" cy="50" r="44" className="ov-draw ov-ring-draw" pathLength={1} />
      </svg>
      <span><strong>{value}</strong>{unit}</span>
    </div>
  );
}

export default function Offer() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, threshold: 0.3 });
  return (
    <section className="ov-section ov-tint" aria-labelledby="ov-offer-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">What you get</p>
          <h2 id="ov-offer-title">{OFFER.title}</h2>
          <p className="ov-lead">{OFFER.sub}</p>
        </div>
        <div ref={ref} className={`ov-three ${inView ? 'is-drawn' : ''}`}>
          <Tilt>
            <div className="ov-rings"><Ring value="15" unit="days" /><Ring value="1,500" unit="minutes" /></div>
            <h3>Of live usage, whichever comes first</h3>
          </Tilt>
          <Tilt>
            <span className="ov-big-icon"><OvIcon name="compose" size={44} /></span>
            <h3>{OFFER.build.title}</h3><p>{OFFER.build.text}</p>
          </Tilt>
          <Tilt>
            <span className="ov-big-icon"><OvIcon name="help" size={44} /></span>
            <h3>{OFFER.setup.title}</h3><p>{OFFER.setup.text}</p>
          </Tilt>
        </div>
        <div className={`ov-arc ${inView ? 'is-drawn' : ''}`}>
          <svg viewBox="0 0 200 50" aria-hidden="true"><path className="ov-draw" pathLength={1} d="M5 5 Q100 70 195 5" /></svg>
          <p>{OFFER.slots}</p>
        </div>
      </div>
    </section>
  );
}
