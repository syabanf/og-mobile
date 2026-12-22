'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

/** Width and height of an element, kept current with a ResizeObserver. */
export function useBoxSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 390, h: 844 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

type Point = { x: number; y: number };
type Ease = 'spring' | 'in' | 'none';

/** Magnification of the lens. */
const ZOOM = 1.22;
/** Half the drawn size of a moving orb; it reaches any radius by scaling, so it animates on the GPU. */
const BASE = 100;

const EASE: Record<Exclude<Ease, 'none'>, [number, (t: number) => number]> = {
  spring: [900, (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2],
  in: [700, (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)]
};

/** The lens shows stage point Q at base + (Q - C) * ZOOM / k, which on screen is C + (Q - C) * ZOOM. */
const lensTransform = (c: Point, base: number, k: number) => `translate(${base - (c.x * ZOOM) / k}px, ${base - (c.y * ZOOM) / k}px) scale(${ZOOM / k})`;
const orbTransform = (c: Point, r: number) => `translate(${c.x - BASE}px, ${c.y - BASE}px) scale(${r / BASE})`;

type OrbProps = {
  r: number;
  /** The stage the lens copies, with its size. The orb shows `backdrop` magnified, as a glass ball would. */
  stage: { w: number; h: number };
  backdrop: ReactNode;
  /** Centre on the stage. The orb glides to each new centre and radius with `ease`. */
  center?: Point;
  ease?: Ease;
  /** Without `center` the orb sits in the layout and measures where it is against this stage element. */
  stageRef?: RefObject<HTMLElement | null>;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  label?: string;
};

/** A glass ball that refracts the page behind it. */
export function GlassOrb({ r, stage, backdrop, center, ease = 'spring', stageRef, className = '', children, onClick, label }: OrbProps) {
  const self = useRef<HTMLElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const core = useRef<HTMLSpanElement>(null);
  const [spot, setSpot] = useState<Point>({ x: 0, y: 0 });
  // React writes these once; afterwards the effect below moves the orb so a re-render never snaps it mid-glide.
  const [moving] = useState(() => center && { orb: orbTransform(center, r), lens: lensTransform(center, BASE, r / BASE), core: `scale(${BASE / r})` });
  const now = useRef(center && { ...center, r });
  const lastStage = useRef(`${stage.w}x${stage.h}`);

  useLayoutEffect(() => {
    if (center || !stageRef?.current) return;
    let x = r, y = r, el = self.current as HTMLElement | null;
    while (el && el !== stageRef.current) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent as HTMLElement | null; }
    setSpot({ x, y });
  }, [center, stageRef, r, stage.w, stage.h]);

  const cx = center?.x, cy = center?.y;
  useEffect(() => {
    if (cx === undefined || cy === undefined || !now.current) return;
    const paint = (x: number, y: number, rr: number) => {
      now.current = { x, y, r: rr };
      const k = rr / BASE;
      if (self.current) self.current.style.transform = orbTransform({ x, y }, rr);
      if (lens.current) lens.current.style.transform = lensTransform({ x, y }, BASE, k);
      if (core.current) core.current.style.transform = `scale(${1 / k})`;
    };
    const from = now.current;
    // A new stage size (first measurement, rotation) moves the orb at once instead of gliding across the screen.
    const size = `${stage.w}x${stage.h}`, resized = size !== lastStage.current;
    lastStage.current = size;
    if (resized || ease === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(cx, cy, r); return; }
    const [dur, curve] = EASE[ease];
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur), e = curve(p);
      paint(from.x + (cx - from.x) * e, from.y + (cy - from.y) * e, Math.max(1, from.r + (r - from.r) * e));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [cx, cy, r, ease, stage.w, stage.h]);

  const style = moving ? { width: BASE * 2, height: BASE * 2, position: 'absolute' as const, left: 0, top: 0, transform: moving.orb, willChange: 'transform' } : { width: r * 2, height: r * 2 };
  const inner = (
    <>
      <span ref={lens} className="orb-lens" aria-hidden="true" style={{ width: stage.w, height: stage.h, transform: moving ? moving.lens : lensTransform(spot, r, 1) }}>{backdrop}</span>
      {children && <span ref={core} className="orb-core" style={{ transform: moving?.core }}>{children}</span>}
    </>
  );

  return onClick ? (
    <button ref={self as RefObject<HTMLButtonElement>} type="button" className={`orb ${className}`} style={style} onClick={onClick} aria-label={label}>{inner}</button>
  ) : (
    <div ref={self as RefObject<HTMLDivElement>} className={`orb ${className}`} style={style}>{inner}</div>
  );
}
