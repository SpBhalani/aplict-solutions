'use client';

import React, { useState } from 'react';
import { FIT_QUESTIONS, PLANS, PlanId } from '../data/content';
import { scrollToId } from './scrollToId';

const ORDER: PlanId[] = ['explore', 'integrate', 'customise'];

export default function FitCheck({ onSuggest }: { onSuggest: (p: PlanId) => void }) {
  const [answers, setAnswers] = useState<(PlanId | null)[]>(FIT_QUESTIONS.map(() => null));
  const done = answers.every(Boolean);
  // suggest the deepest integration any answer calls for
  const suggestion = done ? ORDER[Math.max(...answers.map((a) => ORDER.indexOf(a as PlanId)))] : null;

  const answer = (q: number, plan: PlanId) => {
    const next = answers.map((a, i) => (i === q ? plan : a));
    setAnswers(next);
    if (next.every(Boolean)) onSuggest(ORDER[Math.max(...next.map((a) => ORDER.indexOf(a as PlanId)))]);
  };

  return (
    <section className="ov-section" aria-labelledby="ov-fit-title">
      <div className="ov-wrap ov-narrow">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Not sure which plan?</p>
          <h2 id="ov-fit-title">Quick fit check</h2>
          <p className="ov-lead">Answer three questions. Optional.</p>
        </div>
        {FIT_QUESTIONS.map((q, i) => (
          <fieldset key={q.q} className="ov-card ov-question">
            <legend className="ov-sr">{q.q}</legend>
            <p aria-hidden="true">{q.q}</p>
            <div>
              {q.options.map((o) => (
                <button key={o.label} type="button" aria-pressed={answers[i] === o.plan} onClick={() => answer(i, o.plan)}>{o.label}</button>
              ))}
            </div>
          </fieldset>
        ))}
        <div aria-live="polite" className="ov-suggest">
          {suggestion && (
            <>
              <p>Suggested plan: <b className="ov-green">{PLANS.find((p) => p.id === suggestion)?.name}</b>. It is pre-selected in the form.</p>
              <button type="button" className="ov-btn ov-btn-primary" onClick={() => scrollToId('apply')}>Go to the form</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
