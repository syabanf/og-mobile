import { Suspense } from 'react';
import { BADGES, CATALOG, CLASSES, COACHES, EVENTS, GAMES, NEWS } from '@/lib/data';
import { BOX } from './games';
import View from './View';

/** Seed ids, mirrored from lib/store SEED (a client module, so not importable here). Ids known at build time. Ids created during the demo (new sign-ups, voucher codes) still render on demand. */
export function generateStaticParams() {
  const ids: Record<string, string[]> = {
    event: EVENTS.map((e) => e.code),
    game: GAMES.map((g) => g.id),
    training: ['0', '1', '2', '3'],
    badge: BADGES.map((b) => b.id),
    coach: Object.keys(COACHES),
    class: CLASSES.map((c) => c.id),
    news: NEWS.map((n) => n.id),
    product: CATALOG.map((p) => p.id),
    consent: ['camp-nadia', 'media-raka', 'trial-raka', 'clinic-raka'],
    bill: ['0'],
    registration: ['REG-7KQ4', 'REG-2M8D', 'REG-5T1L', 'REG-9P3W', 'REG-1C6H'],
    player: [...new Set(['raka', 'nadia', 'bima', 'kevin', 'gilang', 'yoga', 'satya', 'rafi', 'fajar', 'alya', 'dafa', 'tegar', 'arya', 'hafiz', 'nabila', ...Object.values(BOX).flatMap((b) => b.away.map((l) => l[0]))])],
    person: ['sari', 'andi', 'rizky', 'hendra', 'lina', 'dewi', 'agus', 'wulan', 'ratna', 'rudi', 'wati', 'bambang', 'yanti', 'dodi']
  };
  return Object.entries(ids).flatMap(([kind, list]) => list.map((id) => ({ kind, id })));
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <View />
    </Suspense>
  );
}
