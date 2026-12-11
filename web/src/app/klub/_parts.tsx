import { Go } from '@/components/ui';
import { RAKA, detail } from '@/lib/data';
import type { ReactNode } from 'react';
import type { ContractStatus } from '@/lib/store';

/** Section label plus the big uppercase title used at the top of each club screen. */
export function Title({ lbl, children, size = 32 }: { lbl: string; children: ReactNode; size?: number }) {
  return (
    <div>
      <span className="lbl">{lbl}</span>
      <h1 className="h1" style={{ marginTop: 2, fontSize: size }}>{children}</h1>
    </div>
  );
}

export const LOCK = <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>;
export const SWAP = <path d="M4 8h15l-4-4M20 16H5l4 4" />;
export const WHISTLE = <><circle cx="9" cy="14" r="5" /><path d="M12 10l9-5v4l-6 3M9 14h.01" /></>;
export const TROPHY = <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />;

/** "Perlu tindakan" row on Club Beranda: tinted icon tile, title, subtitle, chevron. */
export function ActionCard({ href, icon, title, sub, tint }: { href: string; icon: ReactNode; title: string; sub: string; tint: [string, string] }) {
  return (
    <Go href={href} className="card row" style={{ padding: '12px 14px' }}>
      <span style={{ width: 40, height: 40, borderRadius: 12, background: tint[0], color: tint[1], display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
      </span>
      <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{title}</b><span className="mut" style={{ fontSize: 13 }}>{sub}</span></span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#57524D" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
    </Go>
  );
}

/** Club roster: [no, name, position, age, passed skill check]. */
export const SQUAD: [number, string, 'Guard' | 'Forward' | 'Center', number, boolean][] = [
  [7, 'Bima Santoso', 'Guard', 15, true], [4, 'Fajar Nugroho', 'Guard', 16, true], [11, 'Kevin Halim', 'Guard', 15, false],
  [9, 'Rafi Akbar', 'Forward', 16, true], [21, 'Tegar Wibowo', 'Forward', 16, true], [14, 'Yoga Saputra', 'Forward', 15, true],
  [23, 'Gilang Ramadhan', 'Forward', 15, false], [33, 'Dimas Prakoso', 'Center', 16, true], [15, 'Arya Kusuma', 'Center', 16, true],
  [5, 'Haikal Fikri', 'Guard', 14, true], [12, 'Rendi Saputra', 'Forward', 15, true], [44, 'Bagas Pratama', 'Center', 16, true]
];
export const PASSED = SQUAD.filter((p) => p[4]).length;

/** OBL player profile for any player or parent name: the id is the player's lowercase first name. */
const PARENT_OF: Record<string, string> = { 'Sari Pratama': 'raka', 'Hendra Santoso': 'bima', 'Agus Nugroho': 'fajar', 'Lina Halim': 'kevin' };
export function playerHref(name: string): string {
  return detail('player', PARENT_OF[name] ?? name.split(' ')[0].toLowerCase());
}

/** Club coach page (contract, performance, schedule) by PEOPLE key. */
export const coachHref = (person: string) => `/klub/coach/${person}`;

/** Players not fully available this week. */
export const UNAVAILABLE = [
  { name: 'Gilang Ramadhan', why: 'Cedera pergelangan kaki kiri', until: 'Pulih ±20 Des', tone: 'warn' },
  { name: 'Rafi Akbar', why: 'Izin ujian sekolah', until: '14–16 Des', tone: 'muted' },
  { name: 'Kevin Halim', why: 'Cek skill ulang · transfer keluar', until: 'Cek 13 Des', tone: 'muted' }
] as const;

/** Past transfers this season, newest first. */
export const TRANSFER_HISTORY = [
  { date: '28 Okt', dir: 'Masuk', name: 'Bagas Pratama', route: 'Banteng Barat → Garuda Muda BC', status: 'Tercatat OBL' },
  { date: '14 Sep', dir: 'Keluar', name: 'Andre Wibisono', route: 'Garuda Muda BC → Elang Timur', status: 'Tercatat OBL' },
  { date: '02 Sep', dir: 'Masuk', name: 'Haikal Fikri', route: 'Akademi Merpati → Garuda Muda BC', status: 'Tercatat OBL' },
  { date: '19 Agu', dir: 'Masuk', name: 'Fajar Nugroho', route: 'Rajawali Utara → Garuda Muda BC', status: 'Tercatat OBL' }
];

/** Club calendar for December; `hot` marks owner deadlines, `href` where the item leads. */
export const CALENDAR = [
  { day: 'SAB', date: '05', title: 'Latihan shooting', meta: 'U15 · Coach Dimas', kind: 'Latihan', hot: false, href: '/klub/coach' },
  { day: 'MIN', date: '06', title: 'Laga 3 vs Satria', meta: 'Kalah 55–63', kind: 'Laga', hot: false, href: detail('game', 'g3') },
  { day: 'SAB', date: '12', title: 'Laga 4 vs Rajawali', meta: 'Menang 68–61 · MVP Raka', kind: 'Laga', hot: false, href: detail('game', 'g4') },
  { day: 'MIN', date: '13', title: 'Cek skill ulang', meta: '2 pemain · GOR Cempaka', kind: 'Tenggat', hot: true, href: '/klub/skuad' },
  { day: 'SEL', date: '15', title: 'Kunci roster', meta: 'Batas OBL 23.59', kind: 'Tenggat', hot: true, href: '/klub/skuad' },
  { day: 'RAB', date: '16', title: 'Defense & fisik', meta: 'U15 · Coach Rina', kind: 'Latihan', hot: false, href: '/klub/coach' },
  { day: 'JUM', date: '18', title: 'Tenggat transfer', meta: 'Satya Mahendra', kind: 'Tenggat', hot: true, href: '/klub/transfer' },
  { day: 'SAB', date: '19', title: 'Laga 5 vs Elang', meta: 'Kandang · 16.00 · GOR Cempaka Putih', kind: 'Laga', hot: false, href: '/klub/liga' },
  { day: 'MIN', date: '20', title: 'Camp Bandung', meta: '20 sampai 22 Des · U12', kind: 'Event', hot: false, href: detail('event', 'CAMP-BDG-2026') },
  { day: 'MIN', date: '27', title: 'Laga 6 vs Satria', meta: 'Tandang · 10.00 · GOR Bulungan', kind: 'Laga', hot: false, href: '/klub/liga' },
  { day: 'KAM', date: '31', title: 'Iuran Januari dibuka', meta: 'Rp350.000 per anggota', kind: 'Tenggat', hot: false, href: '/klub/keuangan' }
];
/** "Today" in the demo. */
export const TODAY = 11;

/** Monthly dues collected from 38 members (Rp350.000 each). */
export const DUES = [['Sep', 31], ['Okt', 34], ['Nov', 36], ['Des', 32]] as const;
export const MEMBERS = 38;
export const FEE = 350_000;
export const GOR_RENT = 4_800_000;

/** Members who have not paid December dues (MEMBERS minus the last DUES count). */
export const ARREARS = [
  { name: 'Kevin Halim', team: 'U15', months: 2, last: 'Okt' },
  { name: 'Gilang Ramadhan', team: 'U15', months: 1, last: 'Nov' },
  { name: 'Rendi Saputra', team: 'U15', months: 1, last: 'Nov' },
  { name: 'Arya Kusuma', team: 'U15', months: 1, last: 'Nov' },
  { name: 'Alya Putri', team: 'U12', months: 1, last: 'Nov' },
  { name: 'Danu Wirawan', team: 'U12', months: 3, last: 'Sep' }
];

/** Club coaches. Yudha only appears once the owner sends the invite. */
export const COACHES = [
  { id: 'dh', person: 'dimas', role: 'Head coach · ball handling & shooting', status: 'Aktif', rating: '4,8', players: 38, until: 'Jun 2027' },
  { id: 'rk', person: 'rina', role: 'Asisten · defense & fisik', status: 'Aktif', rating: '4,6', players: 24, until: 'Des 2027' },
  { id: 'yp', person: 'yudha', role: 'Coach U12 · fundamental', status: 'Diverifikasi OBL', rating: '–', players: 0, until: 'Belum' }
] as const;

export const LEAGUES = [
  { id: 'u16b', code: 'OBL-U15-JKT · musim 2', title: 'U15 Putra Jakarta, musim kedua', meta: 'Apr–Jun 2027 · pendaftaran tim s.d. 15 Mar · roster maks. 15' },
  { id: 'u12', code: 'OBL-U12-JKT', title: 'U12 Campuran Jakarta', meta: 'Feb–Apr 2027 · cocok untuk tim U12 Coach Rina' }
];

const MORE = { fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', padding: '8px 0', color: '#111111' } as const;

/** Section header: label on the left, optional "LIHAT SEMUA ↗" link or button on the right. */
export function SectionHead({ lbl, href, onClick, action = 'LIHAT SEMUA ↗' }: { lbl: string; href?: string; onClick?: () => void; action?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
      <span className="lbl">{lbl}</span>
      {href && <Go href={href} style={MORE}>{action}</Go>}
      {!href && onClick && (
        <button type="button" onClick={onClick} style={{ ...MORE, border: 0, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit' }}>{action}</button>
      )}
    </div>
  );
}

/** Round initials badge for squad members who have no photo. */
export function Initials({ name, size = 36, dark }: { name: string; size?: number; dark?: boolean }) {
  const text = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, borderRadius: '50%', background: dark ? '#111111' : '#FBE3D8', color: dark ? '#ffffff' : '#8E2F0C', fontSize: size * 0.36, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}
    >
      {text}
    </span>
  );
}

/** Thin horizontal progress bar; value is 0 to 1. */
export function Bar({ value, color = '#C94417' }: { value: number; color?: string }) {
  return (
    <div aria-hidden="true" style={{ height: 6, borderRadius: 3, background: 'rgba(17,17,17,0.08)', overflow: 'hidden' }}>
      <div className="grow-x" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height: '100%', borderRadius: 3, background: color }} />
    </div>
  );
}

/** FAQ-style expandable rows. */
export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="card" style={{ padding: '4px 16px' }}>
      {items.map(([q, a], i) => (
        <details key={q} style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
          <summary style={{ fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{q}</summary>
          <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, margin: '8px 0 0' }}>{a}</p>
        </details>
      ))}
    </div>
  );
}

