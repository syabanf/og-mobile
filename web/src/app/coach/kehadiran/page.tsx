'use client';

import { BackLink, CountUp, Go, Pill, Screen } from '@/components/ui';
import { detail } from '@/lib/data';
import { useStore, type Attendance } from '@/lib/store';
import { Bar, Chevron, DEFAULTS, Initials, NAMES, SectionHead, WEEKS, playerHref, rowLine } from '../_parts';

/* Sessions each player missed among the 5 earlier sessions in WEEKS (sums to the 6 misses there). */
const MISSED = [0, 1, 1, 0, 0, 2, 0, 1, 0, 1];
const STATUSES: [Attendance, 'ok' | 'warn' | 'muted', string][] = [
  ['Hadir', 'ok', 'Hadir di sesi hari ini.'],
  ['Izin', 'warn', 'Wali mengabari sebelum sesi.'],
  ['Absen', 'muted', 'Tidak hadir tanpa kabar.']
];

export default function CoachKehadiran() {
  const { state } = useStore();
  const roll: Record<string, Attendance> = { ...Object.fromEntries(NAMES.map((n, i) => [n, DEFAULTS[i]])), ...state.roll };
  const present = NAMES.filter((n) => roll[n] === 'Hadir').length;
  const history = [...WEEKS, { label: 'Hari ini', present }];
  const rate = Math.round((history.reduce((a, w) => a + w.present, 0) / (history.length * NAMES.length)) * 100);
  const sessionHref = (label: string) => {
    if (label === 'Hari ini') return '/coach/absensi';
    const i = state.training.findIndex((t) => t.meta.startsWith(label));
    return i >= 0 ? detail('training', i) : '/coach/jadwal';
  };
  const perPlayer = NAMES.map((name, i) => {
    const attended = 5 - MISSED[i] + (roll[name] === 'Hadir' ? 1 : 0);
    return { name, attended, pct: Math.round((attended / 6) * 100) };
  }).sort((a, b) => a.pct - b.pct);

  return (
    <Screen role="coach" tab="/coach/training">
      <div className="row">
        <BackLink href="/coach/absensi" />
        <div className="grow"><span className="lbl">Ball Handling · 28 Nov sampai 11 Des</span><h1 className="h1" style={{ fontSize: 26 }}>Kehadiran</h1></div>
      </div>

      <div className="ink" style={{ borderRadius: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="grow">
          <span className="lbl">Kehadiran tim</span>
          <a href="#per-sesi" className="num" style={{ display: 'block', fontSize: 40, fontWeight: 700, lineHeight: 1 }}><CountUp value={rate} />% <span style={{ fontSize: 14 }}>↓</span></a>
          <div className="mut" style={{ fontSize: 13, marginTop: 4 }}>Target kelas Foundation 85% · {rate >= 85 ? 'tercapai' : `kurang ${85 - rate} poin`}</div>
        </div>
        <Go href="/coach/absensi" style={{ textAlign: 'right' }}>
          <div className="num" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{present}/{NAMES.length}</div>
          <div className="mut" style={{ fontSize: 12 }}>hadir hari ini ↗</div>
        </Go>
      </div>

      <span id="per-sesi" />
      <SectionHead title="Per sesi" href="/coach/jadwal" more="JADWAL ↗" />
      <div className="card" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${history.length}, minmax(0, 1fr))`, gap: 8, alignItems: 'end', height: 130 }}>
          {history.map((w, i) => {
            const today = i === history.length - 1;
            return (
              <Go key={w.label} href={sessionHref(w.label)} label={`${w.label}: ${w.present} dari ${NAMES.length} hadir`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{w.present}</span>
                <span className="grow-y" style={{ width: '100%', height: (w.present / NAMES.length) * 80, borderRadius: 8, background: today ? '#C94417' : '#111111', opacity: today ? 1 : 0.8 }} />
                <span className="mut" style={{ fontSize: 10, fontWeight: 600, textAlign: 'center', lineHeight: 1.1 }}>{w.label}</span>
              </Go>
            );
          })}
        </div>
        <div className="mut" style={{ fontSize: 12, marginTop: 8 }}>Ketuk batang untuk membuka sesi itu.</div>
      </div>

      {STATUSES.map(([st, tone, desc]) => {
        const names = NAMES.filter((n) => roll[n] === st);
        return (
          <section key={st} id={st.toLowerCase()} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <SectionHead title={`${st} hari ini · ${names.length}`} />
            <div className="card" style={{ padding: '2px 16px' }}>
              {names.length === 0 && (
                <Go href="/coach/absensi" className="row" style={{ padding: '12px 0', fontSize: 13 }}>
                  <span className="grow mut">Tidak ada pemain berstatus {st}. Ubah status di Absensi.</span>
                  <Chevron />
                </Go>
              )}
              {names.map((n, i) => (
                <Go key={n} href={playerHref(n)} className="row" style={{ padding: '10px 0', ...rowLine(i, names.length) }}>
                  <Initials name={n} size={32} />
                  <div className="grow">
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{n}</div>
                    <div className="mut" style={{ fontSize: 12 }}>{desc}</div>
                  </div>
                  <Pill tone={tone}>{st}</Pill>
                  <Chevron />
                </Go>
              ))}
            </div>
          </section>
        );
      })}

      <SectionHead title="Per pemain · 6 sesi" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {perPlayer.map((p, i) => (
          <Go key={p.name} href={playerHref(p.name)} style={{ display: 'grid', gridTemplateColumns: '1fr 70px 40px', gap: 10, alignItems: 'center', padding: '10px 0', ...rowLine(i, perPlayer.length) }}>
            <span style={{ fontSize: 14, fontWeight: 600, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
            <Bar value={p.pct} color={p.pct < 85 ? '#C94417' : '#1E6B3A'} />
            <span className="num" style={{ fontSize: 12, fontWeight: 600, textAlign: 'right' }}>{p.attended}/6</span>
          </Go>
        ))}
      </div>

      <SectionHead title="Riwayat Raka" href="/coach/pemain" more="PROFIL ↗" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {state.training.map((t, i) => (
          <Go key={t.meta + i} href={detail('training', i)} className="row" style={{ padding: '10px 0', ...rowLine(i, state.training.length) }}>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{t.meta}</div>
            </div>
            <Pill tone={t.status === 'Hadir' ? 'ok' : t.status === 'Izin' ? 'warn' : 'muted'}>{t.status}</Pill>
            <Chevron />
          </Go>
        ))}
      </div>
    </Screen>
  );
}
