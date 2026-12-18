import { addDays, rowsOf } from './format';
import { num, type Data, type Row } from './types';

const ACTIVE_REG = ['Menunggu izin wali', 'Ditinjau OBL', 'Diterima'];
/** Pendaftar yang memegang kursi: belum ditolak. */
export const activeRegs = (d: Data, event?: string) => rowsOf(d, 'registrations').filter((r) => ACTIVE_REG.includes(String(r.status)) && (!event || r.event === event));

const HOLDS_SEAT = ['Lunas', 'Menunggu bayar', 'Refund diminta'];
export const seatsTaken = (d: Data, cls: string) => rowsOf(d, 'bookings').filter((b) => b.class === cls && HOLDS_SEAT.includes(String(b.status))).length;

export const sum = (rows: Row[], key: string) => rows.reduce((n, r) => n + num(r[key]), 0);
export function countBy(rows: Row[], key: string): [string, number][] {
  const m = new Map<string, number>();
  for (const r of rows) m.set(String(r[key] ?? ''), (m.get(String(r[key] ?? '')) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
}
/** Semua tanggal dari `from` sampai `to`, termasuk keduanya. */
export function days(from: string, to: string) {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

interface Standing { club: string; played: number; win: number; loss: number; pf: number; pa: number; pts: number }
/** Klasemen: menang 2 poin, kalah 0. Seri poin dipisah selisih skor. */
export function standings(d: Data, verifiedOnly = false): Standing[] {
  const table = new Map<string, Standing>(rowsOf(d, 'clubs').map((c) => [c.id, { club: c.id, played: 0, win: 0, loss: 0, pf: 0, pa: 0, pts: 0 }]));
  for (const g of rowsOf(d, 'games')) {
    if (g.status === 'Terjadwal' || (verifiedOnly && g.status !== 'Terverifikasi')) continue;
    for (const [me, mine, theirs] of [[g.home, g.hs, g.as], [g.away, g.as, g.hs]]) {
      const s = table.get(String(me));
      if (!s) continue;
      const won = num(mine) > num(theirs);
      s.played++; s.pf += num(mine); s.pa += num(theirs);
      if (won) { s.win++; s.pts += 2; } else s.loss++;
    }
  }
  return [...table.values()].sort((a, b) => b.pts - a.pts || b.pf - b.pa - (a.pf - a.pa));
}

interface PlayerAvg { player: string; games: number; pts: number; ast: number; reb: number; fg: number }
/** Rata-rata per laga dari box score. */
export function averages(d: Data): PlayerAvg[] {
  const by = new Map<string, Row[]>();
  for (const l of rowsOf(d, 'lines')) by.set(String(l.player), [...(by.get(String(l.player)) ?? []), l]);
  return [...by].map(([player, ls]) => ({
    player, games: ls.length, pts: sum(ls, 'pts') / ls.length, ast: sum(ls, 'ast') / ls.length, reb: sum(ls, 'reb') / ls.length, fg: sum(ls, 'fga') ? (sum(ls, 'fgm') / sum(ls, 'fga')) * 100 : 0
  })).sort((a, b) => b.pts - a.pts);
}

/** Alasan jumlah poin box score berbeda dari skor akhir, atau '' kalau cocok atau box score belum ada. */
export function scoreMismatch(d: Data, game: Row): string {
  const ls = rowsOf(d, 'lines').filter((l) => l.game === game.id);
  if (!ls.length) return '';
  const total = sum(ls, 'pts');
  const want = num(game.hs) + num(game.as);
  return total === want ? '' : `Jumlah poin box score ${total}, skor akhir ${want}.`;
}
