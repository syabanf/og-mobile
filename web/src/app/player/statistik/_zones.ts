/* Shot zones and play tendencies for Statistik, the hot zone card and /player/statistik/zona. */

import { detail } from '@/lib/data';

/** Made/attempts per league game, g1..g4 oldest first. */
type PerGame = [[number, number], [number, number], [number, number], [number, number]];

export interface Zone {
  id: string;
  label: string;
  /** Path on a 300x260 half court, basket at the top (150, 30). */
  d: string;
  /** Label anchor. */
  x: number;
  y: number;
  three: boolean;
  games: PerGame;
  /** FG% in November, for the trend column. */
  lastPct: number;
}

const R = 134.2;

export const ZONES: Zone[] = [
  { id: 'paint', label: 'Paint', d: 'M110 0 H190 V115 H110 Z', x: 150, y: 70, three: false, games: [[4, 8], [6, 10], [4, 9], [7, 11]], lastPct: 49 },
  { id: 'elbow', label: 'Atas paint', d: `M110 115 H190 V158 A${R} ${R} 0 0 1 110 158 Z`, x: 150, y: 142, three: false, games: [[1, 3], [2, 3], [1, 3], [2, 4]], lastPct: 40 },
  { id: 'midl', label: 'Mid kiri', d: `M30 0 H110 V158 A${R} ${R} 0 0 1 30 90 Z`, x: 70, y: 70, three: false, games: [[1, 3], [2, 4], [0, 2], [2, 4]], lastPct: 33 },
  { id: 'midr', label: 'Mid kanan', d: `M190 0 H270 V90 A${R} ${R} 0 0 1 190 158 Z`, x: 230, y: 70, three: false, games: [[1, 3], [2, 3], [1, 4], [2, 4]], lastPct: 38 },
  { id: 'cl3', label: 'Pojok kiri 3', d: 'M0 0 H30 V90 H0 Z', x: 15, y: 45, three: true, games: [[0, 2], [1, 3], [1, 3], [1, 3]], lastPct: 22 },
  { id: 'cr3', label: 'Pojok kanan 3', d: 'M270 0 H300 V90 H270 Z', x: 285, y: 45, three: true, games: [[0, 2], [1, 2], [0, 2], [1, 3]], lastPct: 25 },
  { id: 'wl3', label: 'Sayap kiri 3', d: `M0 90 H30 A${R} ${R} 0 0 0 82.9 146.2 L60 260 H0 Z`, x: 32, y: 180, three: true, games: [[0, 2], [1, 2], [0, 1], [1, 3]], lastPct: 20 },
  { id: 'wr3', label: 'Sayap kanan 3', d: `M300 90 H270 A${R} ${R} 0 0 1 217.1 146.2 L240 260 H300 Z`, x: 268, y: 180, three: true, games: [[1, 2], [0, 2], [0, 1], [1, 2]], lastPct: 33 },
  { id: 'top3', label: 'Atas 3', d: `M82.9 146.2 A${R} ${R} 0 0 0 217.1 146.2 L240 260 H60 Z`, x: 150, y: 215, three: true, games: [[0, 2], [1, 2], [0, 2], [1, 2]], lastPct: 25 }
];

export const zoneTotal = (z: Zone) => z.games.reduce(([m, a], [gm, ga]) => [m + gm, a + ga], [0, 0]);
export const pct = (m: number, a: number) => (a ? Math.round((m / a) * 100) : 0);
export const zone = (id: string) => ZONES.find((z) => z.id === id);

/** How Raka creates his shots. `share` is % of possessions he finishes, `ppp` points per possession. */
export const PLAY_TYPES = [
  { k: 'Pick & roll (pegang bola)', share: 31, ppp: 0.92 },
  { k: 'Drive kanan', share: 18, ppp: 1.04 },
  { k: 'Catch & shoot', share: 16, ppp: 0.81 },
  { k: 'Transisi', share: 14, ppp: 1.21 },
  { k: 'Drive kiri', share: 9, ppp: 0.74 },
  { k: 'Isolasi', share: 8, ppp: 0.68 },
  { k: 'Post-up', share: 4, ppp: 0.5 }
];

export const HABITS = [
  { k: 'Tangan dominan', v: 'Kanan · 68% dribel', href: '/player/statistik/zona#kebiasaan' },
  { k: 'Area favorit', v: 'Paint · 31% tembakan', href: '/player/statistik/zona' },
  { k: 'Waktu tembak', v: '7,4 detik setelah terima bola', href: '/player/statistik/fg' },
  { k: 'Assist favorit', v: 'Bima Santoso · 14 assist', href: detail('player', 'bima') }
];

/** 300x260 half court lines drawn over the zones. */
export const COURT_LINES = [
  'M0 0 H300 V260 H0 Z',
  'M110 0 V115 H190 V0',
  `M30 0 V90 A${R} ${R} 0 0 0 270 90 V0`,
  'M110 115 A40 40 0 0 0 190 115',
  'M135 18 H165'
];