/** League table, U15 Jakarta after 4 rounds: [club, won–lost, points]. */
export const STANDINGS: [string, string, number][] = [
  ['Satria Selatan', '4–0', 8], ['Garuda Muda BC', '3–1', 6], ['Elang Timur', '2–2', 4],
  ['Rajawali Utara', '2–2', 4], ['Banteng Barat', '1–3', 2], ['Merpati Pusat', '0–4', 0]
];
export const OWN_CLUB = 'Garuda Muda BC';
export const clubSlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-');

/** Points per game leaders after 4 rounds. */
export const SCORERS: { name: string; club: string; ppg: number; photo?: string }[] = [
  { name: 'Reza Maulana', club: 'Satria Selatan', ppg: 17.8 },
  { name: 'Dafa Prasetyo', club: 'Elang Timur', ppg: 15.3 },
  { name: 'Rafi Akbar', club: 'Garuda Muda BC', ppg: 13.5 },
  { name: RAKA.name, club: 'Garuda Muda BC', ppg: 12.4, photo: RAKA.photo },
  { name: 'Satya Mahendra', club: 'Rajawali Utara', ppg: 9.8, photo: '/img/av-satya.jpg' }
];

/** Garuda Muda BC fixtures. `id` links to the game detail once played. */
export const FIXTURES = [
  { n: 1, vs: 'Merpati Pusat', date: '22 Nov', home: true, score: '64–50', wl: 'M', id: 'g1', pts: 64, reb: 37, ast: 14, to: 13 },
  { n: 2, vs: 'Banteng Barat', date: '29 Nov', home: false, score: '72–58', wl: 'M', id: 'g2', pts: 72, reb: 41, ast: 17, to: 12 },
  { n: 3, vs: 'Satria Selatan', date: '06 Des', home: false, score: '55–63', wl: 'K', id: 'g3', pts: 55, reb: 34, ast: 13, to: 18 },
  { n: 4, vs: 'Rajawali Utara', date: '12 Des', home: true, score: '68–61', wl: 'M', id: 'g4', pts: 68, reb: 42, ast: 17, to: 13 },
  { n: 5, vs: 'Elang Timur', date: '19 Des', home: true, score: '', wl: '', id: '', pts: 0, reb: 0, ast: 0, to: 0 },
  { n: 6, vs: 'Satria Selatan', date: '27 Des', home: false, score: '', wl: '', id: '', pts: 0, reb: 0, ast: 0, to: 0 }
];

