'use client';

import { useState } from 'react';
import { BackLink, Go, Pill, Screen } from '@/components/ui';
import { detail } from '@/lib/data';
import { Bar, FIXTURES, OWN_CLUB, STANDINGS, SectionHead, clubSlug } from '../_parts';

const METRICS = [
  { k: 'pts', label: 'Poin', league: 59.6 },
  { k: 'reb', label: 'Rebound', league: 36.1 },
  { k: 'ast', label: 'Assist', league: 12.8 },
  { k: 'to', label: 'Turnover', league: 15.7 }
] as const;

export default function KlubStatistik() {
  const [metric, setMetric] = useState<(typeof METRICS)[number]['k']>('pts');
  const played = FIXTURES.filter((f) => f.id);
  const next = FIXTURES.filter((f) => !f.id);
  const m = METRICS.find((x) => x.k === metric)!;
  const values = played.map((f) => f[metric]);
  const peak = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const won = played.filter((f) => f.wl === 'M').length;
  const rank = STANDINGS.findIndex(([c]) => c === OWN_CLUB) + 1;

  return (
    <Screen role="klub" tab="/klub/liga">
      <div className="row"><BackLink href="/klub/liga" /><div className="grow"><span className="lbl">{OWN_CLUB} · U15</span><h1 className="h1" style={{ fontSize: 28 }}>Statistik tim</h1></div></div>

      <div className="accent grid3" style={{ padding: '16px 18px', borderRadius: 24 }}>
        <div><div className="num" style={{ fontSize: 28, fontWeight: 700 }}>#{rank}</div><div style={{ fontSize: 12 }}>klasemen</div></div>
        <div><div className="num" style={{ fontSize: 28, fontWeight: 700 }}>{won}–{played.length - won}</div><div style={{ fontSize: 12 }}>menang–kalah</div></div>
        <div><div className="num" style={{ fontSize: 28, fontWeight: 700 }}>{played.length}/{FIXTURES.length}</div><div style={{ fontSize: 12 }}>laga dimainkan</div></div>
      </div>

      <div className="seg" role="tablist" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {METRICS.map((x) => <button key={x.k} type="button" role="tab" aria-selected={x.k === metric} className={x.k === metric ? 'on' : undefined} onClick={() => setMetric(x.k)}>{x.label}</button>)}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span><span className="num" style={{ fontSize: 24, fontWeight: 600 }}>{avg.toLocaleString('id-ID', { maximumFractionDigits: 1 })}</span><span className="mut" style={{ fontSize: 13 }}> {m.label.toLowerCase()} per laga</span></span>
          <span className="mut num" style={{ fontSize: 12 }}>liga {m.league.toLocaleString('id-ID')}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${played.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end', height: 110 }}>
          {played.map((f) => (
            <Go key={f.id} href={detail('game', f.id)} label={`Laga ${f.n}: ${f[metric]} ${m.label}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
              <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{f[metric]}</span>
              <span className="grow-y" style={{ width: '100%', height: `${(f[metric] / peak) * 70}px`, borderRadius: 8, background: f.wl === 'M' ? '#C94417' : '#B9B3AC' }} />
              <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>L{f.n}</span>
            </Go>
          ))}
        </div>
        <span className="mut" style={{ fontSize: 12 }}>Batang oranye menang, abu-abu kalah. Ketuk batang untuk membuka laga.</span>
      </div>

      <SectionHead lbl="Hasil per laga" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {played.map((f, i) => (
          <Go key={f.id} href={detail('game', f.id)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: 14.5 }}>Laga {f.n} vs {f.vs}</b>
              <span className="mut num" style={{ fontSize: 12 }}>{f.date} · {f.reb} REB · {f.ast} AST · {f.to} TO</span>
            </span>
            <Pill tone={f.wl === 'M' ? 'ok' : 'warn'}>{f.wl} {f.score}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Rata-rata vs liga" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {METRICS.map((x) => {
          const own = played.reduce((s, f) => s + f[x.k], 0) / played.length;
          return (
            <button key={x.k} type="button" onClick={() => setMetric(x.k)} style={{ display: 'flex', flexDirection: 'column', gap: 5, border: 0, background: 'transparent', padding: 0, textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 13 }}><b>{x.label}{x.k === 'to' && <span className="mut" style={{ fontWeight: 500 }}> · lebih kecil lebih baik</span>}</b><span className="num">{own.toLocaleString('id-ID', { maximumFractionDigits: 1 })} / {x.league.toLocaleString('id-ID')}</span></span>
              <span style={{ width: '100%' }}><Bar value={own / 75} /></span>
              <span style={{ width: '100%' }}><Bar value={x.league / 75} color="#B9B3AC" /></span>
            </button>
          );
        })}
      </div>

      <SectionHead lbl="Laga tersisa" href="/klub/kalender" action="KALENDER ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {next.map((f, i) => (
          <Go key={f.n} href={`/klub/liga/${clubSlug(f.vs)}`} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14.5 }}>Laga {f.n} vs {f.vs}</b><span className="mut" style={{ fontSize: 12 }}>{f.date} · {f.home ? 'kandang' : 'tandang'}</span></span>
            <Pill tone="ink">Lihat lawan</Pill>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
