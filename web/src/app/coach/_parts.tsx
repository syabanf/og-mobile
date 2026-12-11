'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { Attendance, Registration } from '@/lib/store';
import { Go, Icon, Pill } from '@/components/ui';
import { detail } from '@/lib/data';

const MORE: CSSProperties = { fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: '#111111', background: 'none', border: 0, padding: 0, cursor: 'pointer' };

/** Section header: label on the left, a small "LIHAT SEMUA ↗" link or button on the right. */
export function SectionHead({ title, href, onMore, more = 'LIHAT SEMUA ↗' }: { title: ReactNode; href?: string; onMore?: () => void; more?: string }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between', marginTop: 4 }}>
      <span className="lbl">{title}</span>
      {href && <Go href={href} style={MORE}>{more}</Go>}
      {!href && onMore && <button type="button" onClick={onMore} style={MORE}>{more}</button>}
    </div>
  );
}

/** Round initials badge for players without a photo. */
export function Initials({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.32, fontWeight: 600, background: 'rgba(17,17,17,0.06)', color: '#111111' }}
    >
      {name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
    </span>
  );
}

/** Thin horizontal progress bar. */
export function Bar({ value, color = '#C94417' }: { value: number; color?: string }) {
  return (
    <span aria-hidden="true" style={{ display: 'block', height: 8, borderRadius: 4, background: 'rgba(17,17,17,0.08)', overflow: 'hidden' }}>
      <span className="grow-x" style={{ display: 'block', height: '100%', width: `${Math.min(100, value)}%`, borderRadius: 4, background: color }} />
    </span>
  );
}

/** Divider style for rows inside a list card. */
export const rowLine = (i: number, n: number): CSSProperties | undefined => (i < n - 1 ? { borderBottom: '1px solid rgba(17,17,17,0.08)' } : undefined);

/** U15 Garuda Muda squad. */
export const SQUAD: { name: string; no: number; pos: string }[] = [
  { name: 'Raka Pratama', no: 7, pos: 'Point guard' },
  { name: 'Dafa Ramli', no: 4, pos: 'Shooting guard' },
  { name: 'Gilang Ramadhan', no: 9, pos: 'Small forward' },
  { name: 'Bima Santoso', no: 11, pos: 'Power forward' },
  { name: 'Kevin Halim', no: 15, pos: 'Center' },
  { name: 'Yoga Saputra', no: 23, pos: 'Guard' },
  { name: 'Fajar Nugroho', no: 3, pos: 'Point guard' },
  { name: 'Rafi Akbar', no: 5, pos: 'Forward' },
  { name: 'Tegar Wibowo', no: 10, pos: 'Center' },
  { name: 'Arya Wicaksono', no: 12, pos: 'Guard' },
  { name: 'Hafiz Maulana', no: 14, pos: 'Forward' },
  { name: 'Rizky Firmansyah', no: 21, pos: 'Small forward' }
];

/** 'Laga 3 vs Satria Selatan' → 'g3', the game detail id. */
export const gameIdOf = (game: string) => 'g' + (game.match(/Laga (\d)/)?.[1] ?? '4');

/** Where a player's name leads: Raka's coach profile, otherwise the shared player detail by first name. */
export function playerHref(name: string): string {
  const first = name.split(' ')[0];
  return first === 'Raka' ? '/coach/pemain' : detail('player', first.toLowerCase());
}

/** Guardians the coach can reach, keyed by player first name → person detail id and name. */
export const GUARDIANS: Record<string, { id: string; name: string }> = {
  Raka: { id: 'sari', name: 'Sari Pratama' },
  Bima: { id: 'hendra', name: 'Hendra Santoso' },
  Kevin: { id: 'lina', name: 'Lina Halim' },
  Fajar: { id: 'agus', name: 'Agus Nugroho' },
  Alya: { id: 'dewi', name: 'Dewi Putri' }
};
export const guardianOf = (player: string) => GUARDIANS[player.split(' ')[0]];

/** Small right chevron shown on tappable rows. */
export function Chevron() {
  return <span className="mut" style={{ display: 'flex', flex: 'none' }}><Icon name="chevron" size={16} /></span>;
}

