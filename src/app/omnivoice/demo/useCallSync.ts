'use client';

import { RefObject, useEffect, useState } from 'react';
import { CallTimeline, EMPTY_SYNC, SyncState, sameSync, syncAt } from './sync';

/**
 * Keeps the transcript and events in step with an <audio> element.
 * Reads currentTime on every frame while playing and on timeupdate / seek otherwise,
 * and only re-renders when what is on screen actually changes.
 */
export function useCallSync(audioRef: RefObject<HTMLAudioElement | null>, timeline: CallTimeline | null): SyncState {
  const [state, setState] = useState<SyncState>(EMPTY_SYNC);

  useEffect(() => {
    const audio = audioRef.current;
    let raf = 0;
    const update = () => {
      const next = syncAt(timeline, audio ? audio.currentTime : 0);
      setState((prev) => (sameSync(prev, next) ? prev : next));
    };
    update();
    if (!audio) return undefined;
    const loop = () => { update(); raf = requestAnimationFrame(loop); };
    const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); update(); };
    const passive = ['timeupdate', 'seeking', 'seeked', 'emptied', 'loadedmetadata'];
    passive.forEach((e) => audio.addEventListener(e, update));
    audio.addEventListener('playing', start);
    ['pause', 'ended', 'waiting'].forEach((e) => audio.addEventListener(e, stop));
    if (!audio.paused) start();
    return () => {
      cancelAnimationFrame(raf);
      passive.forEach((e) => audio.removeEventListener(e, update));
      audio.removeEventListener('playing', start);
      ['pause', 'ended', 'waiting'].forEach((e) => audio.removeEventListener(e, stop));
    };
  }, [audioRef, timeline]);

  return state;
}
