'use client';

import { useState } from 'react';
import { ArrowButton, Avatar, CountUp, Go, KV, Screen, Sheet, Tilt } from '@/components/ui';
import { GAMES, RAKA, detail } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { Bar, Chevron, Done, Initials, SectionHead, playerHref, rowLine } from '../_parts';

const ROSTER = [
  { no: 7, name: 'Raka', line: '16 PTS · 7 AST · MVP', note: 'Kontrol tempo bagus di kuarter 4. Lanjutkan latihan catch and shoot dari sudut, 3PT masih 2/7.' },
  { no: 11, name: 'Bima', line: '12 PTS · 9 REB', note: 'Box out konsisten. Perbaiki free throw: tekuk lutut sebelum melepas bola.' },
  { no: 4, name: 'Dafa', line: '8 PTS · 3 STL', note: 'Komunikasi defense paling aktif. Kurangi turnover saat ditekan dua orang.' },
  { no: 23, name: 'Yoga', line: '6 PTS · 4 REB', note: 'Lari transisi cepat. Latih layup tangan kiri tiap sesi.' }
];
const ASPECTS = ['Shooting', 'Defense', 'Komunikasi'];
type Scores = [number, number, number];

const QUARTERS: [string, number[]][] = [['Garuda Muda', [16, 18, 14, 20]], ['Rajawali Utara', [15, 14, 18, 14]]];

/* [label, Garuda Muda, Rajawali Utara, higher is better] */
const TEAM_STATS: [string, number, number, boolean][] = [
  ['FG %', 44, 39, true],
  ['3PT %', 28, 31, true],
  ['Rebound', 38, 33, true],
  ['Assist', 17, 12, true],
  ['Turnover', 11, 15, false]
];

const LEADERS = [
  { k: 'PTS', v: 16, name: 'Raka', photo: RAKA.photo },
  { k: 'AST', v: 7, name: 'Raka', photo: RAKA.photo },
  { k: 'REB', v: 9, name: 'Bima Santoso' },
  { k: 'STL', v: 3, name: 'Dafa Ramli' }
];