/** Coach Dimas's sessions 14 to 23 Des. `cls` is the CLASSES id when the session belongs to a paid class. */
export const SESSIONS = [
  { day: 'SEN', date: '14', time: 'Sen · 16.00–17.30', title: 'Ball handling dasar', cls: 'ball', level: 'Foundation', place: 'GOR Cempaka Putih', count: '12/16 pemain', drills: [['15′', 'Pemanasan dinamis'], ['25′', 'Dribble dua bola'], ['30′', 'Pick and roll 2v2'], ['20′', 'Scrimmage']] },
  { day: 'RAB', date: '16', time: 'Rab · 16.00–17.30', title: 'Defense & fisik', cls: 'def', level: 'Development', place: 'GOR Cempaka Putih', count: '14/16 pemain', drills: [['15′', 'Agility ladder'], ['25′', 'Closeout & slide'], ['30′', 'Help defense 4v4'], ['20′', 'Conditioning']] },
  { day: 'SAB', date: '19', time: 'Sab · 08.00–09.30', title: 'Shooting form & footwork', cls: 'shoot', level: 'Development', place: 'GOR Cempaka Putih', count: '8/16 pemain', drills: [['15′', 'Form shooting dekat ring'], ['25′', 'Catch and shoot sudut'], ['30′', 'Footwork pivot & step-back'], ['20′', 'Lomba tembak 3 poin']] },
  { day: 'SEN', date: '21', time: 'Sen · 16.00–17.30', title: 'Review laga vs Elang Timur', cls: '', level: 'Semua', place: 'Ruang video klub', count: '16/16 pemain', drills: [['20′', 'Video kuarter 4'], ['40′', 'Set play baru'], ['30′', 'Scrimmage 5v5']] },
  { day: 'RAB', date: '23', time: 'Rab · 16.00–17.30', title: 'Transisi cepat', cls: '', level: 'Performance', place: 'GOR Bulungan', count: '10/16 pemain', drills: [['15′', 'Outlet pass'], ['35′', '3v2 fast break'], ['40′', 'Scrimmage 5v5']] }
];

/** Training videos coaches share with players. */
export const VIDEOS = [
  { id: 'cs', title: 'Catch and shoot dari sudut', meta: '4:12 · Coach Dimas', pos: 'center 25%', img: '/img/game.jpg' },
  { id: 'pivot', title: 'Footwork pivot & step-back', meta: '6:40 · OBL Academy', pos: 'center 60%', img: '/img/player.jpg' },
  { id: 'closeout', title: 'Closeout tanpa pelanggaran', meta: '3:55 · Coach Rina', pos: 'left center', img: '/img/gym.jpg' }
];

/** Result card shown after a coach action: green check, what happened, who got it, next steps. */
export function Done({ title, body, code, children }: { title: string; body: ReactNode; code?: string; children?: ReactNode }) {
  return (
    <div className="card" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 18px', border: '1px solid #BFE0C9' }}>
      <div className="row" style={{ gap: 12 }}>
        <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: '50%', background: '#1E6B3A', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={22} stroke={2.5} /></span>
        <div className="grow">
          <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.15 }}>{title}</div>
          {code && <div className="num mut" style={{ fontSize: 12, marginTop: 2 }}>Ref {code}</div>}
        </div>
      </div>
      <div className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>{body}</div>
      {children && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>}
    </div>
  );
}

/** Ball Handling roster and the default roll until the coach saves. */
export const NAMES = ['Raka Pratama', 'Bima Santoso', 'Kevin Halim', 'Dewi Lestari', 'Fajar Nugroho', 'Gilang Ramadhan', 'Yoga Saputra', 'Nabila Putri', 'Rafi Akbar', 'Tegar Wibowo'];
export const DEFAULTS: Attendance[] = ['Hadir', 'Hadir', 'Izin', 'Hadir', 'Hadir', 'Absen', 'Hadir', 'Hadir', 'Hadir', 'Hadir'];

/* Earlier sessions this month, out of the same 10 players. */
export const WEEKS = [
  { label: 'Sab 28 Nov', present: 8 },
  { label: 'Sen 30 Nov', present: 9 },
  { label: 'Sab 05 Des', present: 9 },
  { label: 'Sen 07 Des', present: 8 },
  { label: 'Rab 09 Des', present: 10 }
];

/** Registration row: player name opens the player, the event line opens the registration, the guardian opens their profile. */
export function RegRow({ r, last }: { r: Registration; last: boolean }) {
  const g = guardianOf(r.player);
  return (
    <div className="row" style={{ padding: '11px 0', alignItems: 'flex-start', ...(last ? {} : { borderBottom: '1px solid rgba(17,17,17,0.08)' }) }}>
      <div className="grow" style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Go href={playerHref(r.player)} style={{ fontSize: 14, fontWeight: 600 }}>{r.player} ↗</Go>
        <Go href={detail('registration', r.regNo)} className="mut" style={{ fontSize: 12 }}>{r.title} · {r.regNo} ↗</Go>
        {g && <Go href={detail('person', g.id)} className="mut" style={{ fontSize: 12 }}>Wali: {g.name} ↗</Go>}
      </div>
      <Pill tone={r.status === 'Diterima' ? 'ok' : r.status.startsWith('Ditolak') ? 'muted' : 'warn'}>{r.status}</Pill>
    </div>
  );
}
