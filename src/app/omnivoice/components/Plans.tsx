'use client';

import React from 'react';
import { NO_FEE_LINE, PLANS, PLAN_NOTE, PlanId, REFUND_LINE } from '../data/content';
import { SHOW_BETA_FEES } from '../data/config';
import OvIcon from '../assets/icons';
import { track } from '../hooks/track';
import SlidingTabs from './SlidingTabs';
import { scrollToId } from './scrollToId';
import { PriceNote } from './ui';

function Connection({ plan }: { plan: PlanId }) {
  const target = { explore: ['Spreadsheets', 'or data files'], integrate: ['Your system', 'via API'], customise: ['POC', 'custom flow'] }[plan];
  return (
    <svg key={plan} className="ov-connect" viewBox="0 0 320 120" role="img" aria-label={`OmniVoice connected to ${target.join(' ')}`}>
      <circle cx="52" cy="60" r="34" className="ov-node" />
      <path className="ov-node-wave" d="M34 60q4.500-14 9 0t9 0 9 0 9 0" />
      <path className="ov-draw-now" pathLength={1} d={plan === 'customise' ? 'M86 60 C120 60 120 22 150 22 S180 98 214 60' : 'M86 60H214'} />
      {plan === 'integrate' && <path className="ov-draw-now" pathLength={1} d="M214 74H86" />}
      <rect x="214" y="30" width="100" height="60" rx="12" className="ov-node" />
      <text x="264" y="56" textAnchor="middle">{target[0]}</text>
      <text x="264" y="74" textAnchor="middle">{target[1]}</text>
    </svg>
  );
}

export default function Plans({ plan, onSelect }: { plan: PlanId | null; onSelect: (p: PlanId) => void }) {
  const current = PLANS.find((p) => p.id === plan) ?? PLANS[0];
  return (
    <section className="ov-section" id="plans" aria-labelledby="ov-plans-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Pick your depth</p>
          <h2 id="ov-plans-title">Choose your beta plan</h2>
          <p className="ov-lead">{PLAN_NOTE}</p>
        </div>
        <SlidingTabs className="ov-slide-plan" label="Beta plan" value={current.id}
          onChange={(id) => { track('omnivoice_plan_select', { plan: id }); onSelect(id as PlanId); }}
          items={PLANS.map((p) => ({ id: p.id, label: p.name }))} />
        <div className="ov-card ov-plan">
          <Connection plan={current.id} />
          <div key={current.id} className="ov-fade" aria-live="polite">
            <h3>{current.name}</h3>
            {SHOW_BETA_FEES && <p className="ov-fee">{current.fee}<span> beta fee</span></p>}
            <PriceNote />
            <ul className="ov-ticks">{current.bullets.map((b) => <li key={b}><OvIcon name="tick" size={18} />{b}</li>)}</ul>
            {SHOW_BETA_FEES && <p className="ov-refund">{current.id === 'explore' ? NO_FEE_LINE : REFUND_LINE}</p>}
            <button type="button" className="ov-btn ov-btn-primary" onClick={() => { onSelect(current.id); scrollToId('apply'); }}>
              Join with {current.name}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
