'use client';

import React, { RefObject, useEffect, useRef } from 'react';
import { CallTimeline } from '../../demo/sync';

const C = 200;
const R_OUT = 190; // timeline ring: progress, playhead and event ticks
const R_TURN = 176; // who spoke when
const CIRC = 2 * Math.PI * R_OUT;
const pt = (r: number, f: number): [number, number] => {
  const a = f * Math.PI * 2 - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const arc = (r: number, f0: number, f1: number) => {
  const end = Math.max(f0 + 0.003, Math.min(f1, 0.9999));
  const [x0, y0] = pt(r, f0);
  const [x1, y1] = pt(r, end);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${end - f0 > 0.5 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};

/**
 * The call as a circle: one lap of the ring is the whole recording.
 * Progress and the playhead are drawn straight from audio.currentTime (no React re-render per frame).
 */
export default function CallRing({ audioRef, timeline, activeTurnId, shownTurns, eventCount, speaker, resetKey, children }: {
  audioRef: RefObject<HTMLAudioElement | null>; timeline: CallTimeline | null; activeTurnId: string | null;
  shownTurns: number; eventCount: number; speaker: 'agent' | 'caller' | null; resetKey: string; children: React.ReactNode;
}) {
  const progress = useRef<SVGCircleElement>(null);
  const head = useRef<SVGGElement>(null);
  const total = timeline?.end || 1;

  useEffect(() => {
    const a = audioRef.current;
    let raf = 0;
    const draw = () => {
      const f = Math.min(1, Math.max(0, (a?.currentTime ?? 0) / total));
      progress.current?.setAttribute('stroke-dashoffset', String(CIRC * (1 - f)));
      head.current?.setAttribute('transform', `rotate(${(f * 360).toFixed(2)} ${C} ${C})`);
    };
    draw();
    if (!a) return undefined;
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); draw(); };
    const passive = ['timeupdate', 'seeked', 'emptied'];
    passive.forEach((e) => a.addEventListener(e, draw));
    a.addEventListener('playing', start);
    ['pause', 'ended'].forEach((e) => a.addEventListener(e, stop));
    return () => {
      cancelAnimationFrame(raf);
      passive.forEach((e) => a.removeEventListener(e, draw));
      a.removeEventListener('playing', start);
      ['pause', 'ended'].forEach((e) => a.removeEventListener(e, stop));
    };
  }, [audioRef, total, resetKey]);

  return (
    <div className={`ov-orb spk-${speaker ?? 'none'}`}>
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle cx={C} cy={C} r={R_OUT} className="ov-orb-track" />
        <circle ref={progress} cx={C} cy={C} r={R_OUT} className="ov-orb-progress"
          strokeDasharray={CIRC} strokeDashoffset={CIRC} transform={`rotate(-90 ${C} ${C})`} />
        {timeline?.turns.map((t, i) => (
          <path key={t.id} d={arc(R_TURN, t.start / total, t.end / total)}
            className={`ov-orb-seg is-${t.speaker} ${t.id === activeTurnId ? 'is-active' : i < shownTurns ? 'is-past' : ''}`} />
        ))}
        {timeline?.events.map((e, i) => {
          const [x, y] = pt(R_OUT, e.time / total);
          return <circle key={e.id} cx={x} cy={y} r={4.5} className={`ov-orb-tick type-${e.type} ${i < eventCount ? 'is-on' : ''}`} />;
        })}
        <g ref={head}><circle cx={C} cy={C - R_OUT} r={7} className="ov-orb-head" /></g>
      </svg>
      <div className="ov-orb-core">{children}</div>
    </div>
  );
}
