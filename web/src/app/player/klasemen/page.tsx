'use client';

import { useState } from 'react';
import { BackLink, Go, Pill, Screen } from '@/components/ui';
import { GAMES, detail } from '@/lib/data';
import { STANDINGS } from '../_data';
import { SectionHead } from '../_parts';

/** Group B after 4 games, same format as group A. */
const GROUP_B = [
  { team: 'Banteng Utara', w: 4, l: 0, pf: 281, pa: 214 },
  { team: 'Satria Barat', w: 3, l: 1, pf: 250, pa: 229 },
  { team: 'Elang Selatan', w: 1, l: 3, pf: 222, pa: 248 },
  { team: 'Merpati Timur', w: 0, l: 4, pf: 198, pa: 260 }
];

/** U15 top scorers. `id` is a player detail id when the player has a profile, `metric` the stat page it explains. */
const LEADERS = [
  { id: 'bima', name: 'Bima Santoso', team: 'Garuda Muda BC', v: '15,1 PTS', metric: 'poin' },
  { id: 'raka', name: 'Raka Pratama', team: 'Garuda Muda BC', v: '12,4 PTS', metric: 'poin', me: true },
  { id: 'kevin', name: 'Kevin Halim', team: 'Garuda Muda BC', v: '8,2 REB', metric: 'rebound' },
  { id: 'raka', name: 'Raka Pratama', team: 'Garuda Muda BC', v: '5,3 AST', metric: 'assist', me: true }
];

const NEXT = [
  { when: 'Sab 19 Des · 16.00', vs: 'Garuda Muda BC vs Elang Timur', href: '/player/jadwal#laga-5', me: true },
  { when: 'Sab 19 Des · 18.00', vs: 'Satria Selatan vs Rajawali Utara', href: '#tabel' },
  { when: 'Min 20 Des · 16.00', vs: 'Banteng Barat vs Merpati Pusat', href: '#tabel' }
];

const COLS = '20px minmax(0, 1fr) 24px 24px 36px 32px';

export default function PlayerKlasemen() {
  const [group, setGroup] = useState<'A' | 'B'>('A');
  const rows = group === 'A' ? STANDINGS : GROUP_B;
  const me = STANDINGS.find((t) => t.me)!;
  const rank = STANDINGS.indexOf(me) + 1;

  return (
    <Screen role="player" tab="/player">
      <div className="row">
        <BackLink href="/player" label="Kembali ke beranda" />
        <div className="grow"><span className="lbl">Musim Perdana · U15</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Klasemen</h1></div>
      </div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Garuda Muda BC · Grup A</span>
        <div className="grid3">
          <Go href="#tabel"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>#{rank}</div><div className="mut" style={{ fontSize: 12 }}>peringkat ↗</div></Go>
          <Go href="/player/riwayat"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{me.w}-{me.l}</div><div className="mut" style={{ fontSize: 12 }}>menang-kalah ↗</div></Go>
          <Go href="/player/statistik/poin"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>+{me.pf - me.pa}</div><div className="mut" style={{ fontSize: 12 }}>selisih poin ↗</div></Go>
        </div>
        <span className="mut" style={{ fontSize: 12.5 }}>Dua tim teratas tiap grup lolos ke final four, 23–24 Jan 2027.</span>
      </div>

      <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        {(['A', 'B'] as const).map((g) => (
          <button key={g} type="button" className={g === group ? 'on' : ''} aria-pressed={g === group} onClick={() => setGroup(g)}>Grup {g}</button>
        ))}
      </div>

      <div id="tabel" className="card" style={{ padding: '6px 16px' }}>
        <div className="mut" style={{ display: 'grid', gridTemplateColumns: COLS, gap: 6, fontSize: 11, fontWeight: 600, padding: '8px 0', letterSpacing: '0.06em' }}>
          <span>#</span><span>TIM</span><span>M</span><span>K</span><span>+/-</span><span style={{ textAlign: 'right' }}>POIN</span>
        </div>
        {rows.map((t, i) => {
          const mine = 'me' in t && t.me;
          const inner = (
            <>
              <span>{i + 1}</span>
              <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.team}</span>
              <span>{t.w}</span><span>{t.l}</span><span>{t.pf - t.pa > 0 ? '+' : ''}{t.pf - t.pa}</span>
              <span style={{ textAlign: 'right', fontWeight: 600 }}>{t.w * 2 + t.l}</span>
            </>
          );
          const style = { display: 'grid', gridTemplateColumns: COLS, gap: 6, alignItems: 'center', fontSize: 14, padding: '10px 0', borderTop: '1px solid rgba(17,17,17,0.08)', color: mine ? '#C94417' : '#111', background: i < 2 ? 'linear-gradient(90deg, rgba(227,241,231,0.6), transparent)' : undefined } as const;
          const game = GAMES.find((g) => g.vs.includes(t.team));
          return mine ? <Go key={t.team} href="/player/riwayat" className="num" style={style}>{inner}</Go>
            : game ? <Go key={t.team} href={detail('game', game.id)} className="num" style={style} label={`${t.team}, laga ${game.meta}`}>{inner}</Go>
              : <Go key={t.team} href="#jadwal" className="num" style={style}>{inner}</Go>;
        })}
        <p className="mut" style={{ fontSize: 12, padding: '8px 0' }}>Menang 2 poin, kalah 1 poin (FIBA). Hijau: zona lolos. Ketuk lawan untuk laga melawan Garuda Muda.</p>
      </div>

      <SectionHead label="Laga Garuda Muda" href="/player/riwayat" />
      <div className="row" style={{ gap: 8 }}>
        {[...GAMES].reverse().map((g) => (
          <Go key={g.id} href={detail('game', g.id)} className="card" style={{ flex: 1, padding: '10px 6px', textAlign: 'center' }}>
            <Pill tone={g.wl === 'M' ? 'ok' : 'warn'}>{g.wl === 'M' ? 'Menang' : 'Kalah'}</Pill>
            <div className="num" style={{ fontSize: 13, fontWeight: 600, marginTop: 6 }}>{g.score}</div>
            <div className="mut" style={{ fontSize: 11 }}>{g.meta.split(' · ')[0]}</div>
          </Go>
        ))}
      </div>

      <SectionHead label={<span id="pemain">Pemain terbaik U15</span>} more="STATISTIK ↗" href="/player/statistik" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {LEADERS.map((p, i) => (
          <div key={p.name + p.v} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span className="num mut" style={{ width: 16, fontSize: 12, fontWeight: 600 }}>{i + 1}</span>
            <Go href={detail('player', p.id)} className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: p.me ? '#C94417' : '#111' }}>{p.name}{p.me ? ' (kamu)' : ''} ↗</div>
              <div className="mut" style={{ fontSize: 12 }}>{p.team}</div>
            </Go>
            <Go href={'/player/statistik/' + p.metric} className="pill" style={{ background: 'rgba(17,17,17,0.06)' }}>{p.v}</Go>
          </div>
        ))}
      </div>

      <SectionHead label={<span id="jadwal">Jadwal pekan depan</span>} href="/player/jadwal" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {NEXT.map((n, i) => (
          <Go key={n.vs} href={n.href} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: n.me ? '#C94417' : '#111' }}>{n.vs}</div>
              <div className="mut" style={{ fontSize: 12 }}>{n.when}</div>
            </div>
            <span aria-hidden="true">↗</span>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
