'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { PEOPLE, rp } from '@/lib/data';
import { useStore, type ContractStatus } from '@/lib/store';
import { Bar, CONTRACT_TONE, SectionHead, coachHref } from '../_parts';

const FILTERS: ('Semua' | ContractStatus)[] = ['Semua', 'Aktif', 'Segera berakhir', 'Menunggu tanda tangan', 'Berakhir', 'Diputus'];
const RUNNING: ContractStatus[] = ['Aktif', 'Segera berakhir'];

export default function KlubKontrak() {
  const { state } = useStore();
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Semua');
  const all = state.contracts;
  const rows = all.filter((k) => filter === 'Semua' || k.status === filter);
  const running = all.filter((k) => RUNNING.includes(k.status));
  const monthly = running.reduce((sum, k) => sum + k.fee, 0);
  const pending = all.filter((k) => k.status === 'Menunggu tanda tangan');
  const expiring = all.filter((k) => k.status === 'Segera berakhir');
  const sessions = running.reduce((sum, k) => sum + k.sessionsPerMonth, 0);
  const peak = Math.max(1, ...all.map((k) => k.fee));
  const name = (coach: string) => PEOPLE[coach as keyof typeof PEOPLE]?.name ?? coach;

  return (
    <Screen role="klub" tab="/klub/coach">
      <div className="row"><BackLink href="/klub/coach" /><div className="grow"><span className="lbl">Garuda Muda BC</span><h1 className="h1" style={{ fontSize: 28 }}>Kontrak coach</h1></div></div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 12, color: '#BDB7B0', fontWeight: 600 }}>Total fee coach per bulan</span>
        <span className="num" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1 }}>{rp(monthly)}</span>
        <div className="grid3" style={{ gap: 8, borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 12 }}>
          <button type="button" onClick={() => setFilter('Aktif')} style={{ border: 0, background: 'transparent', color: 'inherit', textAlign: 'left', padding: 0, fontFamily: 'inherit', cursor: 'pointer' }}>
            <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{running.length}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>berjalan ›</div>
          </button>
          <button type="button" onClick={() => setFilter('Menunggu tanda tangan')} style={{ border: 0, background: 'transparent', color: 'inherit', textAlign: 'left', padding: 0, fontFamily: 'inherit', cursor: 'pointer' }}>
            <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{pending.length}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>belum ditandatangani ›</div>
          </button>
          <Go href="/klub/kalender">
            <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{sessions}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>sesi per bulan ›</div>
          </Go>
        </div>
      </div>

      {expiring.map((k) => (
        <Go key={k.coach} href={coachHref(k.coach)} className="accent row" style={{ padding: '14px 16px' }}>
          <span style={{ width: 40, height: 40, borderRadius: 12, background: '#ffffff', color: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="doc" size={20} /></span>
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Kontrak {name(k.coach)} berakhir {k.end}</b><span style={{ fontSize: 12.5 }}>Perpanjang sebelum habis supaya jadwal {k.teams.join(', ') || 'tim'} tidak kosong</span></span>
          <Icon name="chevron" size={18} />
        </Go>
      ))}

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
        {FILTERS.map((f) => {
          const n = f === 'Semua' ? all.length : all.filter((k) => k.status === f).length;
          return <button key={f} type="button" className={'chip' + (f === filter ? ' on' : '')} aria-pressed={f === filter} onClick={() => setFilter(f)} style={{ flex: 'none' }}>{f} · {n}</button>;
        })}
      </div>

      <div className="card" style={{ padding: '4px 16px' }}>
        {rows.map((k, i) => {
          const p = PEOPLE[k.coach as keyof typeof PEOPLE];
          return (
            <SwipeRow key={k.coach} right={{ label: 'Kelola', icon: 'doc', tone: 'warn', onAction: () => router.push(coachHref(k.coach)) }} style={{ background: '#ffffff', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <Go href={coachHref(k.coach)} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 0' }}>
              <span className="row">
                {p && <Avatar src={p.photo} alt={p.name} size={40} />}
                <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 15 }}>{name(k.coach)}</b><span className="mut" style={{ fontSize: 12 }}>{k.role} · {k.teams.join(', ') || 'belum ada tim'}</span></span>
                <Pill tone={CONTRACT_TONE[k.status]}>{k.status}</Pill>
              </span>
              <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}><span className="mut">{k.start} s.d. {k.end}</span><b className="num">{rp(k.fee)}/bln</b></span>
              <Bar value={k.fee / peak} color={RUNNING.includes(k.status) ? '#C94417' : '#B9B3AC'} />
            </Go>
            </SwipeRow>
          );
        })}
        {rows.length === 0 && (
          <button type="button" className="mut" onClick={() => setFilter('Semua')} style={{ fontSize: 13, padding: '14px 0', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer', width: '100%' }}>
            Tidak ada kontrak berstatus {filter.toLowerCase()}. Tampilkan semua kontrak.
          </button>
        )}
      </div>

      <SwipeHint text="Geser kontrak ke kiri untuk perpanjang, ubah atau putus" />

      <SectionHead lbl="Riwayat terbaru" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {all.flatMap((k) => k.history.slice(0, 2).map((h) => ({ ...h, coach: k.coach }))).slice(0, 6).map((h, i) => (
          <Go key={h.coach + h.at + h.text} href={coachHref(h.coach)} className="row" style={{ padding: '12px 0', alignItems: 'flex-start', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 13.5 }}>{name(h.coach)}</b><span className="mut" style={{ fontSize: 12.5 }}>{h.text} · {h.at}</span></span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
      </div>
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>Fee dibayar klub setiap tanggal 25. Kontrak mengikuti template OBL dan bisa dilihat coach di aplikasinya.</div>
    </Screen>
  );
}