/** Text input look shared by every form in this role. */
export const INPUT = { width: '100%', height: 46, borderRadius: 14, border: '1px solid rgba(17,17,17,0.14)', background: '#ffffff', padding: '0 14px', fontFamily: 'inherit', fontSize: 15, color: '#111111' } as const;

/** Labelled form field with an inline validation message. */
export function Field({ id, label, error, children }: { id: string; label: string; error?: string | false; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={id} style={{ fontSize: 13, fontWeight: 600 }}>{label}</label>
      {children}
      {error && <span role="alert" style={{ fontSize: 12, color: '#8E2F0C' }}>{error}</span>}
    </div>
  );
}

/** Result card after an action: big check, what happened, receipt rows, next steps. */
export function Done({ title, sub, children, actions }: { title: string; sub: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="card" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 12, border: '2px solid #1E6B3A' }}>
      <div className="row">
        <span style={{ width: 44, height: 44, borderRadius: '50%', background: '#1E6B3A', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
        </span>
        <span className="grow"><b style={{ display: 'block', fontSize: 17 }}>{title}</b><span className="mut" style={{ fontSize: 13 }}>{sub}</span></span>
      </div>
      {children}
      {actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}

/** Pill tone per contract status. */
export const CONTRACT_TONE: Record<ContractStatus, 'ok' | 'warn' | 'muted'> = {
  Aktif: 'ok', 'Segera berakhir': 'warn', 'Menunggu tanda tangan': 'warn', Berakhir: 'muted', Diputus: 'muted'
};
