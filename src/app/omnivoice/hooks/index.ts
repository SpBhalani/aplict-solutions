'use client';

import { RefObject, useEffect, useRef, useState } from 'react';

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function useInView(ref: RefObject<Element | null>, { once = false, margin = '0px', threshold = 0 } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) io.disconnect();
      },
      { rootMargin: margin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin, threshold]);
  return inView;
}

/** One rAF-throttled scroll/resize listener shared by every scroll-driven scene. */
const subscribers = new Set<() => void>();
let frame = 0;
const flush = () => { frame = 0; subscribers.forEach((fn) => fn()); };
const request = () => { if (!frame) frame = requestAnimationFrame(flush); };

export function onScrollFrame(fn: () => void) {
  if (subscribers.size === 0) {
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }
  subscribers.add(fn);
  request();
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}

/** Height of the sticky page header; keep equal to --head in omnivoice.css. */
export const HEAD = 64;

/** 0..1 progress through a scene, for both pinned and normal-flow layouts. */
export function sceneProgress(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const view = vh - HEAD;
  if (el.dataset.pinned === 'true' && rect.height > view + 1) return clamp((HEAD - rect.top) / (rect.height - view));
  return clamp((vh * 0.8 - rect.top) / Math.max(1, Math.min(rect.height, vh) * 0.9));
}

/** Calls back with elapsed ms while `active` and the tab is visible. */
export function useRaf(callback: (dt: number) => void, active: boolean) {
  const cb = useRef(callback);
  useEffect(() => { cb.current = callback; });
  useEffect(() => {
    if (!active) return;
    let id = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 100) : 0;
      last = now;
      cb.current(dt);
      id = requestAnimationFrame(tick);
    };
    const start = () => { cancelAnimationFrame(id); last = 0; if (!document.hidden) id = requestAnimationFrame(tick); };
    start();
    document.addEventListener('visibilitychange', start);
    return () => { cancelAnimationFrame(id); document.removeEventListener('visibilitychange', start); };
  }, [active]);
}

/** Eases from 0 to `target` the first time `run` is true. */
export function useCountUp(target: number, run: boolean, ms = 1200) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);
  const elapsed = useRef(0);
  const done = value === target;
  useRaf((dt) => {
    elapsed.current += dt;
    const t = clamp(elapsed.current / ms);
    setValue(t === 1 ? target : Math.round(target * (1 - Math.pow(1 - t, 3))));
  }, run && !done && !reduced);
  return reduced ? target : value;
}
