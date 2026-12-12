'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import type { PlanId } from '../data/content';
import { SHOW_FIT_CHECK } from '../data/config';
import { devanagari, gujarati } from '../fonts';
import Hero from './Hero';
import StickyHeader from './StickyHeader';
import TimerPill from './TimerPill';
import { SceneBoundary } from './ui';

// split below-the-fold scenes into their own chunks (still server-rendered, so no layout shift)
const Crisis = dynamic(() => import('./Crisis'));
const LeadDecay = dynamic(() => import('./LeadDecay'));
const Turn = dynamic(() => import('./Turn'));
const DualEngine = dynamic(() => import('./DualEngine'));
const HearItLive = dynamic(() => import('./demo/HearItLive'));
const Moments = dynamic(() => import('./Moments'));
const Proof = dynamic(() => import('./Proof'));
const Offer = dynamic(() => import('./Offer'));
const Plans = dynamic(() => import('./Plans'));
const HowItRuns = dynamic(() => import('./HowItRuns'));
const FitCheck = dynamic(() => import('./FitCheck'));
const ApplyForm = dynamic(() => import('./ApplyForm'));
const Trust = dynamic(() => import('./Trust'));
const FinalCta = dynamic(() => import('./FinalCta'));

// cursor-following highlight on cards
function spotlight(e: React.PointerEvent) {
  if (e.pointerType !== 'mouse') return;
  const card = (e.target as HTMLElement).closest<HTMLElement>('.ov-card');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
}

export default function Landing() {
  const [plan, setPlan] = useState<PlanId | null>(null);
  return (
    <main className={`ov ${devanagari.variable} ${gujarati.variable}`} onPointerMove={spotlight}>
      <StickyHeader />
      <SceneBoundary label="Every call has a clock."><Hero /></SceneBoundary>
      <SceneBoundary label="About 50% of callers hang up after about 52 seconds on hold. 45% agent turnover."><Crisis /></SceneBoundary>
      <SceneBoundary label="5-minute lead response window versus an average 42-hour response."><LeadDecay /></SceneBoundary>
      <SceneBoundary label="What if nobody waited?"><Turn /></SceneBoundary>
      <SceneBoundary label="Inbound and outbound voice AI."><DualEngine /></SceneBoundary>
      <SceneBoundary label="The call demo could not be shown."><HearItLive /></SceneBoundary>
      <SceneBoundary label="Live RAG, CRM sync, WhatsApp link, human escalation."><Moments /></SceneBoundary>
      <SceneBoundary label="Results from one campaign are unavailable right now."><Proof /></SceneBoundary>
      <Offer />
      <Plans plan={plan} onSelect={setPlan} />
      <SceneBoundary label="Sign up, discovery call, offer, configure, beta launch."><HowItRuns /></SceneBoundary>
      {SHOW_FIT_CHECK && <FitCheck onSuggest={setPlan} />}
      <ApplyForm plan={plan} onPlanChange={setPlan} />
      <Trust />
      <FinalCta />
      <TimerPill />
    </main>
  );
}
