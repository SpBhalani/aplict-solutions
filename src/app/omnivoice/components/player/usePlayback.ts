'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, UseCase } from '../../data/useCases';
import { useRaf } from '../../hooks';
import { audioFor, buildTimeline } from './timeline';

export function usePlayback(useCase: UseCase, lang: Lang, visible: boolean) {
  const [t, setT] = useState(0);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(true);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const clock = useRef(0);
  const audios = useRef(new Map<string, HTMLAudioElement>());
  const timeline = useMemo(() => buildTimeline(useCase, lang, durations), [useCase, lang, durations]);
  const finished = started && t >= timeline.total;
  const running = playing && visible;

  // preload only the selected use case; a missing file is dropped and the script timing is used
  useEffect(() => {
    const map = audios.current;
    useCase.turns.forEach((turn) => {
      const src = audioFor(turn, lang);
      if (!src || map.has(src)) return;
      const el = new Audio();
      el.preload = 'auto';
      el.addEventListener('error', () => map.delete(src), { once: true });
      el.addEventListener('loadedmetadata', () => setDurations((d) => ({ ...d, [src]: el.duration * 1000 })), { once: true });
      el.src = src;
      map.set(src, el);
    });
    return () => {
      map.forEach((el) => { el.pause(); el.removeAttribute('src'); el.load(); });
      map.clear();
    };
  }, [useCase, lang]);

  const speaking = timeline.says.find((s) => t >= s.start && t < s.end);
  const speakingStart = speaking?.start;
  const src = speaking ? audioFor(useCase.turns[speaking.turn], lang) : '';

  useEffect(() => {
    const el = audios.current.get(src);
    if (!el || !running || muted || speakingStart === undefined) return;
    el.playbackRate = speed;
    el.currentTime = Math.max(0, clock.current - speakingStart) / 1000;
    el.play().catch(() => { /* blocked or missing: captions keep the timing */ });
    return () => el.pause();
  }, [src, running, muted, speed, speakingStart]);

  useRaf((dt) => {
    clock.current = Math.min(timeline.total, clock.current + dt * speed);
    if (clock.current >= timeline.total) {
      setPlaying(false);
      setT(timeline.total);
    } else {
      setT(Math.floor(clock.current / 40) * 40);
    }
  }, running);

  const seek = useCallback((value: number) => { clock.current = value; setT(value); }, []);

  const reset = useCallback(() => { seek(0); setStarted(false); setPlaying(false); }, [seek]);
  const play = useCallback(() => { setStarted(true); setPlaying(true); }, []);
  const toggle = () => {
    if (playing) { setPlaying(false); return; }
    if (finished) seek(0);
    play();
  };
  const replay = () => { seek(0); play(); };

  /** Jump to the end of the next or previous line (keyboard and reduced-motion step-through). */
  const step = (delta: number) => {
    setPlaying(false);
    setStarted(true);
    const { stops } = timeline;
    const next = delta > 0
      ? stops.find((s) => s > clock.current + 1) ?? timeline.total
      : [...stops].reverse().find((s) => s < clock.current - 1) ?? stops[0];
    seek(next);
  };

  return { t, timeline, started, finished, playing, play, toggle, replay, reset, step, speed, setSpeed, muted, setMuted };
}
