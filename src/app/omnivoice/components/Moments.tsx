'use client';

import React, { useRef, useState } from 'react';
import { MOMENTS } from '../data/content';
import OvIcon from '../assets/icons';
import { useInView, useRaf, useReducedMotion } from '../hooks';

const STEP_MS = 3000;

function MomentCard({ id }: { id: (typeof MOMENTS)[number]['id'] }) {
  if (id === 'rag') return (
    <div className="ov-mini"><b><OvIcon name="knowledge" /> Policy document</b><span className="ov-doc-line" /><span className="ov-doc-line is-hit" /><span className="ov-doc-line" /></div>
  );
  if (id === 'crm') return (
    <dl className="ov-mini ov-stamps">
      {['Name', 'Interest', 'Next step'].map((f, i) => (
        <div key={f} style={{ animationDelay: `${i * 250}ms` }}><dt>{f}</dt><dd><OvIcon name="tick" size={16} /> captured</dd></div>
      ))}
    </dl>
  );
  if (id === 'wa') return (
    <div className="ov-mini"><b><OvIcon name="chat" /> WhatsApp</b><p className="ov-bubble">Here is the link we talked about.</p></div>
  );
  return (
    <div className="ov-mini"><b><OvIcon name="person" /> Handover to your team</b><p>Call context travels with the caller, so nobody starts again.</p></div>
  );
}

export default function Moments() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { threshold: 0.3 });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const elapsed = useRef(0);

  useRaf((dt) => {
    elapsed.current += dt;
    if (elapsed.current >= STEP_MS) { elapsed.current = 0; setActive((a) => (a + 1) % MOMENTS.length); }
  }, inView && !paused && !reduced);

  const pick = (i: number) => {
    setPaused(i === active ? !paused : true);
    elapsed.current = 0;
    setActive(i);
  };

  return (
    <section ref={ref} className="ov-section ov-tint" aria-labelledby="ov-moments-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">What the AI does for you</p>
          <h2 id="ov-moments-title">One call, four moments</h2>
          <p className="ov-lead">Tap a step, or watch them play in turn.</p>
        </div>
        <div className="ov-moments-line">
          <svg viewBox="0 0 800 80" preserveAspectRatio="none" aria-hidden="true">
            <path className={inView && !paused ? 'ov-flow' : ''} d="M0 40 Q50 0 100 40 T200 40 T300 40 T400 40 T500 40 T600 40 T700 40 T800 40" />
          </svg>
          <ol>
            {MOMENTS.map((m, i) => (
              <li key={m.id}>
                <button type="button" aria-pressed={active === i} className={active === i ? 'is-on' : ''} onClick={() => pick(i)}>
                  <span className="ov-dot" />{m.title}
                  {active === i && !paused && !reduced && inView && <span className="ov-step-progress" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="ov-card ov-moment-panel" key={MOMENTS[active].id}>
          <div><h3>{MOMENTS[active].title}</h3><p>{MOMENTS[active].text}</p></div>
          <MomentCard id={MOMENTS[active].id} />
        </div>
        {!reduced && (
          <button type="button" className="ov-textbtn" onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>
        )}
      </div>
    </section>
  );
}
