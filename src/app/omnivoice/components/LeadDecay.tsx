'use client';

import React, { useRef, useState } from 'react';
import { LEAD } from '../data/content';
import { clamp } from '../hooks';
import { PinnedScene } from './ui';

// Schematic positions only: the axis is not to scale and no decay curve is implied.
const FIVE = 0.4;
const ROWS = 40;
const WARM = new Set([4, 17, 26, 33]); // 36 of 40 = 90% grey
// scattered order in which the other leads go cold
const ORDER = Array.from({ length: ROWS }, (_, i) => (i * 17 + 5) % ROWS).filter((i) => !WARM.has(i));

export default function LeadDecay() {
  const [p, setP] = useState(0);
  const [manual, setManual] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const pos = manual ?? clamp(p / 0.85);
  // illustration: leads turn grey as the marker moves, ending at 36 of 40 (90%)
  const cold = Math.round(pos * (ROWS - WARM.size));
  const tone = pos < FIVE - 0.02 ? 'green' : pos < 0.72 ? 'amber' : 'grey';
  const valueText = pos <= 0.02 ? '0 min' : Math.abs(pos - FIVE) < 0.03 ? `5 min, ${LEAD.window}`
    : pos >= 0.98 ? `42 hours, ${LEAD.average}` : pos < FIVE ? 'between 0 and 5 minutes' : 'between 5 minutes and 42 hours';

  const fromPointer = (e: React.PointerEvent) => {
    const r = track.current?.getBoundingClientRect();
    if (r) setManual(clamp((e.clientX - r.left) / r.width));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const stops = [0, FIVE, 1];
    let next: number | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = stops.find((s) => s > pos + 0.01) ?? 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = [...stops].reverse().find((s) => s < pos - 0.01) ?? 0;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 1;
    if (next === undefined) return;
    e.preventDefault();
    setManual(next);
  };

  return (
    <PinnedScene id="lead-decay" labelledBy="ov-lead-title" length={220} onProgress={setP} className="ov-cold">
      <div className="ov-wrap">
        <p className="ov-kicker">{LEAD.kicker}</p>
        <h2 id="ov-lead-title">{LEAD.title}</h2>
        <div className="ov-card ov-timeline">
          <div ref={track} className="ov-track"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); }}
            onPointerMove={(e) => { if (e.buttons) fromPointer(e); }}>
            <span className="ov-track-line" />
            {[0, FIVE, 1].map((s) => <span key={s} className="ov-tick" style={{ left: `${s * 100}%` }} />)}
            <div className={`ov-marker tone-${tone}`} style={{ left: `${pos * 100}%` }} role="slider" tabIndex={0}
              aria-label="Lead age" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos * 100)}
              aria-valuetext={valueText} onKeyDown={onKey} />
          </div>
          <ul className="ov-track-labels">
            <li><b>0 min</b><span>{LEAD.start}</span></li>
            <li style={{ left: `${FIVE * 100}%` }}><b>5 min</b><span>{LEAD.window}</span></li>
            <li><b>42 hours</b><span>{LEAD.average}</span></li>
          </ul>
        </div>
        <p className="ov-cold-count" aria-hidden="true"><strong>{cold}</strong> of {ROWS} leads never contacted</p>
        <div className="ov-crm-grid" role="img" aria-label="Illustration: 40 CRM leads, of which 36 are never contacted">
          {Array.from({ length: ROWS }, (_, i) => {
            const rank = ORDER.indexOf(i);
            return <span key={i} className={rank >= 0 && rank < cold ? 'is-cold' : ''}><i /><i /></span>;
          })}
        </div>
        <p className="ov-lead">{LEAD.crm}</p>
        <p className="ov-source">{LEAD.source}</p>
      </div>
    </PinnedScene>
  );
}
