'use client';

import React, { RefObject, useEffect, useState } from 'react';
import { clock } from './EventCard';

/** Play / seek / time. Owns its own clock so the rest of the section re-renders only on real changes. */
export default function PlayerBar({ audioRef, fallbackDuration, playing, ready, finished, onToggle, onReplay, onJoin, resetKey }: {
  audioRef: RefObject<HTMLAudioElement | null>; fallbackDuration: number; playing: boolean; ready: boolean; finished: boolean;
  onToggle: () => void; onReplay: () => void; onJoin: () => void; resetKey: string;
}) {
  const [t, setT] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const a = audioRef.current;
    setT(0);
    setDuration(0);
    if (!a) return undefined;
    let raf = 0;
    const read = () => {
      setT((prev) => (Math.abs(prev - a.currentTime) < 0.1 ? prev : a.currentTime));
      if (Number.isFinite(a.duration)) setDuration(a.duration);
    };
    const loop = () => { read(); raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); read(); };
    const passive = ['timeupdate', 'seeked', 'loadedmetadata', 'durationchange', 'emptied'];
    passive.forEach((e) => a.addEventListener(e, read));
    a.addEventListener('playing', start);
    ['pause', 'ended'].forEach((e) => a.addEventListener(e, stop));
    return () => {
      cancelAnimationFrame(raf);
      passive.forEach((e) => a.removeEventListener(e, read));
      a.removeEventListener('playing', start);
      ['pause', 'ended'].forEach((e) => a.removeEventListener(e, stop));
    };
  }, [audioRef, resetKey]);

  const total = duration || fallbackDuration || 0;
  const seek = (value: number) => {
    const a = audioRef.current;
    if (!a || !a.getAttribute('src')) return;
    a.currentTime = value;
    setT(value);
  };

  return (
    <div className="ov-demo-bar">
      <button type="button" className="ov-demo-play" onClick={onToggle} disabled={!ready} aria-label={playing ? 'Pause' : 'Play'}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          {playing ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
      <span className="ov-demo-time">{clock(t)} / {clock(total)}</span>
      <input type="range" className="ov-demo-seek" min={0} max={total || 1} step={0.1} value={Math.min(t, total || 1)}
        onChange={(e) => seek(+e.target.value)} disabled={!ready} aria-label="Seek"
        aria-valuetext={`${clock(t)} of ${clock(total)}`} style={{ '--p': total ? t / total : 0 } as React.CSSProperties} />
      {finished && (
        <span className="ov-demo-end">
          <button type="button" className="ov-btn ov-btn-ghost" onClick={onReplay}>Replay</button>
          <button type="button" className="ov-btn ov-btn-primary" onClick={onJoin}>Join the beta</button>
        </span>
      )}
    </div>
  );
}
