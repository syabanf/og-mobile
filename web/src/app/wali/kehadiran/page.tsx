'use client';

import { useState } from 'react';
import { BackLink, CountUp, Go, Pill, Screen } from '@/components/ui';
import { detail } from '@/lib/data';
import { rakaAttendance, useStore, type Attendance } from '@/lib/store';
import { Bar, SectionHead } from '../_parts';

const TONE: Record<Attendance, 'ok' | 'warn' | 'muted'> = { Hadir: 'ok', Izin: 'warn', Absen: 'muted' };
const STATUSES: Attendance[] = ['Hadir', 'Izin', 'Absen'];

export default function WaliKehadiran() {
  const { state } = useStore();
  const att = rakaAttendance(state);
  const [only, setOnly] = useState<Attendance | null>(null);
  const counts = STATUSES.map((s) => [s, state.training.filter((t) => t.status === s).length] as const);
  const months = [
    { m: 'Oktober', present: 3, total: 3 },
    { m: 'November', present: 4, total: 4 },
    { m: 'Desember', present: att.present - 7, total: att.total - 7 }
  ];
  const rows = state.training.map((t, i) => ({ ...t, i })).filter((t) => !only || t.status === only);
  const pct = att.total ? Math.round((att.present / att.total) * 100) : 0;

  return (
    <Screen role="wali" tab="/wali/perkembangan">
      <div className="row">
        <BackLink href="/wali/perkembangan" />
        <div className="grow">
          <span className="lbl">Raka · Musim Perdana</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Kehadiran</h1>
        </div>
      </div>

      <div className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Hadir di kelas dan latihan</span>
        <span className="num" style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}><CountUp value={att.present} /><span style={{ fontSize: 18, color: '#A8A19A' }}> / {att.total} sesi</span></span>
        <Bar value={att.total ? att.present / att.total : 0} color="#E5582B" track="rgba(255,255,255,0.12)" label={`Kehadiran ${pct}%`} />
        <span className="mut" style={{ fontSize: 13 }}>{pct}% kehadiran. Coach mencatat absensi setelah tiap sesi.</span>
      </div>

      <div className="grid3" role="group" aria-label="Saring status">
        {counts.map(([s, n]) => (
          <button key={s} type="button" aria-pressed={only === s} onClick={() => setOnly(only === s ? null : s)} className="card" style={{ padding: '12px 10px', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit', border: `2px solid ${only === s ? '#C94417' : 'transparent'}` }}>
            <span className="num" style={{ display: 'block', fontSize: 22, fontWeight: 600 }}>{n}</span>
            <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>{s}</span>
          </button>
        ))}
      </div>

      <SectionHead label="Per bulan" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {months.map((m) => (
          <div key={m.m} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 44px', alignItems: 'center', gap: 10, fontSize: 13 }}>
            <b>{m.m}</b>
            <Bar value={m.total ? m.present / m.total : 0} color={m.present === m.total ? '#1E6B3A' : '#C94417'} label={`${m.m}: hadir ${m.present} dari ${m.total}`} />
            <span className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{m.present}/{m.total}</span>
          </div>
        ))}
      </div>

      <div className="grid2">
        <Go href={detail('badge', 'rl')} className="card" style={{ padding: '12px 14px' }}>
          <span className="lbl">Badge Rajin Latih</span>
          <b style={{ display: 'block', fontSize: 15 }}>Perak · 5/10 sesi</b>
          <span className="mut" style={{ fontSize: 12 }}>5 sesi lagi ke Emas ↗</span>
        </Go>
        <Go href={detail('coach', 'dimas')} className="card" style={{ padding: '12px 14px' }}>
          <span className="lbl">Pencatat absensi</span>
          <b style={{ display: 'block', fontSize: 15 }}>Coach Dimas</b>
          <span className="mut" style={{ fontSize: 12 }}>Dicatat setelah tiap sesi ↗</span>
        </Go>
      </div>

      <SectionHead label={only ? `Sesi ${only.toLowerCase()} · ${rows.length}` : `Semua sesi tercatat · ${rows.length}`} />
      {rows.length ? (
        <div className="card" style={{ padding: '6px 16px' }}>
          {rows.map((t, k) => (
            <Go key={t.i} href={detail('training', t.i)} className={k ? 'divider' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{t.title}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{t.meta} · {t.note}</span>
              </span>
              <Pill tone={TONE[t.status]}>{t.status}</Pill>
            </Go>
          ))}
        </div>
      ) : (
        <button type="button" className="card mut" onClick={() => setOnly(null)} style={{ fontSize: 13, textAlign: 'left', cursor: 'pointer', font: 'inherit', border: 0 }}>
          Tidak ada sesi {only?.toLowerCase()}. <b style={{ color: '#111111' }}>Tampilkan semua sesi</b>
        </button>
      )}

      <SectionHead label="Jadwal berikutnya" href="/wali/agenda" more="AGENDA ↗" />
      <Go href={detail('class', 'shoot')} className="card" style={{ display: 'block', fontSize: 14 }}>
        <b>Sab 19 Des · 08.00 Shooting Form</b>
        <span className="mut" style={{ display: 'block', fontSize: 12 }}>Izin sakit dikirim lewat chat Coach Dimas paling lambat 06.00.</span>
      </Go>
    </Screen>
  );
}
