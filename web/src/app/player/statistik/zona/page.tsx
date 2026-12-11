'use client';

import { useState } from 'react';
import { Avatar, BackLink, Go, Screen } from '@/components/ui';
import { PEOPLE, detail } from '@/lib/data';
import { Bar, SectionHead } from '../../_parts';
import { Court, CourtLegend, ZoneSheet, type CourtMode } from '../_court';
import { SERIES_GAMES } from '../_metrics';
import { HABITS, PLAY_TYPES, ZONES, pct, zoneTotal } from '../_zones';

export default function PlayerZona() {
  const [mode, setMode] = useState<CourtMode>('freq');
  const [picked, setPicked] = useState<string | null>(null);
  const rows = ZONES.map((z) => {
    const [m, a] = zoneTotal(z);
    return { z, m, a, p: pct(m, a), diff: pct(m, a) - z.lastPct };
  });
  const all = rows.reduce((s, r) => [s[0] + r.m, s[1] + r.a], [0, 0]);
  const three = rows.filter((r) => r.z.three).reduce((s, r) => [s[0] + r.m, s[1] + r.a], [0, 0]);
  const paint = rows.find((r) => r.z.id === 'paint')!;
  const perGame = SERIES_GAMES.map((g, i) => {
    const two = ZONES.filter((z) => !z.three).reduce((s, z) => [s[0] + z.games[i][0], s[1] + z.games[i][1]], [0, 0]);
    const tre = ZONES.filter((z) => z.three).reduce((s, z) => [s[0] + z.games[i][0], s[1] + z.games[i][1]], [0, 0]);
    return { g, two, tre };
  });

  return (
    <Screen role="player" tab="/player/statistik">
      <div className="row">
        <BackLink href="/player/statistik" label="Kembali ke statistik" />
        <div className="grow" style={{ minWidth: 0 }}><span className="lbl">Statistik · 4 laga liga</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.05, textTransform: 'uppercase' }}>Zona tembakan</h1></div>
      </div>

      <div className="grid3">
        <Go href="/player/statistik/fg" className="ink" style={{ padding: 12, borderRadius: 18 }}>
          <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{pct(all[0], all[1])}%</div><div className="mut" style={{ fontSize: 11.5 }}>FG · {all[0]}/{all[1]} ↗</div>
        </Go>
        <button type="button" className="card" onClick={() => setPicked('paint')} style={{ padding: 12, borderRadius: 18, textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer' }}>
          <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{paint.p}%</div><div className="mut" style={{ fontSize: 11.5 }}>Paint · {paint.m}/{paint.a}</div>
        </button>
        <button type="button" className="card" onClick={() => setPicked('top3')} style={{ padding: 12, borderRadius: 18, textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer' }}>
          <div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{pct(three[0], three[1])}%</div><div className="mut" style={{ fontSize: 11.5 }}>3 poin · {three[0]}/{three[1]}</div>
        </button>
      </div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)' }}>
          {([['freq', 'Frekuensi'], ['acc', 'Akurasi']] as const).map(([k, t]) => (
            <button key={k} type="button" aria-pressed={mode === k} onClick={() => setMode(k)} style={{ height: 32, color: mode === k ? '#111' : '#fff', background: mode === k ? '#fff' : 'transparent' }}>{t}</button>
          ))}
        </div>
        <Court mode={mode} selected={picked ?? undefined} onPick={setPicked} />
        <CourtLegend mode={mode} />
      </div>

      <SectionHead label="Per zona · vs November" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {rows.map((r, i) => (
          <button key={r.z.id} id={r.z.id} type="button" onClick={() => setPicked(r.z.id)} className="row"
            style={{ width: '100%', padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'none', borderLeft: 0, borderRight: 0, borderBottom: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}>
            <span className="grow" style={{ fontSize: 14, fontWeight: 600, minWidth: 0 }}>{r.z.label}</span>
            <span className="num mut" style={{ fontSize: 12 }}>{r.m}/{r.a}</span>
            <span className="num" style={{ width: 40, textAlign: 'right', fontWeight: 600 }}>{r.p}%</span>
            <span className="num" style={{ width: 44, textAlign: 'right', fontSize: 12, fontWeight: 600, color: r.diff >= 0 ? '#1E6B3A' : '#A3350F' }}>{r.diff >= 0 ? '▲' : '▼'}{Math.abs(r.diff)}</span>
          </button>
        ))}
      </div>

      <SectionHead label="Per laga · 2 poin vs 3 poin" />
      <div className="grid2">
        {perGame.map(({ g, two, tre }) => (
          <Go key={g.id} href={detail('game', g.id)} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{g.meta.split(' · ')[0]} · {g.vs.replace('vs ', '')}</span>
            <span className="mut" style={{ fontSize: 11.5 }}>2P {two[0]}/{two[1]} · {pct(two[0], two[1])}%</span>
            <Bar value={pct(two[0], two[1]) / 100} color="#111" />
            <span className="mut" style={{ fontSize: 11.5 }}>3P {tre[0]}/{tre[1]} · {pct(tre[0], tre[1])}%</span>
            <Bar value={pct(tre[0], tre[1]) / 100} color="#C94417" />
          </Go>
        ))}
      </div>

      <SectionHead label={<span id="kebiasaan">Kebiasaan main</span>} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {PLAY_TYPES.map((p, i) => (
          <div key={p.k} style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: 13.5 }}><b>{p.k}</b><span className="num">{p.share}% · {p.ppp.toLocaleString('id-ID')} PPP</span></div>
            <Bar value={p.share / 35} color={p.ppp >= 1 ? '#1E6B3A' : p.ppp < 0.75 ? '#A3350F' : '#111'} label={`${p.k} ${p.share}% penguasaan bola`} />
          </div>
        ))}
        <p className="mut" style={{ fontSize: 12, padding: '4px 0 10px' }}>PPP: poin per penguasaan bola. Hijau di atas 1,0, merah di bawah 0,75.</p>
      </div>
      <div className="grid2">
        {HABITS.map((h) => (
          <Go key={h.k} href={h.href === '/player/statistik/zona#kebiasaan' ? '/player/statistik/skill' : h.href} className="card" style={{ padding: 12 }}>
            <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{h.k}</div>
            <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25 }}>{h.v} ↗</div>
          </Go>
        ))}
      </div>

      <SectionHead label="Saran coach" more="PROFIL ↗" href={detail('coach', 'dimas')} />
      <Go href={detail('class', 'shoot')} className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <Avatar src={PEOPLE.dimas.photo} alt="" size={36} />
        <div className="grow">
          <b style={{ fontSize: 14 }}>Coach Dimas</b>
          <p style={{ fontSize: 13.5, lineHeight: 1.45, marginTop: 2 }}>Drive kiri cuma 9% dan hasilnya 0,74 PPP. Lawan sudah membaca kamu selalu ke kanan. Latih layup kiri dan pull-up dari sayap kiri di kelas Shooting Form, Sabtu 08.00.</p>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#A3350F' }}>LIHAT KELAS ↗</span>
        </div>
      </Go>

      <ZoneSheet id={picked} onClose={() => setPicked(null)} />
    </Screen>
  );
}
