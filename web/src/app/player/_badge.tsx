import type { ReactNode } from 'react';
import { TIERS, type BadgeCat } from '@/lib/data';

const GLYPH: Record<BadgeCat, ReactNode> = {
  ring: <path d="M3 6h18M6 6l2 10h8l2-10M9 16l-1 6M15 16l1 6M12 16v6" />,
  shot: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  pass: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  def: <path d="M7 12V5a1.5 1.5 0 0 1 3 0v6M10 11V3.5a1.5 1.5 0 0 1 3 0V11M13 11V4.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v5a8 8 0 0 1-8 8 7 7 0 0 1-6-3.5L3 14a1.5 1.5 0 0 1 2.5-1.5L7 14" />,
  reb: <><circle cx="12" cy="6" r="4" /><path d="M12 10v12M7 17l5 5 5-5" /></>,
  train: <path d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8z" />
};

/** Shield-shaped badge in its tier colour. `tier` 0 is locked. */
export function BadgeShield({ cat, tier, name, size = 52 }: { cat: BadgeCat; tier: number; name: string; size?: number }) {
  const [tierName, color] = TIERS[tier];
  return (
    <svg width={size} height={size * 58 / 52} viewBox="0 0 52 58" role="img" aria-label={`Badge ${name}, ${tierName}`} style={{ flex: 'none', color }}>
      <path d="M26 2L49 11v20c0 13-10 22-23 25C13 53 3 44 3 31V11z" fill="#1E1B18" stroke="currentColor" strokeWidth="2.5" />
      <path d="M26 8L43 15v15c0 9.5-7 16.5-17 19-10-2.5-17-9.5-17-19V15z" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      <g transform="translate(14 15)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{GLYPH[cat]}</g>
    </svg>
  );
}
