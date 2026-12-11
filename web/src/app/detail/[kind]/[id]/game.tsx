'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Go, Icon, KV, Pill, Sheet } from '@/components/ui';
import { GAMES, detail } from '@/lib/data';
import { useStore } from '@/lib/store';
import { BOX, GAME_ORDER, type Line } from './games';
import { Bar, GoRow, Hero, Missing, Section, Shell, metricHref } from './parts';

const GRID = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 30px 30px 30px 30px 44px', gap: 4, alignItems: 'center', fontSize: 13 } as const;

function BoxTable({ team, rows }: { team: string; rows: Line[] }) {
  const tot = rows.reduce((a, r) => [a[0] + r[4], a[1] + r[6], a[2] + r[5], a[3] + r[7], a[4] + r[8]], [0, 0, 0, 0, 0]);
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div className="mut" style={{ ...GRID, fontSize: 11, fontWeight: 600, paddingBottom: 6 }}>
        <span>{team}</span><span>MIN</span><span>PTS</span><span>REB</span><span>AST</span><span>FG</span>
      </div>
      {rows.map((r) => (
        <Go key={r[0]} href={detail('player', r[0])} className="num" style={{ ...GRID, padding: '7px 0', borderTop: '1px solid rgba(17,17,17,0.08)' }} label={`${r[1]}: ${r[4]} poin, ${r[6]} rebound, ${r[5]} assist`}>
          <span style={{ fontFamily: 'var(--font-barlow)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>#{r[2]} {r[1].split(' ')[0]}</span>
          <span>{r[3]}</span><b>{r[4]}</b><span>{r[6]}</span><span>{r[5]}</span><span>{r[7]}/{r[8]}</span>
        </Go>
      ))}
      <div className="num" style={{ ...GRID, padding: '7px 0', borderTop: '2px solid rgba(17,17,17,0.18)', fontWeight: 700 }}>
        <span style={{ fontFamily: 'var(--font-barlow)' }}>Total</span><span /><span>{tot[0]}</span><span>{tot[1]}</span><span>{tot[2]}</span><span>{tot[3]}/{tot[4]}</span>
      </div>
    </div>
  );
}

/** Half court with the baseline and ring at the top. Raka's makes are filled, misses are rings. */
function ShotChart({ shots }: { shots: [number, number, boolean][] }) {
  return (
    <svg viewBox="0 0 100 94" width="100%" role="img" aria-label={`Peta tembakan Raka: ${shots.filter((s) => s[2]).length} masuk dari ${shots.length}`} style={{ background: '#F3E3D3', borderRadius: 14 }}>
      <g fill="none" stroke="rgba(17,17,17,0.35)" strokeWidth="0.8">
        <rect x="34" y="0" width="32" height="38" />
        <circle cx="50" cy="38" r="12" />
        <path d="M6 0 V14 A44 44 0 0 0 94 14 V0" />
        <circle cx="50" cy="5" r="2" />
      </g>
      {shots.map(([x, y, made], i) => (
        <circle key={i} cx={x} cy={Math.max(3, y)} r="2.8" fill={made ? '#1E6B3A' : 'none'} stroke={made ? '#1E6B3A' : '#C94417'} strokeWidth="1.2" />
      ))}
    </svg>
  );
}

export function GameView({ id }: { id: string }) {
  const { state } = useStore();
  const router = useRouter();
  const [quarter, setQuarter] = useState<number | null>(null);
  const touch = useRef<number | null>(null);
  const g = GAMES.find((x) => x.id === id);
  const box = BOX[id];
  if (!g || !box) return <Missing kind="game" />;

  const label = g.meta.split(' · ')[0];
  const [hs, os] = g.score.split('–');
  const opp = box.opp;
  const fb = state.feedback.find((f) => f.game.startsWith(label + ' '));
  const raka = box.home.find((r) => r[0] === 'raka')!;
  const idx = GAME_ORDER.indexOf(id);
  const prev = GAME_ORDER[idx - 1];
  const next = GAME_ORDER[idx + 1];
  const goTo = (gid: string | undefined, forward: boolean) => gid && router.push(detail('game', gid), { transitionTypes: [forward ? 'nav-forward' : 'nav-back'] });
  const sum = (rows: Line[], i: number) => rows.reduce((a, r) => a + (r[i] as number), 0);
  const pct = (rows: Line[]) => `${Math.round((sum(rows, 7) / sum(rows, 8)) * 100)}%`;
  const teamStats: [string, string, string, string][] = [
    ['FG', pct(box.home), pct(box.away), 'FG'], ['3PT', box.three[0], box.three[1], '3PT'],
    ['Rebound', String(sum(box.home, 6)), String(sum(box.away, 6)), 'REB'], ['Assist', String(sum(box.home, 5)), String(sum(box.away, 5)), 'AST'],
    ['Turnover', String(box.turnovers[0]), String(box.turnovers[1]), 'AST']
  ];
  const made = box.shots.filter((s) => s[2]).length;
  const nameOf = (pid: string) => [...box.home, ...box.away].find((r) => r[0] === pid)?.[1] ?? pid;

  return (
    <Shell kind="game" lbl={`${label} · ${box.date}`} title={g.vs}>
      <div
        data-noswipe
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (start === null) return;
          const dx = e.changedTouches[0].clientX - start;
          if (dx < -60) goTo(next, true);
          else if (dx > 60) goTo(prev, false);
        }}
      >
        <Hero img="/img/game.jpg" alt="Laga basket di GOR" pos="center 30%" height={210}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Pill tone={g.wl === 'M' ? 'ok' : 'warn'}>{g.wl === 'M' ? 'Menang' : 'Kalah'}</Pill>
            <span style={{ fontSize: 12, opacity: 0.8 }}>Geser untuk laga lain</span>
          </div>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div><span style={{ fontSize: 12, opacity: 0.8 }}>Garuda Muda</span><div className="num" style={{ fontSize: 44, fontWeight: 700, lineHeight: 1 }}>{hs}</div></div>
            <span style={{ fontSize: 12, opacity: 0.8, paddingBottom: 8, textAlign: 'center' }}>GOR Cempaka Putih</span>
            <div style={{ textAlign: 'right' }}><span style={{ fontSize: 12, opacity: 0.8 }}>{opp}</span><div className="num" style={{ fontSize: 44, fontWeight: 700, lineHeight: 1, opacity: 0.75 }}>{os}</div></div>
          </div>
        </Hero>
      </div>
      <div className="grid2">
        <button type="button" className="chip" disabled={!prev} onClick={() => goTo(prev, false)} style={{ opacity: prev ? 1 : 0.4 }}><Icon name="back" size={16} />{prev ? GAMES.find((x) => x.id === prev)?.meta.split(' · ')[0] : 'Laga pertama'}</button>
        <button type="button" className="chip" disabled={!next} onClick={() => goTo(next, true)} style={{ opacity: next ? 1 : 0.4 }}>{next ? GAMES.find((x) => x.id === next)?.meta.split(' · ')[0] : 'Laga terbaru'}<Icon name="chevron" size={16} /></button>
      </div>

      <Section title="Raka di laga ini" ink>
        <div className="grid4">
          {([['PTS', raka[4]], ['AST', raka[5]], ['REB', raka[6]], ['FG', `${raka[7]}/${raka[8]}`]] as const).map(([k, v]) => (
            <Go key={k} href={metricHref(k)} className="glass-dark" style={{ padding: '8px 4px', textAlign: 'center' }} label={`${k} ${v}, lihat tren`}>
              <div className="num" style={{ fontSize: 18, fontWeight: 600 }}>{v}</div>
              <div className="mut" style={{ fontSize: 10, fontWeight: 600 }}>{k} ↗</div>
            </Go>
          ))}
        </div>
        <Go href={detail('player', 'raka')} className="row" style={{ fontSize: 13 }}><span className="mut grow">{raka[3]} menit · #7 point guard · profil Raka</span><Icon name="chevron" size={16} /></Go>
      </Section>

      <Section title="Skor per kuarter">
        <div className="mut" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) repeat(2, 56px) 20px', fontSize: 11, fontWeight: 600 }}><span>Kuarter</span><span>Garuda</span><span>{opp.split(' ')[0]}</span><span /></div>
        {box.quarters[0].map((h, i) => (
          <button key={i} type="button" onClick={() => setQuarter(i)} className="num" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) repeat(2, 56px) 20px', alignItems: 'center', padding: '8px 0', border: 0, borderTop: '1px solid rgba(17,17,17,0.08)', background: 'none', textAlign: 'left', cursor: 'pointer', color: 'inherit', fontSize: 14 }}>
            <span style={{ fontFamily: 'var(--font-barlow)', fontWeight: 600 }}>Kuarter {i + 1}</span>
            <b style={{ color: h > box.quarters[1][i] ? '#1E6B3A' : undefined }}>{h}</b>
            <span>{box.quarters[1][i]}</span>
            <Icon name="chevron" size={16} />
          </button>
        ))}
      </Section>

      <Section title="Box score">
        <BoxTable team="Garuda Muda" rows={box.home} />
        <BoxTable team={opp} rows={box.away} />
      </Section>

      <Section title="Statistik tim">
        <div className="row mut" style={{ fontSize: 12, fontWeight: 600, justifyContent: 'space-between' }}><span>Garuda Muda</span><span>{opp}</span></div>
        {teamStats.map(([k, a, b, m]) => (
          <Go key={k} href={metricHref(m)} className="row" style={{ justifyContent: 'space-between' }} label={`${k}: Garuda Muda ${a}, ${opp} ${b}. Lihat tren Raka`}>
            <b className="num" style={{ width: 56 }}>{a}</b>
            <span className="mut" style={{ fontSize: 13 }}>{k} ↗</span>
            <b className="num" style={{ width: 56, textAlign: 'right' }}>{b}</b>
          </Go>
        ))}
      </Section>

      <Section title="Momen penting">
        {box.highlights.map(([t, pid, text], i) => (
          <GoRow key={t + pid} href={detail('player', pid)} first={i === 0}>
            <span className="num mut" style={{ fontSize: 12, width: 62, flex: 'none' }}>{t}</span>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{nameOf(pid)}</b><span className="mut" style={{ fontSize: 13 }}>{text}</span></span>
          </GoRow>
        ))}
      </Section>

      <Section title={`Peta tembakan Raka · ${made}/${box.shots.length}`}>
        <Go href="/player/statistik/zona" label="Buka zona tembakan Raka" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <ShotChart shots={box.shots} />
          <span className="mut" style={{ fontSize: 12 }}>Hijau masuk, cincin oranye gagal · lihat zona musim ini ↗</span>
        </Go>
      </Section>

      <Section title="Voting MVP">
        {box.mvp.map(([pid, name, v], i) => (
          <Go key={pid} href={detail('player', pid)} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><b>{i === 0 ? 'MVP · ' : ''}{name}</b><span className="num">{v}%</span></span>
            <Bar value={v} color={i === 0 ? '#C94417' : '#B9B3AC'} label={`${name} ${v} persen suara`} />
          </Go>
        ))}
        <span className="mut" style={{ fontSize: 12 }}>Suara dari pemain kedua tim dan coach, ditutup 2 jam setelah laga.</span>
        {id === 'g4' && <Go href={detail('news', 'mvp-laga4')} className="chip" style={{ alignSelf: 'flex-start' }}>Baca berita MVP</Go>}
      </Section>

      <Section title="Feedback coach">
        {fb ? (
          <Go href={detail('coach', 'dimas')} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="grid3">
              {['Shooting', 'Defense', 'Komunikasi'].map((k, i) => (
                <div key={k} style={{ textAlign: 'center' }}><div className="num" style={{ fontSize: 22, fontWeight: 700 }}>{fb.scores[i]}/5</div><div className="mut" style={{ fontSize: 12 }}>{k}</div></div>
              ))}
            </div>
            <p style={{ fontSize: 14 }}>“{fb.note}”</p>
            <span className="mut" style={{ fontSize: 12 }}>Coach Dimas · dikirim {fb.sentAt} ↗</span>
          </Go>
        ) : <p className="mut" style={{ fontSize: 14 }}>Coach Dimas belum mengirim feedback untuk {label}. Feedback biasanya masuk 1 sampai 2 hari setelah laga.</p>}
      </Section>

      <Sheet open={quarter !== null} onClose={() => setQuarter(null)} title={`Kuarter ${(quarter ?? 0) + 1}`} actions={<button type="button" className="btn ink-btn center" onClick={() => setQuarter(null)}>Tutup</button>}>
        {quarter !== null && (
          <>
            <KV k="Garuda Muda" v={box.quarters[0][quarter]} strong />
            <KV k={opp} v={box.quarters[1][quarter]} strong />
            <KV k="Skor akhir kuarter" v={`${box.quarters[0].slice(0, quarter + 1).reduce((a, b) => a + b, 0)}–${box.quarters[1].slice(0, quarter + 1).reduce((a, b) => a + b, 0)}`} />
            <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
              {box.log[quarter].map((l) => <li key={l}>{l}</li>)}
            </ol>
          </>
        )}
      </Sheet>
    </Shell>
  );
}
