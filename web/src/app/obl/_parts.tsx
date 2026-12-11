'use client';

import { useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { useStore, type RegStatus } from '@/lib/store';

export type OblEvent = (typeof EVENTS)[number];

export const findEvent = (code: string) => EVENTS.find((e) => e.code === code);

export const feeLabel = (fee: number) => (fee === 0 ? 'Gratis' : 'Rp' + fee.toLocaleString('id-ID'));

/** Public pages show no tab bar, unless someone is signed in: then their own tab bar shows. */
export function useShellRole() {
  return useStore().state.role ?? undefined;
}

/** Page header: small label, the page's only h1, an optional context line and action. The floating top bar owns back navigation. */
export function PageHead({ label, title, sub, action }: { label: string; title: ReactNode; sub?: ReactNode; action?: ReactNode }) {
  return (
    <div className="row" style={{ alignItems: 'flex-end' }}>
      <div className="grow">
        <span className="lbl">{label}</span>
        <h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.02, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{title}</h1>
        {sub && <p className="mut" style={{ fontSize: 13, marginTop: 4 }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function NotFound({ back, backLabel, what }: { back: string; backLabel: string; what: string }) {
  return (
    <>
      <PageHead label="OBL" title="Data tidak ditemukan" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b style={{ fontSize: 16 }}>{what} ini tidak ada.</b>
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>Tautannya mungkin salah ketik atau datanya sudah dihapus admin OBL. Kembali lalu pilih dari daftar.</p>
        <Link href={back} className="btn ink-btn center" transitionTypes={['nav-back']}>{backLabel}</Link>
      </div>
    </>
  );
}

/** Progress bar that grows in from the left on mount; `value` is 0..1. */
export function GrowBar({ value, color = '#C94417', track = 'rgba(17,17,17,0.08)', label, height = 6 }: { value: number; color?: string; track?: string; label: string; height?: number }) {
  return (
    <div role="img" aria-label={label} style={{ height, borderRadius: height / 2, background: track, overflow: 'hidden' }}>
      <div className="grow-x" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height, borderRadius: height / 2, background: color }} />
    </div>
  );
}

/** Quota bar with "filled of quota" and seats left. */
export function Quota({ filled, quota, dark }: { filled: number; quota: number; dark?: boolean }) {
  const left = Math.max(0, quota - filled);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
        <span className="num">{filled}/{quota} terisi</span>
        <span className="mut">{quota === 0 ? 'Kuota belum dibuka' : left === 0 ? 'Kuota penuh' : `Sisa ${left} kursi`}</span>
      </div>
      <GrowBar value={quota ? filled / quota : 0} track={dark ? 'rgba(255,255,255,0.14)' : 'rgba(17,17,17,0.08)'} label={`${filled} dari ${quota} kursi terisi`} />
    </div>
  );
}

export const STATUS_TONE: Record<RegStatus, 'ok' | 'warn' | 'muted' | 'ink'> = {
  'Menunggu izin wali': 'warn',
  'Ditinjau OBL': 'ink',
  Diterima: 'ok',
  'Ditolak wali': 'muted',
  'Ditolak OBL': 'muted'
};

export const REG_STEPS: [string, string][] = [
  ['Pilih event', 'Cek tahun lahir dan jadwal'],
  ['Formulir terkirim', 'Data dari akun OG'],
  ['Izin wali', 'Wali setuju di akun OG wali'],
  ['Ditinjau OBL', 'Maksimal 3 hari kerja'],
  ['Diterima', 'Datang bawa QR Paspor OG']
];

/** Five-step registration track. A rejected sign-up stops at the step it reached. */
export function RegTrack({ step, status }: { step: number; status: RegStatus }) {
  const rejected = status === 'Ditolak wali' || status === 'Ditolak OBL';
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {REG_STEPS.map(([t, d], i) => {
        const n = i + 1;
        const done = n < step || (n === step && status === 'Diterima');
        const current = n === step && !done;
        const stop = rejected && current;
        return (
          <li key={t} className="row" aria-current={current ? 'step' : undefined}>
            <span className="num" style={{ width: 30, height: 30, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: done ? '#1E6B3A' : stop ? '#57524D' : current ? '#C94417' : 'rgba(17,17,17,0.06)', color: done || current ? '#fff' : '#57524D' }}>
              {done ? <Icon name="check" size={15} stroke={2.6} /> : n}
            </span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{t}</div>
              <div className="mut" style={{ fontSize: 12 }}>{stop ? status : d}</div>
            </div>
            {current && !stop && <span className="pill" style={{ background: '#111', color: '#fff' }}>Sekarang</span>}
          </li>
        );
      })}
    </ol>
  );
}

/** Day-by-day plan per event, shown on the event detail. */
export const SCHEDULE: Record<string, [string, string][]> = {
  'TRIAL-JKT-2026': [['01 Des', 'Registrasi ulang dan cek dokumen, 07.00'], ['01–12 Des', 'Sesi trial per kelompok tahun lahir'], ['13 Des', 'Scrimmage 5v5 pemain terpilih'], ['15 Des', 'Pengumuman 36 pemain di aplikasi OG']],
  'CAMP-BDG-2026': [['20 Des', 'Teknik dasar dan footwork, 08.00–15.00'], ['21 Des', 'Shooting, passing dan latihan fisik'], ['22 Des', 'Cek skill, hasil masuk Paspor OG']],
  'OBL-U16-JKT': [['05 Jan', 'Cek skill wajib di GOR Cempaka Putih'], ['12 Jan', 'Skuad dikunci, nomor punggung keluar'], ['18 Jan', 'Laga pembuka musim'], ['Mar 2027', 'Final four dan penghargaan']],
  'OBL-U12-SBY': [['Jan 2027', 'Pendaftaran dibuka'], ['01 Feb', 'Cek skill dan pembagian tim'], ['08 Feb', 'Laga pembuka'], ['Apr 2027', 'Final dan festival putri']]
};

export const EVENT_FAQ: [string, string][] = [
  ['Apakah harus punya klub?', 'Tidak. Pemain tanpa klub tetap bisa ikut trial dan camp. Untuk liga, OBL membantu mencarikan klub setelah cek skill.'],
  ['Apa yang dibawa saat datang?', 'Sepatu basket, botol minum, kartu pelajar atau akta lahir, dan QR Paspor OG di aplikasi.'],
  ['Bagaimana kalau wali belum punya akun OG?', 'Wali bisa daftar gratis dengan nomor HP. Permintaan izin langsung muncul di akun wali setelah daftar.'],
  ['Bisa batal setelah daftar?', 'Bisa, hubungi admin OBL lewat Akun paling lambat 3 hari sebelum event dimulai.']
];

/** Featured scroll-snap carousel with dots. Each dot scrolls to its card. */
export function Carousel({ label, width = '86%', children }: { label: string; width?: string; children: ReactNode[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const onScroll = () => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    if (!el || !first) return;
    setIndex(Math.min(children.length - 1, Math.round(el.scrollLeft / (first.offsetWidth + 10))));
  };
  const goTo = (i: number) => {
    const card = track.current?.children[i] as HTMLElement | undefined;
    track.current?.scrollTo({ left: card ? card.offsetLeft - 20 : 0, behavior: 'smooth' });
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div ref={track} className="hscroll" onScroll={onScroll} aria-label={label} role="region" style={{ gap: 10, scrollSnapType: 'x mandatory', scrollPaddingLeft: 20 }}>
        {children.map((c, i) => (
          <div key={i} style={{ flex: 'none', width, scrollSnapAlign: 'start', display: 'flex' }}>{c}</div>
        ))}
      </div>
      {children.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
          {children.map((_, i) => (
            <button key={i} type="button" onClick={() => goTo(i)} aria-label={`${label}: kartu ${i + 1} dari ${children.length}`} aria-current={i === index ? 'true' : undefined} style={{ border: 0, background: 'none', padding: '6px 3px', cursor: 'pointer' }}>
              <span style={{ display: 'block', width: i === index ? 18 : 6, height: 6, borderRadius: 3, background: i === index ? '#C94417' : 'rgba(17,17,17,0.2)', transition: 'width .2s ease' }} />
            </button>
          ))}
          <span className="num mut" style={{ fontSize: 11, marginLeft: 6 }}>{index + 1}/{children.length}</span>
        </div>
      )}
    </div>
  );
}
