'use client';

import React, { useState } from 'react';
import { CRISIS } from '../data/content';
import OvIcon from '../assets/icons';
import { clamp } from '../hooks';
import { Count, PinnedScene } from './ui';

const CALLERS = 10;
const DESKS = 20;
const EMPTY = new Set([1, 3, 6, 8, 10, 13, 15, 16, 19]); // 9 of 20 = 45%

export default function Crisis() {
  const [p, setP] = useState(0);
  const fill = clamp(p / 0.8);
  const seconds = Math.round(fill * 52);
  const tone = fill < 0.45 ? 'green' : fill < 0.8 ? 'amber' : 'red';
  const gone = Math.round(fill * (CALLERS / 2));

  return (
    <PinnedScene id="inbound-crisis" labelledBy="ov-crisis-title" length={260} onProgress={setP} className="ov-cold">
      <div className="ov-wrap">
        <p className="ov-kicker">{CRISIS.kicker}</p>
        <h2 id="ov-crisis-title">{CRISIS.title}</h2>
        <div className="ov-crisis-grid">
          <div className="ov-card ov-callline">
            <div className={`ov-vline tone-${tone}`} aria-hidden="true"><i style={{ transform: `scaleY(${fill})` }} /></div>
            <div className="ov-callers" aria-hidden="true">
              {Array.from({ length: CALLERS }, (_, i) => (
                <span key={i} className={i % 2 === 1 && (i - 1) / 2 < gone ? 'is-gone' : ''}><OvIcon name="person" size={28} /></span>
              ))}
            </div>
            <div className="ov-stat">
              <h3>{CRISIS.hangup.heading}</h3>
              <strong className={`ov-num tone-${tone}`}>{seconds}{CRISIS.hangup.unit}</strong>
              <p>{CRISIS.hangup.text}</p>
            </div>
          </div>
          <div className="ov-card">
            <h3>{CRISIS.turnover.heading}</h3>
            <div className="ov-desks" role="img" aria-label="20 agent desks, 9 of them empty">
              {Array.from({ length: DESKS }, (_, i) => {
                const empty = EMPTY.has(i) && p > 0.15 + [...EMPTY].indexOf(i) * 0.07;
                return (
                  <svg key={i} viewBox="0 0 32 32" className={empty ? 'is-empty' : ''} aria-hidden="true">
                    <path d="M3 22h26M6 22v7M26 22v7" />
                    <g className="ov-agent"><circle cx="16" cy="9" r="4" /><path d="M8 21c0-9 16-9 16 0" /></g>
                  </svg>
                );
              })}
            </div>
            <div className="ov-stat">
              <strong className="ov-red"><Count to={CRISIS.turnover.value} suffix={CRISIS.turnover.unit} /></strong>
              <p className="ov-strong-text">{CRISIS.turnover.text}</p>
              <p>{CRISIS.turnover.detail}</p>
            </div>
          </div>
        </div>
      </div>
    </PinnedScene>
  );
}
