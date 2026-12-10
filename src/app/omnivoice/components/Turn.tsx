'use client';

import React, { useRef, useState } from 'react';
import { TURN } from '../data/content';
import { clamp } from '../hooks';
import { PinnedScene } from './ui';
import Wave from './Wave';

export default function Turn() {
  const progress = useRef(0);
  const [lit, setLit] = useState(false);
  const onProgress = (p: number) => {
    progress.current = p;
    setLit(p > 0.3);
  };
  return (
    <PinnedScene id="turn" labelledBy="ov-turn-title" length={240} onProgress={onProgress} className="ov-turn">
      <div className="ov-turn-body">
        <h2 id="ov-turn-title">{TURN.title}</h2>
        <Wave className="ov-turn-wave" state={() => ({ alive: clamp((progress.current - 0.08) / 0.6) })} />
        <p className={`ov-turn-sub ${lit ? 'is-in' : ''}`}>{TURN.sub}</p>
      </div>
    </PinnedScene>
  );
}