export default function CoachGame() {
  const { state, notify } = useStore();
  const actions = useActions();
  const [pick, setPick] = useState(0);
  const [reminded, setReminded] = useState(false);
  const [sheet, setSheet] = useState<'feedback' | 'remind' | null>(null);
  const [sent, setSent] = useState<Record<number, boolean>>({});
  const [scores, setScores] = useState<Scores[]>([[4, 5, 4], [3, 4, 3], [4, 3, 5], [3, 3, 4]]);
  const rakaDone = state.feedback[0]?.game.startsWith('Laga 4') ?? false;
  const isDone = (i: number) => !!sent[i] || (i === 0 && rakaDone);
  const cur = ROSTER[pick];
  const done = isDone(pick);
  // Raka's feedback already in the store (sent earlier) shows what was sent, not the draft.
  const fromStore = pick === 0 && rakaDone && !sent[0];
  const shown = fromStore ? state.feedback[0].scores : scores[pick];
  const note = fromStore ? state.feedback[0].note : cur.note;

  const doneCount = ROSTER.filter((_, i) => isDone(i)).length;
  const wins = GAMES.filter((g) => g.wl === 'M').length;

  const setScore = (a: number, n: number) =>
    setScores((all) => all.map((s, i) => (i === pick ? (s.map((v, k) => (k === a ? n : v)) as Scores) : s)));
  const nextOpen = ROSTER.findIndex((_, i) => i !== pick && !isDone(i));
  const send = () => {
    actions.sendFeedback(cur.name, scores[pick], cur.note);
    setSent((d) => ({ ...d, [pick]: true }));
    setSheet(null);
  };
  const remind = () => {
    setReminded(true);
    setSheet(null);
    notify('Pengingat Laga 5 terkirim ke 12 pemain dan walinya.');
  };

  return (
    <Screen role="coach">
      <Tilt style={{ borderRadius: 22 }}>
      <Go href={detail('game', 'g4')} style={{ display: 'block', position: 'relative', height: 150, borderRadius: 22, overflow: 'hidden', color: '#ffffff' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local banner photo */}
        <img src="/img/game.jpg" alt="Laga basket di gedung olahraga" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,8,7,0.2), rgba(10,8,7,0.8))', padding: '14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h1 style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#F29A74' }}>LAGA 4 · SELESAI</h1>
            <span className="pill" style={{ background: '#E3F1E7', color: '#1E6B3A' }}>Menang</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ textAlign: 'center', width: 90 }}><div style={{ fontSize: 13, fontWeight: 600 }}>Garuda Muda</div><div className="num" style={{ fontSize: 34, fontWeight: 600 }}><CountUp value={68} /></div></div>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#BDB7B0' }}>VS</span>
            <div style={{ textAlign: 'center', width: 90 }}><div style={{ fontSize: 13, fontWeight: 600 }}>Rajawali Utara</div><div className="num" style={{ fontSize: 34, fontWeight: 600, color: '#BDB7B0' }}><CountUp value={61} /></div></div>
          </div>
        </div>
      </Go>
      </Tilt>

      <div className="hscroll">
        {ROSTER.map((p, i) => (
          <button key={p.no} type="button" aria-pressed={i === pick} className={'chip' + (i === pick ? ' on' : '')} onClick={() => setPick(i)} style={{ flex: 'none', height: 40 }}>
            <span className="num">#{p.no}</span>{p.name}
            {isDone(i) && <span style={{ color: '#1E6B3A' }} aria-label="feedback terkirim">✓</span>}
          </button>
        ))}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span className="lbl">Feedback untuk {cur.name}</span>
          <Go href={playerHref(cur.name)} className="num mut" style={{ fontSize: 12 }}>{cur.line} ↗</Go>
        </div>
        {ASPECTS.map((label, a) => (
          <div key={label} className="row" style={{ gap: 10 }}>
            <span className="grow" style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>
            {[1, 2, 3, 4, 5].map((n) => {
              const on = n <= shown[a];
              return (
                <button
                  key={n}
                  type="button"
                  aria-label={`${label} ${n}`}
                  aria-pressed={n === shown[a]}
                  disabled={done}
                  onClick={() => setScore(a, n)}
                  style={{ width: 28, height: 28, borderRadius: '50%', border: 0, cursor: done ? 'default' : 'pointer', background: on ? '#111111' : 'rgba(17,17,17,0.07)', color: on ? '#ffffff' : '#57524D', fontSize: 12, fontWeight: 600 }}
                >
                  {n}
                </button>
              );
            })}
          </div>
        ))}
        <div style={{ borderRadius: 14, background: 'rgba(17,17,17,0.05)', padding: 12, fontSize: 13.5, lineHeight: 1.4 }}>{note}</div>
        {!done && <ArrowButton onClick={() => setSheet('feedback')} style={{ height: 46, fontSize: 13 }}>Kirim ke pemain & wali</ArrowButton>}
        {done && <span className="mut" style={{ fontSize: 12 }}>Skor terkunci karena feedback sudah terkirim.</span>}
      </div>

      {done && (
        <Done title={`Feedback ${cur.name} terkirim`} body={<>{cur.name} dan walinya menerima skor {shown.join(' / ')} dan catatan di aplikasi OBL. Skor ini dipakai sebagai bahan asesmen bulanan.</>}>
          {nextOpen >= 0
            ? <button type="button" className="btn center" onClick={() => setPick(nextOpen)} style={{ height: 40, fontSize: 13 }}>Lanjut: {ROSTER[nextOpen].name}</button>
            : <Go href="/coach/asesmen" className="btn center" style={{ height: 40, fontSize: 13 }}>Lanjut: asesmen Raka</Go>}
          <Go href={playerHref(cur.name)} className="chip" style={{ height: 40, display: 'flex', alignItems: 'center' }}>Profil {cur.name}</Go>
        </Done>
      )}

      <Sheet
        open={sheet === 'feedback'}
        onClose={() => setSheet(null)}
        title={`Kirim feedback ke ${cur.name}?`}
        actions={<>
          <button type="button" className="btn center" onClick={send}>Kirim feedback</button>
          <button type="button" className="chip" onClick={() => setSheet(null)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <KV k="Laga" v="Laga 4 vs Rajawali Utara" />
        {ASPECTS.map((a, k) => <KV key={a} k={a} v={`${scores[pick][k]} / 5`} strong />)}
        <p style={{ fontSize: 13, lineHeight: 1.4, borderRadius: 12, background: 'rgba(17,17,17,0.05)', padding: 10 }}>{cur.note}</p>
        <KV k="Penerima" v={`${cur.name} & walinya`} />
        <span className="mut" style={{ fontSize: 12 }}>Setelah terkirim, skor tidak bisa diubah. Koreksi lewat asesmen bulanan.</span>
      </Sheet>

      <button type="button" className="card row" onClick={() => nextOpen >= 0 && setPick(nextOpen)} disabled={nextOpen < 0} aria-label={nextOpen >= 0 ? `Buka feedback ${ROSTER[nextOpen].name} yang belum terkirim` : 'Semua feedback terkirim'} style={{ padding: '12px 16px', width: '100%', textAlign: 'left', cursor: nextOpen >= 0 ? 'pointer' : 'default', font: 'inherit', color: 'inherit' }}>
        <div className="grow">
          <div style={{ fontSize: 14, fontWeight: 600 }}>Feedback terkirim {doneCount} dari {ROSTER.length}</div>
          <div className="mut" style={{ fontSize: 12 }}>{nextOpen >= 0 ? `Berikutnya: ${ROSTER[nextOpen].name}` : 'Semua pemain sudah menerima feedback'}</div>
          <div style={{ marginTop: 8 }}><Bar value={(doneCount / ROSTER.length) * 100} color={doneCount === ROSTER.length ? '#1E6B3A' : '#C94417'} /></div>
        </div>
        <span className="num" style={{ fontSize: 22, fontWeight: 600 }}>{Math.round((doneCount / ROSTER.length) * 100)}%</span>
      </button>

      <SectionHead title="Box score per kuarter" href={detail('game', 'g4')} more="DETAIL LAGA ↗" />
      <div className="card" style={{ padding: '12px 16px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr className="mut" style={{ fontSize: 11 }}>
              <th scope="col" style={{ textAlign: 'left', fontWeight: 600, padding: '4px 0' }}>Tim</th>
              {['Q1', 'Q2', 'Q3', 'Q4'].map((q) => <th key={q} scope="col" style={{ fontWeight: 600, width: 36 }}>{q}</th>)}
              <th scope="col" style={{ fontWeight: 600, width: 40, textAlign: 'right' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {QUARTERS.map(([team, q], r) => (
              <tr key={team} style={{ borderTop: '1px solid rgba(17,17,17,0.08)' }}>
                <th scope="row" style={{ textAlign: 'left', fontWeight: 600, padding: '9px 0' }}><Go href={detail('game', 'g4')}>{team} ↗</Go></th>
                {q.map((v, k) => {
                  const won = v > QUARTERS[1 - r][1][k];
                  return <td key={k} className="num" style={{ textAlign: 'center', fontWeight: won ? 600 : 400, color: won ? '#A3350F' : '#57524D' }}>{v}</td>;
                })}
                <td className="num" style={{ textAlign: 'right', fontWeight: 600, fontSize: 15 }}>{q.reduce((a, b) => a + b, 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mut" style={{ fontSize: 12, marginTop: 6 }}>Kuarter 4 menang 20 sampai 14 setelah ganti ke zona 2-3.</div>
      </div>

      <SectionHead title="Top performer" href="/coach/tim" />
      <div className="grid2">
        {LEADERS.map((l) => (
          <Go key={l.k} href={playerHref(l.name)} className={l.k === 'PTS' ? 'ink' : 'card'} style={{ padding: 14, borderRadius: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="lbl">{l.k}</span>
              <span className="num" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1 }}>{l.v}</span>
            </div>
            <div className="row" style={{ gap: 8 }}>
              {l.photo ? <Avatar src={l.photo} alt={l.name} size={28} /> : <Initials name={l.name} size={28} />}
              <span style={{ fontSize: 13, fontWeight: 600 }}>{l.name}</span>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead title="Statistik tim" href={detail('game', 'g4')} more="DETAIL LAGA ↗" />
      <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row mut" style={{ justifyContent: 'space-between', fontSize: 11, fontWeight: 600 }}><span>GARUDA MUDA</span><span>RAJAWALI UTARA</span></div>
        {TEAM_STATS.map(([label, us, them, higher]) => {
          const better = higher ? us >= them : us <= them;
          return (
            <Go key={label} href={detail('game', 'g4')} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}>
                <span className="num" style={{ fontWeight: 600, color: better ? '#A3350F' : '#111111' }}>{us}</span>
                <span className="mut" style={{ fontWeight: 600 }}>{label}</span>
                <span className="num" style={{ fontWeight: 600 }}>{them}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }} aria-hidden="true">
                <span style={{ display: 'flex', justifyContent: 'flex-end', height: 6, borderRadius: 3, background: 'rgba(17,17,17,0.06)' }}>
                  <span className="grow-x" style={{ width: `${(us / Math.max(us, them)) * 100}%`, borderRadius: 3, background: better ? '#C94417' : '#8A837C' }} />
                </span>
                <span style={{ display: 'flex', height: 6, borderRadius: 3, background: 'rgba(17,17,17,0.06)' }}>
                  <span className="grow-x" style={{ width: `${(them / Math.max(us, them)) * 100}%`, borderRadius: 3, background: better ? '#8A837C' : '#111111' }} />
                </span>
              </div>
            </Go>
          );
        })}
      </div>

      <SectionHead title={`Musim Perdana · ${wins}M ${GAMES.length - wins}K`} href="/coach/jadwal" more="JADWAL ↗" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.id} href={detail('game', g.id)} className="row" style={{ padding: '11px 0', ...rowLine(i, GAMES.length) }}>
            <span style={{ width: 30, height: 30, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: g.wl === 'M' ? '#E3F1E7' : '#FBE3D8', color: g.wl === 'M' ? '#1E6B3A' : '#8E2F0C' }}>{g.wl}</span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{g.vs}</div>
              <div className="mut" style={{ fontSize: 12 }}>{g.meta}</div>
            </div>
            <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{g.score}</span>
            <Chevron />
          </Go>
        ))}
      </div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden', padding: 0 }}>
        <div style={{ position: 'relative', height: 90 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local banner photo */}
          <img src="/img/gym.jpg" alt="GOR Bulungan" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 65%', opacity: 0.7 }} />
          <span className="pill" style={{ position: 'absolute', top: 12, left: 14, background: '#C94417', color: '#ffffff' }}>Laga berikutnya</span>
        </div>
        <div style={{ padding: '0 18px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 19, fontWeight: 700, textTransform: 'uppercase' }}>Laga 5 vs Elang Timur</div>
          <Go href="/coach/jadwal" className="mut" style={{ fontSize: 13 }}>Min 20 Des · 15.00 · GOR Bulungan · kumpul 13.30, jersey hitam ↗</Go>
          {reminded ? (
            <div className="row" style={{ gap: 8, fontSize: 13 }}>
              <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }} aria-hidden="true">✓</span>
              <span className="grow">Pengingat terkirim ke 12 pemain dan walinya. Konfirmasi hadir masuk ke Notifikasi.</span>
            </div>
          ) : (
            <button type="button" className="btn center" onClick={() => setSheet('remind')} style={{ height: 44, fontSize: 13 }}>Ingatkan pemain & wali</button>
          )}
        </div>
      </div>
      <Sheet
        open={sheet === 'remind'}
        onClose={() => setSheet(null)}
        title="Kirim pengingat Laga 5?"
        actions={<>
          <button type="button" className="btn center" onClick={remind}>Kirim pengingat</button>
          <button type="button" className="chip" onClick={() => setSheet(null)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <KV k="Laga" v="vs Elang Timur" />
        <KV k="Waktu" v="Min 20 Des · 15.00" />
        <KV k="Kumpul" v="13.30 · jersey hitam" />
        <KV k="Penerima" v="12 pemain U15 & walinya" strong />
        <span className="mut" style={{ fontSize: 12 }}>Pesan dikirim lewat aplikasi OBL. Wali bisa membalas hadir atau izin.</span>
      </Sheet>
    </Screen>
  );
}
