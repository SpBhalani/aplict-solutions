'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PROOF } from '../data/content';
import { CAMPAIGN_TABS, REENGAGE } from '../data/campaigns';
import { useInView } from '../hooks';
import SlidingTabs from './SlidingTabs';
import { Count, PriceNote, Reveal } from './ui';

const C = 2 * Math.PI * 44;
const BAR_COLOURS = ['#65DD93', '#5AA2FF', '#F7C948', '#9DB0CC', '#2F5AA0'];

/** True shortly after the panel first scrolls into view, so transitions always run. */
function useDrawn() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, threshold: 0.2 });
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, [inView]);
  return [ref, drawn] as const;
}

function Revival() {
  const [ref, drawn] = useDrawn();
  return (
    <>
      <p className="ov-center"><span className="ov-badge">{PROOF.label}</span></p>
      <div ref={ref} className={`ov-proof ${drawn ? 'is-drawn' : ''}`}>
        <div className="ov-funnel">
          <p><strong><Count to={PROOF.dials.value} suffix={PROOF.dials.suffix} /></strong> {PROOF.dials.label}</p>
          <svg viewBox="0 0 300 180" preserveAspectRatio="none" aria-hidden="true">
            <path className="ov-funnel-fill" d="M4 4H296L183 176H117Z" />
            <path className="ov-draw" pathLength={1} d="M4 4 117 176H183L296 4Z" />
            {[48, 92, 136].map((y) => <path key={y} className="ov-funnel-band" d={`M${4 + (y - 4) * 0.657} ${y}H${296 - (y - 4) * 0.657}`} />)}
          </svg>
          <p><strong className="ov-green"><Count to={PROOF.warm.value} suffix={PROOF.warm.suffix} /></strong> {PROOF.warm.label}</p>
        </div>
        <div className="ov-proof-stats">
          {PROOF.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 100} className="ov-card"><strong>{s.value}</strong><span>{s.label}</span></Reveal>
          ))}
          <div className="ov-card ov-trust">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" className="ov-ring-track" />
              <circle cx="50" cy="50" r="44" className="ov-ring-fill ov-ring-anim" strokeDasharray={C}
                strokeDashoffset={drawn ? C * (1 - PROOF.trust.value / 100) : C} />
            </svg>
            <div><strong><Count to={PROOF.trust.value} suffix="%" /></strong><span>{PROOF.trust.label}</span></div>
          </div>
        </div>
      </div>
      <p className="ov-source ov-center">{PROOF.caveat}</p>
    </>
  );
}

function Reengage() {
  const [ref, drawn] = useDrawn();
  const top = REENGAGE.funnel[0].value;
  return (
    <>
      <p className="ov-center"><span className="ov-badge">{REENGAGE.label}</span></p>
      <p className="ov-lead ov-center ov-intro">{REENGAGE.intro}</p>
      <div ref={ref} className={`ov-reeng ${drawn ? 'is-drawn' : ''}`}>
        <div className="ov-card ov-funnel-bars">
          {REENGAGE.funnel.map((row, i) => (
            <div key={row.label} className="ov-fbar">
              <p><strong><Count to={row.shown} suffix={row.suffix} prefix={row.prefix} /></strong> {row.label}</p>
              <i style={{ width: `${Math.max(4, (row.value / top) * 100)}%`, transitionDelay: `${i * 160}ms` }} />
            </div>
          ))}
        </div>
        <div className="ov-tiles">
          {REENGAGE.tiles.map((t, i) => (
            <Reveal key={t.label} delay={(i % 4) * 80} className="ov-card"><strong>{t.value}</strong><span>{t.label}</span></Reveal>
          ))}
        </div>
        <div className="ov-reeng-pair">
          <div className="ov-card">
            <h3>{REENGAGE.sources.title}</h3>
            <div className="ov-stack" role="img" aria-label={REENGAGE.sources.parts.map((p) => `${p.label}: ${p.shown}`).join(', ')}>
              {REENGAGE.sources.parts.map((p, i) => (
                <i key={p.label} style={{ flexGrow: p.weight, background: BAR_COLOURS[i], transitionDelay: `${i * 120}ms` }} />
              ))}
            </div>
            <ul className="ov-legend">
              {REENGAGE.sources.parts.map((p, i) => (
                <li key={p.label}><i style={{ background: BAR_COLOURS[i] }} /><span>{p.label}</span><b>{p.shown}</b></li>
              ))}
            </ul>
            <p className="ov-source">About 1 in 10 customers who spoke with the AI became a sales opportunity.</p>
          </div>
          <div className="ov-card">
            <h3>{REENGAGE.insights.title}</h3>
            <p className="ov-source">{REENGAGE.insights.subtitle}</p>
            {REENGAGE.insights.bars.map((b, i) => (
              <div key={b.label} className="ov-hbar">
                <span>{b.label}</span>
                <i style={{ width: `${b.pct}%`, transitionDelay: `${i * 100}ms` }} />
                <b>{b.pct}%</b>
              </div>
            ))}
            <p className="ov-source">{REENGAGE.insights.fact}</p>
          </div>
        </div>
      </div>
      <p className="ov-source ov-center">{REENGAGE.caveat}</p>
    </>
  );
}

export default function Proof() {
  const [tab, setTab] = useState('revival');
  const from = tab === 'revival' ? 'from-left' : 'from-right';
  return (
    <section className="ov-section" aria-labelledby="ov-proof-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Proof</p>
          <h2 id="ov-proof-title">Results from real campaigns</h2>
          <p className="ov-lead">The same voice AI, used on two different business problems.</p>
        </div>
        <SlidingTabs tabs className="ov-slide-proof" label="Campaign" controls="ov-proof-panel" value={tab} onChange={setTab} items={CAMPAIGN_TABS} />
        <div id="ov-proof-panel" role="tabpanel" key={tab} className={`ov-enter ${from}`}>
          {tab === 'revival' ? <Revival /> : <Reengage />}
        </div>
        <PriceNote />
      </div>
    </section>
  );
}
