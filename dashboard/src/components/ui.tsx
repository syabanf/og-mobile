'use client';

import Link from 'next/link';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { BASE } from '@/lib/base';
import { COLLS, rawOf, show, type Field } from '@/lib/collections';
import { find, rowHref } from '@/lib/format';
import { text, type Data, type Row } from '@/lib/types';

const ICON: Record<string, ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  trophy: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  wallet: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  clip: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h4" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a7 7 0 0 1 4 6.5" /></>,
  box: <path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" />,
  star: <path d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8z" />,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3v18M6 5.5c3 3 3 10 0 13M18 5.5c-3 3-3 10 0 13" /></>,
  whistle: <><circle cx="9" cy="14" r="5" /><path d="M12 10l9-5v4l-6 3M9 14h.01" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v7M14 20h3" /></>,
  swap: <path d="M4 8h15l-4-4M20 16H5l4 4" />,
  back: <path d="M15 5l-7 7 7 7" />,
  doc: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></>,
  megaphone: <path d="M3 10v4h4l8 5V5L7 10zM18 9a4 4 0 0 1 0 6" />,
  logout: <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  chevron: <path d="M9 5l7 7-7 7" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  flag: <path d="M5 21V4h13l-3 4 3 4H5" />,
  pulse: <path d="M2 12h5l3-8 4 16 3-8h5" />
};
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[name]}</svg>;
}

const TONE: Record<string, string> = {};
for (const s of ['Diterima', 'Dibuka', 'Berjalan', 'Aktif', 'Terverifikasi', 'Disetujui', 'Lunas', 'Cocok', 'Diserahkan', 'Ditransfer', 'Tayang', 'Terkirim', 'Lulus', 'Masuk']) TONE[s] = 'ok';
for (const s of ['Ditinjau OBL', 'Menunggu izin wali', 'Menunggu verifikasi', 'Menunggu review', 'Menunggu bayar', 'Menunggu tanda tangan', 'Segera berakhir', 'Refund diminta', 'Selisih', 'Belum bayar', 'Siap diambil', 'Cek ulang', 'Cedera', 'Ditinjau']) TONE[s] = 'warn';
for (const s of ['Ditolak OBL', 'Ditolak wali', 'Ditolak', 'Dibatalkan']) TONE[s] = 'bad';
export const Tag = ({ children }: { children: string }) => <span className={`tag ${TONE[children] ?? 'off'}`}>{children}</span>;

export function Avatar({ row, size = 40 }: { row: Row; size?: number }) {
  const style = { width: size, height: size };
  // eslint-disable-next-line @next/next/no-img-element -- foto lokal berukuran kecil
  if (row.photo) return <img className="tile" src={BASE + text(row.photo)} alt="" style={style} />;
  return <span className="tile" aria-hidden="true" style={style}>{text(row.name).split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>;
}

/** Satu nilai: status jadi label, rujukan jadi tautan kalau barisnya boleh dibuka. */
export function Cell({ f, row, data, all }: { f: Field; row: Row; data: Data; all: Data }) {
  const v = rawOf(f, row, all);
  const shown = show(f, row, all);
  if (f.ref && find(data, f.ref, v)) return <Link className="ref" href={rowHref(f.ref, v)}>{shown}</Link>;
  if (f.key === 'status' || f.key === 'recon' || f.key === 'skill') return <Tag>{shown}</Tag>;
  if (f.type === 'number' || f.type === 'money' || f.type === 'xp') return <span className="num">{shown}</span>;
  return <>{shown}</>;
}

/** Dialog asli browser: fokus terkunci di dalam dan Esc menutup. */
export function Dialog({ title, kind = 'mid', onClose, children }: { title: string; kind?: 'mid' | 'mid find'; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className={kind} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet">
        <div className="row"><h2 className="grow" style={{ fontSize: 21 }}>{title}</h2><button type="button" className="orb" aria-label="Tutup" onClick={onClose}><Icon name="close" /></button></div>
        {children}
      </div>
    </dialog>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="stack" style={{ alignItems: 'flex-start', gap: 10, padding: '10px 0' }}><b>{title}</b>{children}</div>;
}

export function Card({ title, more, className = '', children }: { title?: string; more?: { href: string; label?: string }; className?: string; children: ReactNode }) {
  return (
    <section className={`card ${className}`}>
      {title && <div className="head"><h2>{title}</h2>{more && <Link className="more" href={more.href}>{more.label ?? 'Lihat semua'}</Link>}</div>}
      {children}
    </section>
  );
}

export interface Kpi { label: string; value: string; note?: string; href: string }
export const Kpis = ({ items }: { items: Kpi[] }) => (
  <div className={`kpis ${items.length === 5 ? 'five' : ''}`} style={{ '--n': items.length } as CSSProperties}>
    {items.map((k) => <Link key={k.label} className="card kpi" href={k.href}><span className="sm mut">{k.label}</span><b className="num">{k.value}</b>{k.note && <span className="sm mut">{k.note}</span>}</Link>)}
  </div>
);

/** Baris ringkas sebuah data untuk kartu di ringkasan dan detail. */
export function RowLink({ coll, row, all, keys }: { coll: string; row: Row; all: Data; keys: string[] }) {
  const def = COLLS[coll];
  const parts = keys.map((k) => show(def.fields.find((f) => f.key === k)!, row, all));
  return (
    <Link className="item" href={rowHref(coll, row.id)}>
      <span className="grow"><b className="clip" style={{ display: 'block' }}>{def.label(row, all)}</b><span className="sm mut">{parts.join(' · ')}</span></span>
      {row.status !== undefined && <Tag>{text(row.status)}</Tag>}
    </Link>
  );
}
