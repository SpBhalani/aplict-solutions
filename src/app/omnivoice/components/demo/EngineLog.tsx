'use client';

import React, { useEffect, useRef } from 'react';
import { DemoLog } from '../../demo/sync';

const stamp = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

/** Left of the circle: every engine step as it happens (VAD, STT, decider, LLM, TTS, tools). */
export default function EngineLog({ logs, running, reduced }: { logs: DemoLog[]; running: boolean; reduced: boolean }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' });
  }, [logs.length, reduced]);
  const last = logs.length - 1;
  return (
    <div className={`ov-feed ov-feed-engine ${running ? 'is-running' : ''}`}>
      <div className="ov-feed-head">
        <span className="ov-feed-pulse" aria-hidden="true" />
        <h3>Voice engine</h3>
        <span className="ov-feed-count">{logs.length} steps</span>
      </div>
      <ol ref={list} className="ov-elog" aria-label="Voice engine log" tabIndex={0}>
        {logs.length === 0 && <li className="ov-feed-empty">Engine steps appear here as the call runs.</li>}
        {logs.map((l, i) => (
          <li key={l.id} className={`st-${l.stage} ${i === last && running ? 'is-live' : ''}`}
            style={{ '--age': Math.min(last - i, 14) } as React.CSSProperties}>
            <time>{stamp(l.time)}</time><b>{l.tag}</b>
            <span lang={/[ऀ-ॿ]/.test(l.message) ? 'hi' : undefined}>{l.message}</span>
            {l.ms !== undefined && <em>{l.ms}ms</em>}
          </li>
        ))}
      </ol>
    </div>
  );
}
