'use client';

import React, { useEffect, useRef } from 'react';
import { DemoTurn } from '../../demo/sync';

const SPEAKER = { agent: 'Agent', caller: 'Caller' } as const;

/**
 * The whole conversation sits inside the circle. The turn being spoken lights up and is scrolled
 * to the middle of the box (never scrolling the page); earlier turns dim, later ones wait.
 */
export default function TranscriptPanel({ turns, shown, activeTurnId, onSeek, reduced, empty }: {
  turns: DemoTurn[]; shown: number; activeTurnId: string | null; onSeek: (turn: DemoTurn) => void; reduced: boolean; empty: string;
}) {
  const box = useRef<HTMLOListElement>(null);
  const focusId = activeTurnId ?? (shown ? turns[shown - 1]?.id : turns[0]?.id);

  useEffect(() => {
    const el = box.current;
    const item = focusId ? el?.querySelector<HTMLElement>(`[data-turn="${focusId}"]`) : null;
    if (!el || !item) return;
    const top = item.offsetTop - (el.clientHeight - item.offsetHeight) / 2;
    el.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
  }, [focusId, reduced]);

  const active = turns.find((t) => t.id === activeTurnId);
  return (
    <>
      <ol ref={box} className="ov-orb-transcript" aria-label="Transcript">
        {turns.length === 0 && <li className="ov-feed-empty">{empty}</li>}
        {turns.map((turn, i) => {
          const state = turn.id === activeTurnId ? 'is-current' : i < shown ? 'is-past' : 'is-next';
          return (
            <li key={turn.id} data-turn={turn.id} className={`ov-line is-${turn.speaker} ${state}`}>
              <button type="button" onClick={() => onSeek(turn)} aria-current={turn.id === activeTurnId || undefined}>
                <b>{SPEAKER[turn.speaker]}<span className="ov-sr">, play from here</span></b>
                <span lang="hi">{turn.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
      {/* only the turn being spoken is announced */}
      <p className="ov-sr" aria-live="polite">
        {active ? <>{SPEAKER[active.speaker]}: <span lang="hi">{active.text}</span></> : null}
      </p>
    </>
  );
}
