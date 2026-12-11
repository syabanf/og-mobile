'use client';

import { Go, KV, Sheet } from '@/components/ui';
import { detail } from '@/lib/data';
import { SERIES_GAMES } from './_metrics';
import { COURT_LINES, ZONES, pct, zone, zoneTotal, type Zone } from './_zones';

export type CourtMode = 'freq' | 'acc';

const maxAtt = Math.max(...ZONES.map((z) => zoneTotal(z)[1]));

/** Fill for a zone: orange by share of attempts, or cold to hot by FG%. */
function fill(z: Zone, mode: CourtMode) {
  const [m, a] = zoneTotal(z);
  if (mode === 'freq') return `rgba(229,88,43,${(0.12 + (a / maxAtt) * 0.8).toFixed(2)})`;
  const p = pct(m, a);
  return p >= 45 ? '#C94417' : p >= 35 ? '#E5582B' : p >= 25 ? '#E3B341' : '#6F8FA8';
}

/** Half-court heatmap. Each zone is a button; `selected` gets a white outline. */
export function Court({ mode, selected, onPick }: { mode: CourtMode; selected?: string; onPick: (id: string) => void }) {
  return (
    <svg viewBox="0 0 300 260" width="100%" role="group" aria-label={mode === 'freq' ? 'Peta tembakan menurut frekuensi' : 'Peta tembakan menurut akurasi'} style={{ display: 'block', borderRadius: 16, background: '#1C1A18' }}>
      {ZONES.map((z) => {
        const [m, a] = zoneTotal(z);
        const on = z.id === selected;
        return (
          <g key={z.id} role="button" tabIndex={0} aria-label={`${z.label}: ${m} dari ${a}, ${pct(m, a)}%`} aria-pressed={on} style={{ cursor: 'pointer' }}
            onClick={() => onPick(z.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(z.id); } }}>
            <path d={z.d} fill={fill(z, mode)} stroke={on ? '#ffffff' : 'rgba(17,15,13,0.9)'} strokeWidth={on ? 3 : 1.5} />
            <text x={z.x} y={z.y} textAnchor="middle" fontSize={z.three && (z.id === 'cl3' || z.id === 'cr3') ? 11 : 15} fontWeight="700" fill="#ffffff" fontFamily="var(--font-mono), monospace" pointerEvents="none">
              {mode === 'freq' ? a : pct(m, a) + '%'}
            </text>
          </g>
        );
      })}
      {COURT_LINES.map((d) => <path key={d} d={d} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" pointerEvents="none" />)}
      <circle cx="150" cy="30" r="7" fill="none" stroke="#E5582B" strokeWidth="2" pointerEvents="none" />
    </svg>
  );
}

export function CourtLegend({ mode }: { mode: CourtMode }) {
  const items: [string, string][] = mode === 'freq'
    ? [['rgba(229,88,43,0.2)', 'Jarang'], ['rgba(229,88,43,0.55)', 'Sedang'], ['rgba(229,88,43,0.92)', 'Sering']]
    : [['#6F8FA8', '<25%'], ['#E3B341', '25–34%'], ['#E5582B', '35–44%'], ['#C94417', '45%+']];
  return (
    <div className="row" style={{ gap: 10, flexWrap: 'wrap', fontSize: 11.5, fontWeight: 600 }}>
      {items.map(([c, t]) => <span key={t} className="row" style={{ gap: 5 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: c }} />{t}</span>)}
    </div>
  );
}

/** Breakdown of one zone: made/attempts per game and the best game. */
export function ZoneSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const z = id ? zone(id) : undefined;
  const [m, a] = z ? zoneTotal(z) : [0, 0];
  const best = z ? z.games.map((g, i) => ({ g, i })).reduce((x, y) => (y.g[0] > x.g[0] || (y.g[0] === x.g[0] && y.g[1] < x.g[1]) ? y : x)) : null;
  return (
    <Sheet open={!!z} onClose={onClose} title={z ? `${z.label} · ${pct(m, a)}%` : 'Zona'}
      actions={<>
        <Go href={'/player/statistik/zona#' + (z?.id ?? '')} className="btn center" style={{ height: 46 }}>Buka analisis zona</Go>
        <button type="button" className="chip" style={{ height: 44 }} onClick={onClose}>Tutup</button>
      </>}>
      {z && best && (
        <>
          <KV k="Musim ini" v={`${m}/${a} masuk`} strong />
          <KV k="November" v={`${z.lastPct}%`} />
          <KV k="Nilai tembakan" v={z.three ? '3 poin' : '2 poin'} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {z.games.map(([gm, ga], i) => {
              const g = SERIES_GAMES[i];
              return (
                <Go key={g.id} href={detail('game', g.id)} className="row" style={{ padding: '10px 0', borderTop: '1px solid rgba(17,17,17,0.08)' }}>
                  <span className="grow" style={{ minWidth: 0 }}><b style={{ fontSize: 14, display: 'block' }}>{g.vs}</b><span className="mut" style={{ fontSize: 12 }}>{g.meta.split(' · ').slice(0, 2).join(' · ')}</span></span>
                  <span className="num" style={{ fontWeight: 600 }}>{gm}/{ga}</span>
                  <span className="num mut" style={{ width: 40, textAlign: 'right', fontSize: 12 }}>{pct(gm, ga)}%</span>
                  {i === best.i && <span className="pill" style={{ background: '#C94417', color: '#fff' }}>Terbaik</span>}
                </Go>
              );
            })}
          </div>
        </>
      )}
    </Sheet>
  );
}
