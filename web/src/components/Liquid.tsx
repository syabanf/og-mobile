'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

const TONES = {
  silver: ['#ffffff', '#dfe5ec', '#7c8693', '#f4f1ec', '#f2b496', '#3b414a', '#cdd4dc'],
  ember: ['#fff4ec', '#ffbf9e', '#E5582B', '#fff1e8', '#f08a5c', '#7a2509', '#f3a17b']
};

type Line = { text: string; size: number; tone?: keyof typeof TONES };

/**
 * Inflated chrome lettering. The letters melt in on mount: a turbulence displacement starts large and settles,
 * and `out` melts them away again.
 */
export function ChromeWord({ lines, out = false, width = 360 }: { lines: Line[]; out?: boolean; width?: number }) {
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const svg = useRef<SVGSVGElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);

  useEffect(() => {
    const set = (m: number) => {
      disp.current?.setAttribute('scale', String(3 + m * 90));
      blur.current?.setAttribute('stdDeviation', String(m * 5));
      if (svg.current) svg.current.style.opacity = String(1 - m * m);
    };
    const [from, to, dur] = out ? [0, 1, 650] : [1, 0, 1500];
    if (reduced()) { svg.current?.pauseAnimations(); set(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      set(from + (to - from) * (out ? p * p : 1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [out]);

  const pad = 26;
  const placed = lines.map((l, k) => ({ ...l, y: pad + lines.slice(0, k).reduce((sum, p) => sum + p.size * 0.92, 0) + l.size * 0.76 }));
  const height = pad * 2 + lines.reduce((sum, l) => sum + l.size * 0.92, 0);

  return (
    <svg ref={svg} viewBox={`0 0 ${width} ${height}`} width="100%" aria-hidden="true" style={{ display: 'block', maxWidth: width, margin: '0 auto', overflow: 'visible', opacity: 0 }}>
      <defs>
        {Object.entries(TONES).map(([tone, stops]) => (
          <linearGradient key={tone} id={`${tone}${id}`} x1="0" y1="0" x2="0.18" y2="1">
            {stops.map((c, k) => <stop key={k} offset={k / (stops.length - 1)} stopColor={c} />)}
          </linearGradient>
        ))}
        <filter id={`lq${id}`} x="-15%" y="-30%" width="130%" height="160%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves={2} seed={4} result="noise">
            <animate attributeName="baseFrequency" dur="10s" values="0.011 0.017;0.015 0.022;0.011 0.017" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale="93" xChannelSelector="R" yChannelSelector="G" result="moved" />
          <feGaussianBlur ref={blur} in="moved" stdDeviation="5" result="soft" />
          <feGaussianBlur in="soft" stdDeviation="3.5" result="bump" />
          <feSpecularLighting in="bump" surfaceScale="6" specularConstant="1.15" specularExponent="28" lightingColor="#ffffff" result="shine">
            <fePointLight x={width * 0.25} y={-90} z={230} />
          </feSpecularLighting>
          <feComposite in="shine" in2="soft" operator="in" result="shineIn" />
          <feComposite in="soft" in2="shineIn" operator="arithmetic" k2="1" k3="1" result="lit" />
          <feDropShadow in="lit" dx="0" dy="10" stdDeviation="10" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>
      <g filter={`url(#lq${id})`} fontFamily="var(--font-barlow), system-ui, sans-serif" fontWeight={700} textAnchor="middle">
        {placed.map((l) => (
          <text key={l.text} x={width / 2} y={l.y} fontSize={l.size} fill={`url(#${l.tone ?? 'silver'}${id})`} stroke={`url(#${l.tone ?? 'silver'}${id})`} strokeWidth={l.size * 0.09} strokeLinejoin="round" paintOrder="stroke">{l.text}</text>
        ))}
      </g>
    </svg>
  );
}

type OrbProps = {
  r: number;
  /** The stage the lens copies, with its size. The orb shows `backdrop` magnified, as a glass ball would. */
  stage: { w: number; h: number };
  backdrop: ReactNode;
  /** Orb's top-left corner on the stage. Leave out to measure it from the layout against `stageRef`. */
  at?: { x: number; y: number };
  stageRef?: RefObject<HTMLElement | null>;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
  label?: string;
};

/** A glass ball that refracts the page behind it. */
export function GlassOrb({ r, stage, backdrop, at, stageRef, className = '', children, onClick, label }: OrbProps) {
  const self = useRef<HTMLElement>(null);
  const [measured, setMeasured] = useState({ x: 0, y: 0 });

  useLayoutEffect(() => {
    if (at || !stageRef?.current) return;
    let x = 0, y = 0, el = self.current as HTMLElement | null;
    while (el && el !== stageRef.current) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent as HTMLElement | null; }
    setMeasured({ x, y });
  }, [at, stageRef, stage.w, stage.h]);

  const { x, y } = at ?? measured;
  const lens = (
    <span className="orb-lens" aria-hidden="true" style={{ left: -x, top: -y, width: stage.w, height: stage.h, transformOrigin: `${x + r}px ${y + r}px` }}>{backdrop}</span>
  );
  const style = { width: r * 2, height: r * 2, ...(at && { position: 'absolute' as const, left: x, top: y }) };

  return onClick ? (
    <button ref={self as RefObject<HTMLButtonElement>} type="button" className={`orb ${className}`} style={style} onClick={onClick} aria-label={label}>{lens}{children}</button>
  ) : (
    <div ref={self as RefObject<HTMLDivElement>} className={`orb ${className}`} style={style}>{lens}{children}</div>
  );
}
