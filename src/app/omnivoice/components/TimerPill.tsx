'use client';

import React, { useEffect, useState } from 'react';
import { clamp, onScrollFrame, sceneProgress } from '../hooks';

const format = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Counts up through the problem scenes, turns green at the turn, and reaches 0:00 at the final CTA. */
export default function TimerPill() {
  const [state, setState] = useState({ seconds: 0, green: false, overForm: false });

  useEffect(() => onScrollFrame(() => {
    const crisis = document.getElementById('inbound-crisis');
    const lead = document.getElementById('lead-decay');
    const turn = document.getElementById('turn');
    const final = document.getElementById('final');
    if (!crisis || !lead || !turn || !final) return;
    let seconds = sceneProgress(crisis) * 52;
    const l = sceneProgress(lead);
    if (l > 0) seconds = 52 + l * (300 - 52);
    const turnRect = turn.getBoundingClientRect();
    const green = turnRect.top < window.innerHeight * 0.4;
    if (green) {
      const start = turnRect.bottom + window.scrollY - window.innerHeight;
      const end = Math.min(
        final.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      seconds = 300 * (1 - clamp((window.scrollY - start) / Math.max(1, end - start)));
    }
    const next = Math.round(seconds);
    // on small screens the pill steps aside so it never covers the form
    const form = document.getElementById('apply')?.getBoundingClientRect();
    const overForm = Boolean(form && form.top < window.innerHeight - 60 && form.bottom > window.innerHeight - 60);
    setState((s) => (s.seconds === next && s.green === green && s.overForm === overForm ? s : { seconds: next, green, overForm }));
  }), []);

  return (
    <div className={`ov-timer ${state.green ? 'is-green' : ''} ${state.overForm ? 'is-hidden' : ''}`} aria-hidden="true">
      <i /> {format(state.seconds)}
    </div>
  );
}
