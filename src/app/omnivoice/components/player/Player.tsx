'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BusinessEvent, Direction, LANGS, Lang, Stage, USE_CASES } from '../../data/useCases';
import OvIcon, { IconName } from '../../assets/icons';
import { clamp, useInView, useReducedMotion } from '../../hooks';
import { track } from '../../hooks/track';
import SlidingTabs from '../SlidingTabs';
import Wave from '../Wave';
import { clockLabel, textFor } from './timeline';
import { usePlayback } from './usePlayback';

const BLUE = [90, 162, 255];
const GREEN = [101, 221, 147];
const BEAT_FALLBACK = 300;

const STAGES: { id: Stage; label: string; icon: IconName }[] = [
  { id: 'listen', label: 'Listen', icon: 'listen' },
  { id: 'transcribe', label: 'Write down', icon: 'compose' },
  { id: 'decide', label: 'Understand', icon: 'intent' },
  { id: 'knowledge', label: 'Look up', icon: 'knowledge' },
  { id: 'think', label: 'Think', icon: 'decide' },
  { id: 'act', label: 'Take action', icon: 'systems' },
  { id: 'speak', label: 'Speak', icon: 'chat' },
];

function Results({ events }: { events: BusinessEvent[] }) {
  const crm = events.flatMap((e) => (e.type === 'crm' ? e.fields.map((f) => `${f.label}: ${f.value}`) : []));
  const wa = events.flatMap((e) => (e.type === 'whatsapp' ? [e.text] : []));
  const booking = events.flatMap((e) => (e.type === 'calendar' ? [`Booked ${e.slot}`] : e.type === 'ticket' ? [`Ticket ${e.number}`] : []));
  const human = events.flatMap((e) => (e.type === 'human' ? [`Context: ${e.note}`] : []));
  const cards: { title: string; icon: IconName; items: string[]; idle: string }[] = [
    { title: 'CRM', icon: 'systems', items: crm, idle: 'No details yet' },
    { title: 'WhatsApp', icon: 'chat', items: wa, idle: 'Nothing sent' },
    { title: 'Calendar / ticket', icon: 'calendar', items: booking, idle: 'Nothing booked' },
    { title: 'Your team', icon: 'person', items: human, idle: 'Not needed' },
  ];
  return (
    <div className="ov-results">
      {cards.map((c) => (
        <div key={c.title} className={`ov-sys ${c.items.length ? 'is-on' : ''}`}>
          <b><OvIcon name={c.icon} size={16} /> {c.title}</b>
          <div>
            {c.items.length
              ? c.items.map((item) => <span key={item} className="ov-stamp">{item}</span>)
              : <span className="ov-muted">{c.idle}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Player() {
  const root = useRef<HTMLDivElement>(null);
  const chat = useRef<HTMLOListElement>(null);
  const console_ = useRef<HTMLOListElement>(null);
  const visible = useInView(root, { threshold: 0.05 });
  const seen = useInView(root, { once: true, threshold: 0.3 });
  const reduced = useReducedMotion();
  const [caseId, setCaseId] = useState(USE_CASES[0].id);
  const [slide, setSlide] = useState('from-right');
  const [lang, setLang] = useState<Lang>('en');
  const [captions, setCaptions] = useState(true);
  const useCase = USE_CASES.find((u) => u.id === caseId) ?? USE_CASES[0];
  const siblings = USE_CASES.filter((u) => u.direction === useCase.direction);
  const pb = usePlayback(useCase, lang, visible);
  const touched = useRef(false);
  const voice = useRef({ alive: 0.06, tint: GREEN });

  // plays once, silently, the first time it is seen
  const { play } = pb;
  useEffect(() => {
    if (seen && !touched.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      touched.current = true;
      play();
    }
  }, [seen, play]);

  const select = (id: string, from: string) => {
    if (id === caseId) return;
    touched.current = true;
    pb.reset();
    setSlide(from);
    setCaseId(id);
  };
  // direction: content travels with the highlight; use cases: content travels the opposite way
  const setDirection = (d: string) => {
    if (d !== useCase.direction) select(USE_CASES.find((u) => u.direction === (d as Direction))!.id, d === 'outbound' ? 'from-right' : 'from-left');
  };
  const setCase = (id: string) => {
    const forward = siblings.findIndex((u) => u.id === id) > siblings.findIndex((u) => u.id === caseId);
    select(id, forward ? 'from-left' : 'from-right');
  };

  const { t, timeline, started, finished } = pb;
  const logs = started ? timeline.logs.filter((l) => l.start <= t) : [];
  const current = logs[logs.length - 1];
  const live = current && !finished ? current : undefined;
  const says = started ? timeline.says.filter((s) => s.start <= t) : [];
  const speaking = pb.playing ? says.find((s) => t < s.end) : undefined;
  const events = logs.flatMap((l) => (l.event && (finished || t >= l.end - 40) ? [l.event] : []));
  const doneStages = new Set(logs.filter((l) => l.turn === current?.turn).map((l) => l.stage));
  const lastSay = says[says.length - 1];
  const name = (speaker: 'ai' | 'customer') => (speaker === 'ai' ? 'OmniVoice' : useCase.persona);
  const flow = !pb.playing ? '' : speaking ? (speaking.speaker === 'customer' ? 'in' : 'out') : 'work';
  const running = pb.playing && Boolean(live);

  voice.current = { alive: speaking ? 1 : 0.06, tint: speaking?.speaker === 'customer' ? BLUE : GREEN };

  useEffect(() => {
    [chat.current, console_.current].forEach((el) => el?.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' }));
  }, [logs.length, says.length, captions, reduced]);

  const toggle = () => {
    touched.current = true;
    if (!pb.playing) track('omnivoice_use_case_play', { use_case: caseId });
    pb.toggle();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const control = (e.target as HTMLElement).closest('button');
    const k = e.key.toLowerCase();
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (k === 'k' || (k === ' ' && !control)) { if (!reduced) toggle(); }
    else if (k === 'r') pb.replay();
    else if (k === 'm') pb.setMuted(!pb.muted);
    else if (k === 'c') setCaptions((c) => !c);
    else if (k === 'arrowright') pb.step(1);
    else if (k === 'arrowleft') pb.step(-1);
    else return;
    e.preventDefault();
  };
  const callLength = clockLabel(timeline.callMs).replace('0:', '0:').replace(/\.\d$/, '');

  return (
    <section className="ov-section ov-tint" id="call-flow" aria-labelledby="ov-player-title">
      <div className="ov-wrap">
        <div className="ov-head">
          <p className="ov-kicker ov-green">Inside a live call</p>
          <h2 id="ov-player-title">Watch what happens while someone talks</h2>
          <p className="ov-lead">The conversation is what the caller hears. The engine on the right works in the background, in milliseconds, while they talk.</p>
        </div>

        <div ref={root} className={`ov-player dir-${useCase.direction}`} onKeyDown={onKey} role="group" aria-label="Use-case player" tabIndex={0}>
          <SlidingTabs tabs className="ov-slide-dir" label="Call direction" controls="ov-stage" value={useCase.direction} onChange={setDirection}
            items={[{ id: 'inbound', label: 'INBOUND' }, { id: 'outbound', label: 'OUTBOUND' }]} />
          <div key={useCase.direction} className={`ov-enter ${useCase.direction === 'outbound' ? 'from-right' : 'from-left'}`}>
            <SlidingTabs tabs className="ov-slide-case" label="Use case" controls="ov-stage" value={caseId} onChange={setCase}
              items={siblings.map((u) => ({ id: u.id, label: u.title, icon: <OvIcon name={u.icon} size={18} /> }))} />
          </div>

          <div id="ov-stage" role="tabpanel" aria-label={useCase.title} key={caseId} className={`ov-enter ${slide}`}>
            <p className="ov-scenario">{useCase.scenario}</p>
            <div className="ov-stage" data-flow={flow}>
              <div className={`ov-panel ov-human ${speaking ? 'is-speaking' : ''}`}>
                <div className="ov-panel-head">
                  <span className={`ov-avatar ${speaking ? 'is-pulsing' : ''}`}><OvIcon name="phone" size={22} /></span>
                  <h3>Live call<small>{speaking ? `${name(speaking.speaker)} is speaking` : finished ? 'Call ended' : started ? 'On the line' : 'Ready'}</small></h3>
                  <div role="group" aria-label="Transcript language" className="ov-langs">
                    {LANGS.filter((l) => useCase.languages.includes(l.id)).map((l) => (
                      <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>{l.label}</button>
                    ))}
                  </div>
                </div>
                <Wave className="ov-voice" state={() => voice.current} />
                <ol ref={chat} className="ov-transcript" aria-label="Transcript" tabIndex={0}>
                  {!started && <li className="ov-empty">Press play to start the call.</li>}
                  {captions && says.map((s) => {
                    const text = textFor(useCase.turns[s.turn], lang);
                    const typed = reduced ? 1 : clamp((t - s.start) / ((s.end - s.start) * 0.9));
                    const isCurrent = t < s.end && !finished;
                    return (
                      <li key={s.turn} className={`ov-msg is-${s.speaker} ${isCurrent ? 'is-current' : ''}`} aria-current={isCurrent}>
                        <b>{name(s.speaker)}</b>
                        <span lang={lang}>{text.slice(0, Math.ceil(text.length * typed))}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="ov-conn" aria-hidden="true"><i /></div>

              <div className={`ov-panel ov-engine ${running ? 'is-running' : ''}`}>
                <div className="ov-bg-tag" aria-hidden="true">
                  <svg viewBox="0 0 120 24" width="64" height="16"><path d="M0 12H26l5-9 7 18 6-13 4 4h72" /></svg>
                  Running in the background
                </div>
                <div className="ov-panel-head">
                  <h3>OmniVoice AI engine<small>{live ? STAGES.find((s) => s.id === live.stage)?.label : finished ? 'Done' : 'Waiting'}</small></h3>
                  <span className="ov-step-count" aria-hidden="true">{logs.length} steps</span>
                </div>
                <ul className="ov-stages" aria-label="Engine stages">
                  {STAGES.map((s) => (
                    <li key={s.id} className={live?.stage === s.id ? 'is-live' : doneStages.has(s.id) ? 'is-done' : ''}>
                      <span><OvIcon name={s.icon} size={16} /></span>{s.label}
                    </li>
                  ))}
                </ul>
                <ol ref={console_} className="ov-log" aria-label="Engine log" tabIndex={0}>
                  {logs.map((l, i) => (
                    <li key={l.start} className={`${l === live ? 'is-live' : ''} tag-${l.stage}`} style={{ '--age': logs.length - 1 - i } as React.CSSProperties}>
                      <time>{clockLabel(l.at)}</time><b>{l.tag}</b><span>{l.message}</span><em>{l.ms ? `${l.ms}ms` : ''}</em>
                      {l === live && pb.playing && <i className="ov-beat" style={{ animationDuration: `${((l.end - l.start) || BEAT_FALLBACK) / pb.speed}ms` }} />}
                    </li>
                  ))}
                </ol>
                <Results events={events} />
              </div>
            </div>
          </div>

          <div className="ov-controls">
            {reduced ? (
              <>
                <button type="button" onClick={() => pb.step(-1)}>Previous</button>
                <button type="button" onClick={() => pb.step(1)}>Next line</button>
              </>
            ) : (
              <button type="button" className="is-main" onClick={toggle}>{pb.playing ? 'Pause' : 'Play'}</button>
            )}
            <button type="button" onClick={() => { touched.current = true; pb.replay(); }}>Replay</button>
            {!reduced && <button type="button" onClick={() => pb.setSpeed(pb.speed === 1 ? 1.5 : 1)} aria-label={`Speed ${pb.speed}x`}>{pb.speed}x</button>}
            <button type="button" aria-pressed={!pb.muted} onClick={() => pb.setMuted(!pb.muted)}>{pb.muted ? 'Unmute' : 'Mute'}</button>
            <button type="button" aria-pressed={captions} onClick={() => setCaptions(!captions)}>Captions {captions ? 'on' : 'off'}</button>
            <i className="ov-seek" aria-hidden="true" style={{ transform: `scaleX(${t / timeline.total})` }} />
          </div>
          <p className="ov-sr" aria-live="polite">
            {lastSay && captions ? `${name(lastSay.speaker)}: ${textFor(useCase.turns[lastSay.turn], lang)}` : ''}
          </p>
          <div className="ov-summary" aria-live="polite">
            {finished && (
              <dl>
                <div><dt>Outcome</dt><dd>{useCase.summary.outcome}</dd></div>
                <div><dt>Details saved</dt><dd>{useCase.summary.fieldsCaptured}</dd></div>
                <div><dt>Call length</dt><dd>{callLength} minutes</dd></div>
                <div><dt>Next step</dt><dd>{useCase.summary.nextAction}</dd></div>
              </dl>
            )}
          </div>
          <p className="ov-keys">A scripted illustration, not a live AI. Hindi, Gujarati and Marathi lines are drafts. Log timings are illustrative. Keys: K play or pause, R replay, M mute, C captions, arrows step.</p>
        </div>
      </div>
    </section>
  );
}
