'use client';

import React, { useEffect, useRef } from 'react';
import { useInView, useRaf, useReducedMotion } from '../hooks';

export interface WaveState {
  /** 0 = flat grey line, 1 = full green waveform */
  alive: number;
  /** jittery line with red ticks (something is wrong) */
  stutter?: boolean;
  /** line colour when alive (default green) */
  tint?: number[];
}

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const GREY = [124, 139, 163];
const GREEN = [101, 221, 147];
const LAYERS = [
  { amp: 1, freq: 1.4, speed: 1, alpha: 1, width: 2.4 },
  { amp: 0.72, freq: 2.1, speed: -0.8, alpha: 0.55, width: 1.8 },
  { amp: 0.5, freq: 2.9, speed: 1.35, alpha: 0.38, width: 1.4 },
  { amp: 0.34, freq: 1, speed: -0.45, alpha: 0.28, width: 1.2 },
];

export default function Wave({ state, className = '', bend = false }: { state: () => WaveState; className?: string; bend?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0 });
  const time = useRef(0);
  const alive = useRef(0);
  const first = useRef(true);
  const mouse = useRef({ x: 0.5, y: 0, tx: 0.5, ty: 0 });
  const inView = useInView(canvas);
  const reduced = useReducedMotion();
  const get = useRef(state);
  useEffect(() => { get.current = state; });

  const draw = (dt: number) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    const { w, h } = size.current;
    if (!ctx || !w) return;
    const s = get.current();
    time.current += dt / 1000;
    if (first.current) { alive.current = s.alive; first.current = false; }
    alive.current = reduced ? s.alive : alive.current + (s.alive - alive.current) * Math.min(1, dt / 260);
    const a = alive.current;
    const m = mouse.current;
    m.x += (m.tx - m.x) * 0.05;
    m.y += (m.ty - m.y) * 0.05;
    const t = time.current;
    const mid = h / 2;
    ctx.clearRect(0, 0, w, h);
    const rgb = mix(GREY, s.tint ?? GREEN, a).join(',');
    const layers = a < 0.03 ? LAYERS.slice(0, 1) : LAYERS;
    layers.forEach((layer, i) => {
      ctx.beginPath();
      for (let x = 0; x <= w + 4; x += 4) {
        const u = x / w;
        const envelope = Math.sin(Math.PI * Math.min(1, u));
        let y = mid + Math.sin(u * Math.PI * 2 * layer.freq + t * layer.speed * 1.6 + i) * h * 0.32 * layer.amp * envelope * a;
        if (bend) y += m.y * h * 0.18 * Math.exp(-Math.pow((u - m.x) / 0.14, 2)) * a;
        if (s.stutter && Math.sin(u * 23 + Math.floor(t * 9) * 5) > 0.93) y += Math.sin(x * 1.7 + t * 30) * 7;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      // wide faint stroke under a thin one = glow without the cost of shadowBlur
      if (a > 0.05) {
        ctx.strokeStyle = `rgba(${rgb},${0.12 * layer.alpha * a})`;
        ctx.lineWidth = layer.width * 6;
        ctx.stroke();
      }
      ctx.strokeStyle = `rgba(${rgb},${layer.alpha})`;
      ctx.lineWidth = layer.width;
      ctx.stroke();
    });
    if (s.stutter) {
      ctx.fillStyle = '#FF6B6B';
      const n = Math.min(14, Math.floor((t % 6) * 3) + 2);
      for (let i = 0; i < n; i++) ctx.fillRect(((i * 0.618) % 1) * (w - 20) + 10, mid - 16, 2, 9);
    }
  };

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w: el.clientWidth, h: el.clientHeight };
      el.width = el.clientWidth * dpr;
      el.height = el.clientHeight * dpr;
      el.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    });
    ro.observe(el);
    return () => ro.disconnect();
    // draw only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!bend || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      const r = canvas.current?.getBoundingClientRect();
      if (!r) return;
      mouse.current.tx = (e.clientX - r.left) / r.width;
      mouse.current.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height));
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [bend]);

  // reduced motion: repaint a static frame when the state changes
  useEffect(() => { if (reduced) draw(0); });
  useRaf(draw, inView && !reduced);

  return <canvas ref={canvas} className={`ov-wave ${className}`} aria-hidden="true" />;
}
