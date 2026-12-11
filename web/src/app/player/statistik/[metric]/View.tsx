'use client';

import { useParams } from 'next/navigation';
import { Avatar, BackLink, CountUp, Go, KV, Screen } from '@/components/ui';
import { BADGES, PEOPLE, TIERS, detail } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Bar, SectionHead } from '../../_parts';
import { METRICS, SERIES_GAMES, metric, num } from '../_metrics';
import { ZONES, pct, zoneTotal } from '../_zones';

export default function View() {
  const { metric: id } = useParams<{ metric: string }>();
  const { state } = useStore();
  const m = metric(id);

  if (!m) {
    return (
      <Screen role="player" tab="/player/statistik">
        <div className="row">
          <BackLink href="/player/statistik" label="Kembali ke statistik" />
          <div><span className="lbl">Statistik</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Data tidak ditemukan</h1></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ fontSize: 14 }}>Metrik “{id}” tidak ada. Pilih salah satu di bawah.</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {METRICS.map((x) => <Go key={x.id} href={'/player/statistik/' + x.id} className="chip">{x.label}</Go>)}
          </div>
        </div>
      </Screen>
    );
  }

  const delta = Math.round((m.value - m.last) * 10) / 10;
  const up = delta >= 0;
  const max = Math.max(...m.series, m.top.v) * 1.1;
  const games = m.series.map((v, i) => ({ v, g: SERIES_GAMES[i] }));
  const best = games.reduce((a, b) => (b.v > a.v ? b : a));
  const worst = games.reduce((a, b) => (b.v < a.v ? b : a));
  const compare = [
    { k: 'Raka', v: m.value, color: '#C94417' },
    { k: 'Rata-rata U15 · 84 pemain', v: m.league, color: '#B9B3AC' },
    { k: 'Terbaik: ' + m.top.name, v: m.top.v, color: '#111111' }
  ];
  const others = METRICS.filter((x) => x.id !== m.id);

  return (
    <Screen role="player" tab="/player/statistik">
      <div className="row">
        <BackLink href="/player/statistik" label="Kembali ke statistik" />
        <div className="grow" style={{ minWidth: 0 }}><span className="lbl">Statistik · {m.short}</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.05, textTransform: 'uppercase' }}>{m.label}</h1></div>
      </div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="lbl">{m.seriesLabel === 'Nilai' || m.id === 'skor' ? 'Nilai saat ini' : 'Rata-rata musim'}</span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
          <span className="num" style={{ fontSize: 56, fontWeight: 600, lineHeight: 1 }}><CountUp value={m.value} />{m.unit}</span>
          <span style={{ fontSize: 14, fontWeight: 600, color: up ? '#7FD69B' : '#F29A74' }}>{up ? '▲' : '▼'} {num(Math.abs(delta), m.unit)} dari bulan lalu</span>
        </div>
        <div className="mut" style={{ fontSize: 12.5 }}>Bulan lalu {num(m.last, m.unit)} · Musim Perdana U15</div>
        <div className="grid2" style={{ marginTop: 6 }}>
          <Go href="/player/klasemen#pemain" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 10 }}>
            <div className="num" style={{ fontSize: 20, fontWeight: 600 }}>#{m.teamRank[0]}<span className="mut" style={{ fontSize: 13 }}> / {m.teamRank[1]}</span></div>
            <div className="mut" style={{ fontSize: 12 }}>di Garuda Muda BC ↗</div>
          </Go>
          <Go href="/player/klasemen#pemain" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: 10 }}>
            <div className="num" style={{ fontSize: 20, fontWeight: 600 }}>#{m.leagueRank[0]}<span className="mut" style={{ fontSize: 13 }}> / {m.leagueRank[1]}</span></div>
            <div className="mut" style={{ fontSize: 12 }}>di liga U15 ↗</div>
          </Go>
        </div>
      </div>

      <SectionHead label={`${m.seriesLabel} per laga · ketuk batang`} />
      <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10, alignItems: 'end', height: 210, padding: '16px 16px 12px' }}>
        {games.map(({ v, g }) => {
          const isBest = g.id === best.g.id;
          return (
            <Go key={g.id} href={detail('game', g.id)} label={`${g.meta}: ${num(v, m.unit)}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
              <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{num(v, m.unit)}</span>
              <span className="grow-y" style={{ width: '70%', height: `${(v / max) * 130}px`, borderRadius: 8, background: isBest ? '#C94417' : '#111' }} />
              <span className="mut" style={{ fontSize: 11, fontWeight: 600, textAlign: 'center' }}>{g.meta.split(' · ')[0]}</span>
            </Go>
          );
        })}
      </div>

      <div className="grid2">
        {[{ k: 'Laga terbaik', x: best }, { k: 'Laga terberat', x: worst }].map(({ k, x }) => (
          <Go key={k} href={detail('game', x.g.id)} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="lbl">{k}</span>
            <span className="num" style={{ fontSize: 24, fontWeight: 600 }}>{num(x.v, m.unit)}</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{x.g.vs}</span>
            <span className="mut" style={{ fontSize: 12 }}>{x.g.meta} · {x.g.score} ↗</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Dibanding liga" more="KLASEMEN ↗" href="/player/klasemen" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {compare.map((c) => (
          <div key={c.k} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}><b style={{ minWidth: 0 }}>{c.k}</b><span className="num">{num(c.v, m.unit)}</span></div>
            <Bar value={c.v / max} color={c.color} label={`${c.k} ${num(c.v, m.unit)}`} />
          </div>
        ))}
      </div>

      {m.id === 'fg' && (
        <>
          <SectionHead label="Per zona tembakan" more="HOT ZONE ↗" href="/player/statistik/zona" />
          <div className="card" style={{ padding: '4px 16px' }}>
            {ZONES.map((z, i) => {
              const [zm, za] = zoneTotal(z);
              return (
                <Go key={z.id} href={'/player/statistik/zona#' + z.id} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
                  <span className="grow" style={{ fontSize: 14, fontWeight: 600 }}>{z.label}</span>
                  <span className="num mut" style={{ fontSize: 12 }}>{zm}/{za}</span>
                  <span className="num" style={{ width: 44, textAlign: 'right', fontWeight: 600 }}>{pct(zm, za)}%</span>
                </Go>
              );
            })}
          </div>
        </>
      )}

      <SectionHead label="Catatan coach" more="PROFIL COACH ↗" href={detail('coach', 'dimas')} />
      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <Avatar src={PEOPLE.dimas.photo} alt={'Coach ' + PEOPLE.dimas.name} size={36} />
        <div className="grow">
          <b style={{ fontSize: 14 }}>Coach Dimas</b>
          <p style={{ fontSize: 13.5, lineHeight: 1.45, marginTop: 2 }}>{m.coach}</p>
          {state.feedback[0] && <p className="mut" style={{ fontSize: 12, marginTop: 6 }}>Feedback terakhir: {state.feedback[0].game}, {state.feedback[0].sentAt}.</p>}
        </div>
      </div>

      <SectionHead label="Badge terkait" more="SEMUA BADGE ↗" href="/player/badge" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {m.badges.map((bid, i) => {
          const b = BADGES.find((x) => x.id === bid);
          if (!b) return null;
          const [tier, color] = TIERS[state.badges.includes(b.id) ? b.tier : 0];
          return (
            <Go key={b.id} href={detail('badge', b.id)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: color, flex: 'none' }} />
              <div className="grow" style={{ minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600 }}>{b.name}</div><div className="mut" style={{ fontSize: 12 }}>{b.progress}</div></div>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{tier} ↗</span>
            </Go>
          );
        })}
      </div>

      <SectionHead label="Cara menghitung" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <p style={{ fontSize: 13.5, lineHeight: 1.45 }}>{m.how}</p>
        <KV k="Sumber" v="Scorer resmi OBL" />
        <KV k="Diperbarui" v="Setelah wasit menutup box score" />
      </div>

      <SectionHead label="Metrik lain" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {others.map((x) => (
          <Go key={x.id} href={'/player/statistik/' + x.id} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 130, padding: 12, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{x.short}</span>
            <span className="num" style={{ fontSize: 20, fontWeight: 600 }}>{num(x.value, x.unit)}</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>{x.label}</span>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
