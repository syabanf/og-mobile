'use client';

import { useEffect, useRef } from 'react';

type V3 = [number, number, number];

/* Pebble texture and seams on the unit sphere, built once. */
const PEBBLES: V3[] = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 520 }, () => {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    return [r * Math.cos(a), u, r * Math.sin(a)] as V3;
  });
})();

const SEAMS: V3[][] = (() => {
  const N = 120, ring = (f: (t: number) => V3) => Array.from({ length: N + 1 }, (_, i) => f((i / N) * Math.PI * 2));
  const k = 0.62, rr = Math.sqrt(1 - k * k);
  return [
    ring((t) => [Math.cos(t), 0, Math.sin(t)]),
    ring((t) => [0, Math.cos(t), Math.sin(t)]),
    ring((t) => [k + 0.12 * Math.cos(2 * t), rr * Math.cos(t), rr * Math.sin(t)]),
    ring((t) => [-k - 0.12 * Math.cos(2 * t), rr * Math.cos(t), rr * Math.sin(t)])
  ].map((s) => s.map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l] as V3; }));
})();

const W = 260, H = 300;

function draw(c: HTMLCanvasElement, t: number) {
  const dpr = window.devicePixelRatio || 1;
  const cw = Math.round((c.clientWidth || W) * dpr);
  if (c.width !== cw) { c.width = cw; c.height = Math.round((cw * H) / W); }
  const g = c.getContext('2d');
  if (!g) return;
  const k = c.clientWidth ? c.clientWidth / W : 1;
  g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
  g.clearRect(0, 0, W, H);

  const bounce = Math.abs(Math.sin(t * 2.4));
  const R = 108, cx = 130, cy = 128 + (1 - bounce) * 26;
  const squash = bounce < 0.12 ? 1 - (0.12 - bounce) * 0.5 : 1;

  const sh = 0.55 + (1 - bounce) * 0.45;
  const sg = g.createRadialGradient(cx, 276, 0, cx, 276, 90 * sh);
  sg.addColorStop(0, 'rgba(0,0,0,0.7)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = sg;
  g.beginPath(); g.ellipse(cx, 276, 90 * sh, 14 * sh, 0, 0, Math.PI * 2); g.fill();

  g.save();
  g.translate(cx, cy + R * (1 - squash));
  g.scale(1 + (1 - squash) * 0.6, squash);

  const bg = g.createRadialGradient(-R * 0.38, -R * 0.42, R * 0.08, 0, 0, R);
  bg.addColorStop(0, '#FF9A63'); bg.addColorStop(0.45, '#E5582B'); bg.addColorStop(0.85, '#A63A12'); bg.addColorStop(1, '#5A1D08');
  g.fillStyle = bg;
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();

  const a = t * 1.1, tilt = -0.42;
  const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
  const rot = ([x, y, z]: V3): V3 => {
    const x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    return [x1, y * ct - z1 * st, y * st + z1 * ct];
  };

  for (const p of PEBBLES) {
    const [x, y, z] = rot(p);
    if (z <= 0.05) continue;
    g.fillStyle = `rgba(70,20,4,${(0.22 * z).toFixed(3)})`;
    g.beginPath(); g.arc(x * R, y * R, 1.1 * z + 0.3, 0, Math.PI * 2); g.fill();
  }

  g.lineCap = 'round';
  g.strokeStyle = '#1A0E08';
  for (const seam of SEAMS) {
    let prev: V3 | null = null;
    for (const p of seam) {
      const q = rot(p);
      if (prev && prev[2] > 0 && q[2] > 0) {
        g.lineWidth = 2 + 3.2 * Math.min(prev[2], q[2]);
        g.beginPath(); g.moveTo(prev[0] * R, prev[1] * R); g.lineTo(q[0] * R, q[1] * R); g.stroke();
      }
      prev = q;
    }
  }

  const hl = g.createRadialGradient(-R * 0.42, -R * 0.48, 0, -R * 0.42, -R * 0.48, R * 0.6);
  hl.addColorStop(0, 'rgba(255,235,220,0.45)'); hl.addColorStop(1, 'rgba(255,235,220,0)');
  g.fillStyle = hl;
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
  const rim = g.createRadialGradient(0, 0, R * 0.7, 0, 0, R);
  rim.addColorStop(0, 'rgba(40,10,0,0)'); rim.addColorStop(1, 'rgba(40,10,0,0.45)');
  g.fillStyle = rim;
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
  g.restore();
}

/** Spinning, bouncing 3D basketball drawn on a 2D canvas. Holds still under prefers-reduced-motion. */
export default function Ball({ width = 236 }: { width?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      draw(c, (now - start) / 1000);
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} role="img" aria-label="Bola basket 3D berputar dan memantul" style={{ width, height: (width * H) / W }} />;
}
