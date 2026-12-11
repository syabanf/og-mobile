'use client';

import { useState } from 'react';
import { CountUp, Go, Ring, Screen, Spark, Tilt } from '@/components/ui';
import { BADGE_TOTAL, GAMES, RAKA, detail } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Bar, SectionHead } from '../_parts';
import { Court, CourtLegend, ZoneSheet, type CourtMode } from './_court';
import { METRICS, SERIES_GAMES, attrId, metric, num } from './_metrics';
import { HABITS, PLAY_TYPES, ZONES, pct, zoneTotal } from './_zones';

const TILES = ['poin', 'assist', 'rebound', 'fg'];

/** Assessment skills (state.assessment.scores order) and the metric page each one explains. */
const SKILLS: [string, string][] = [['Dribel', 'skill'], ['Passing', 'assist'], ['Shooting', 'fg'], ['Defense', 'atletik'], ['Baca permainan', 'iq']];

export default function PlayerStatistik() {
  const { state } = useStore();
  const skor = metric('skor')!;
  const poin = metric('poin')!;
  const skills = SKILLS.map(([k, id], i) => ({ k, id, v: state.assessment.scores[i] ?? 0 })).sort((a, b) => b.v - a.v);
  const ptsMax = Math.max(...poin.series) * 1.15;
  const [mode, setMode] = useState<CourtMode>('freq');
  const [picked, setPicked] = useState<string | null>(null);
  const totals = ZONES.map((z) => ({ z, t: zoneTotal(z) }));
  const fav = totals.reduce((x, y) => (y.t[1] > x.t[1] ? y : x));
  const hot = totals.filter((x) => x.t[1] >= 8).reduce((x, y) => (pct(...y.t) > pct(...x.t) ? y : x));
  const cold = totals.filter((x) => x.t[1] >= 8).reduce((x, y) => (pct(...y.t) < pct(...x.t) ? y : x));

  return (
    <Screen role="player">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 8 }}>
        <div><span className="lbl">Musim Perdana · U15</span><h1 className="h1" style={{ marginTop: 2 }}>Statistik</h1></div>
        <Go href="/player/riwayat" className="pill" style={{ background: '#111', color: '#fff' }}>Riwayat ↗</Go>
      </div>

      <Tilt style={{ borderRadius: 24 }}>
      <Go href="/player/statistik/skor" className="ink" style={{ padding: '16px 18px', display: 'flex', gap: 16, alignItems: 'center' }}>
        <Ring value={RAKA.score} size={88} label="SKOR OBL" />
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <span className="lbl">Ringkasan</span>
          <span style={{ fontSize: 22, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>{RAKA.level}</span>
          <span style={{ fontSize: 12.5, color: '#CFC8C0', lineHeight: 1.35 }}>
            Naik {skor.value - skor.last} poin dari bulan lalu. #{skor.teamRank[0]} di tim, #{skor.leagueRank[0]} dari {skor.leagueRank[1]} pemain U15.
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#F29A74' }}>DETAIL SKOR ↗</span>
        </div>
      </Go>
      </Tilt>

      <SectionHead label="Statistik per laga" />
      <div className="grid2">
        {TILES.map((id, i) => {
          const m = metric(id)!;
          const d = Math.round((m.value - m.last) * 10) / 10;
          return (
            <Go key={id} href={'/player/statistik/' + id} className="card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 28, height: 26, borderRadius: 8, background: i === 0 ? '#C94417' : 'rgba(17,17,17,0.07)', color: i === 0 ? '#fff' : '#111', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{m.short}</span>
                <span className="mut" style={{ fontSize: 12, fontWeight: 600, minWidth: 0 }}>{m.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 }}>
                <span className="num" style={{ fontSize: 26, fontWeight: 600, lineHeight: 1 }}><CountUp value={m.value} />{m.unit}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: d >= 0 ? '#1E6B3A' : '#A3350F' }}>{d >= 0 ? '▲' : '▼'} {num(Math.abs(d), m.unit)}</span>
              </div>
              <Spark values={m.series} color={i === 0 ? '#C94417' : '#111111'} />
            </Go>
          );
        })}
      </div>

      <div className="grid4">
        {RAKA.attrs.map((a) => (
          <Go key={a.k} href={'/player/statistik/' + attrId(a.k)} className="card" style={{ padding: '10px 4px', textAlign: 'center', borderRadius: 16 }}>
            <div className="num" style={{ fontSize: 22, fontWeight: 600, color: '#C94417', lineHeight: 1.1 }}><CountUp value={a.v} /></div>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em' }}>{a.k}</div>
          </Go>
        ))}
      </div>

      <SectionHead label="Tren poin · ketuk laga" more="DETAIL ↗" href="/player/statistik/poin" />
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, alignItems: 'end', height: 170, padding: '14px 16px 10px' }}>
        {poin.series.map((v, i) => {
          const g = SERIES_GAMES[i];
          const last = i === poin.series.length - 1;
          return (
            <Go key={g.id} href={detail('game', g.id)} label={`${g.meta}: ${v} poin`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, height: '100%', justifyContent: 'flex-end' }}>
              <span className="num" style={{ fontSize: 12, fontWeight: 600, color: last ? '#A3350F' : '#57524D' }}>{v}</span>
              <span className="grow-y" style={{ width: '60%', height: `${(v / ptsMax) * 100}px`, borderRadius: 8, background: last ? '#C94417' : '#111' }} />
              <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{g.meta.split(' · ')[0]}</span>
            </Go>
          );
        })}
      </div>

      <SectionHead label="Kamu vs rata-rata U15" more="KLASEMEN ↗" href="/player/klasemen#pemain" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 16px' }}>
        <div className="row mut" style={{ gap: 14, fontSize: 12, fontWeight: 600, padding: '4px 0' }}>
          <span className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#C94417' }} />Raka</span>
          <span className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#B9B3AC' }} />Rata-rata liga</span>
        </div>
        {TILES.map((id) => {
          const m = metric(id)!;
          const max = m.top.v * 1.15;
          return (
            <Go key={id} href={'/player/statistik/' + id} style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <b>{m.label.replace(' per laga', '')} ↗</b>
                <span className="num"><b style={{ color: m.value >= m.league ? '#1E6B3A' : '#A3350F' }}>{num(m.value, m.unit)}</b><span className="mut"> / {num(m.league, m.unit)}</span></span>
              </div>
              <Bar value={m.value / max} color="#C94417" label={`${m.label} Raka ${num(m.value, m.unit)}`} />
              <Bar value={m.league / max} color="#B9B3AC" height={4} label={`${m.label} rata-rata liga ${num(m.league, m.unit)}`} />
            </Go>
          );
        })}
      </div>

      <SectionHead label="Hot zone" more="ANALISIS ZONA ↗" href="/player/statistik/zona" />
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)' }}>
            {([['freq', 'Frekuensi'], ['acc', 'Akurasi']] as const).map(([k, t]) => (
              <button key={k} type="button" className={mode === k ? 'on' : ''} aria-pressed={mode === k} onClick={() => setMode(k)} style={{ height: 32, color: mode === k ? '#111' : '#fff', background: mode === k ? '#fff' : 'transparent' }}>{t}</button>
            ))}
        </div>
        <Court mode={mode} selected={picked ?? undefined} onPick={setPicked} />
        <CourtLegend mode={mode} />
        <div className="grid3" style={{ gap: 6 }}>
          {[{ k: 'Paling sering', x: fav }, { k: 'Paling panas', x: hot }, { k: 'Paling dingin', x: cold }].map(({ k, x }) => (
            <button key={k} type="button" onClick={() => setPicked(x.z.id)} style={{ background: 'rgba(255,255,255,0.08)', border: 0, borderRadius: 12, padding: '8px 10px', textAlign: 'left', color: '#fff', cursor: 'pointer', font: 'inherit' }}>
              <div className="mut" style={{ fontSize: 10.5, fontWeight: 600 }}>{k}</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.2 }}>{x.z.label}</div>
              <div className="num" style={{ fontSize: 12, color: '#F29A74' }}>{x.t[0]}/{x.t[1]} · {pct(...x.t)}%</div>
            </button>
          ))}
        </div>
        <span className="mut" style={{ fontSize: 12 }}>Ketuk zona untuk rincian per laga.</span>
      </div>

      <SectionHead label="Kebiasaan main" more="DETAIL ↗" href="/player/statistik/zona#kebiasaan" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PLAY_TYPES.map((p, i) => (
            <Go key={p.k} href="/player/statistik/zona#kebiasaan" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 90px 34px', gap: 8, alignItems: 'center', fontSize: 13 }}>
              <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.k}</span>
              <Bar value={p.share / 35} color={i === 0 ? '#C94417' : '#111'} label={`${p.k} ${p.share}%`} />
              <span className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{p.share}%</span>
            </Go>
          ))}
        </div>
        <div className="grid2" style={{ gap: 8 }}>
          {HABITS.map((h) => (
            <Go key={h.k} href={h.href} style={{ background: 'rgba(17,17,17,0.04)', borderRadius: 14, padding: '10px 12px' }}>
              <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{h.k}</div>
              <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25 }}>{h.v} ↗</div>
            </Go>
          ))}
        </div>
      </div>

      <SectionHead label={state.assessment.sent ? 'Skill teratas · asesmen coach' : 'Skill teratas · draf asesmen'} more="COACH ↗" href={detail('coach', 'dimas')} />
      <div className="card" style={{ padding: '6px 16px' }}>
        {skills.map((s, i) => (
          <Go key={s.k} href={'/player/statistik/' + s.id} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span className="num mut" style={{ width: 16, fontSize: 12, fontWeight: 600 }}>{i + 1}</span>
            <span className="grow" style={{ fontSize: 14, fontWeight: 600 }}>{s.k}</span>
            <div role="img" aria-label={`${s.k} ${s.v} dari 5`} style={{ display: 'flex', gap: 3 }}>
              {[1, 2, 3, 4, 5].map((n) => <span key={n} style={{ width: 14, height: 6, borderRadius: 3, background: n <= s.v ? (i === 0 ? '#C94417' : '#111') : 'rgba(17,17,17,0.1)' }} />)}
            </div>
          </Go>
        ))}
        <div className="mut" style={{ fontSize: 12, padding: '4px 0 10px' }}>{state.assessment.sent ? 'Dari asesmen Coach Dimas. Dikirim juga ke Ibu Sari.' : 'Coach Dimas belum mengirim asesmen bulan ini.'}</div>
      </div>

      <Go href="/player/badge" className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 36, height: 36, borderRadius: '50%', background: '#111', color: '#E3B341', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>ME</span>
        <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>Badge {state.badges.length} / {BADGE_TOTAL}</b><span className="mut" style={{ fontSize: 12 }}>Mata Elang sudah Emas</span></span>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em' }}>LIHAT ↗</span>
      </Go>

      <SectionHead label="Laga terakhir" href="/player/riwayat" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.id} href={detail('game', g.id)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span className="num" style={{ width: 28, height: 28, borderRadius: 9, background: g.wl === 'M' ? '#E3F1E7' : '#FBE3D8', color: g.wl === 'M' ? '#1E6B3A' : '#8E2F0C', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{g.wl}</span>
            <div className="grow" style={{ minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600 }}>{g.vs}</div><div className="mut" style={{ fontSize: 12 }}>{g.meta}</div></div>
            <div style={{ textAlign: 'right' }}><div className="num" style={{ fontSize: 14, fontWeight: 600 }}>{g.score}</div><div className="num mut" style={{ fontSize: 11 }}>{g.line}</div></div>
          </Go>
        ))}
      </div>

      <ZoneSheet id={picked} onClose={() => setPicked(null)} />

      <div className="mut" style={{ fontSize: 12, textAlign: 'center' }}>{METRICS.length} metrik dicatat scorer resmi OBL dan coach. Ketuk angka mana saja untuk rinciannya.</div>
    </Screen>
  );
}
