'use client';

import { useState } from 'react';
import { Avatar, BackLink, CountUp, Go, Ring, Screen, Tilt } from '@/components/ui';
import { BADGE_TOTAL, detail, GAMES, RAKA } from '@/lib/data';
import { rakaAttendance, useStore, type Attendance } from '@/lib/store';
import { Bar, ContactSheet, ContractPill, DETAILS, gameId, SectionHead, SUMMARY } from '../_parts';

const METRIC: Record<string, string> = { PTS: 'poin', AST: 'assist', REB: 'rebound', FG: 'fg' };

const SCORE_LABELS = ['Shooting', 'Defense', 'Komunikasi'];

const TREND = [...GAMES].reverse().map((g) => ({ ...g, pts: parseInt(g.line, 10), no: g.meta.split(' · ')[0] }));
const TREND_MAX = Math.max(...TREND.map((g) => g.pts));

const TARGETS = [
  { name: 'Free throw 75% semusim', now: '71%', value: 71 / 75, by: 'Akhir Musim Perdana', href: detail('badge', 'ft') },
  { name: 'Tripoin latihan 15 dari 25', now: '11/25', value: 11 / 15, by: 'Kelas 9 Jan', href: detail('class', 'shoot') },
  { name: 'Turnover di bawah 1,5 per laga', now: '1,8', value: 1.5 / 1.8, by: 'Laga 6', href: detail('badge', 'pass') }
];

const HOME_TIPS = [
  ['Form tembakan 50 kali', 'Raka berdiri 2 meter dari ring, satu tangan, fokus siku lurus dan follow-through. Cukup 15 menit, tidak perlu lapangan penuh.'],
  ['Dribel dua bola', 'Dribel bersamaan di tempat 3 x 1 menit. Melatih tangan kiri untuk target turnover.'],
  ['Tidur dan makan', 'Laga Sabtu 15.00: makan berat paling lambat 12.00, tidur 9 jam di malam sebelumnya.']
];

const STATUS_TONE: Record<Attendance, [string, string]> = {
  Hadir: ['#E3F1E7', '#1E6B3A'],
  Izin: ['#FBE3D6', '#A3350F'],
  Absen: ['rgba(17,17,17,0.08)', '#57524D']
};

export default function WaliPerkembangan() {
  const { state } = useStore();
  const [chat, setChat] = useState(false);
  const att = rakaAttendance(state);
  const fb = state.feedback[0];
  const izin = state.training.filter((t) => t.status === 'Izin').length;
  const absen = state.training.filter((t) => t.status === 'Absen').length;
  const months = [
    { m: 'Okt', present: 3, total: 3 },
    { m: 'Nov', present: 4, total: 4 },
    { m: 'Des', present: att.present - 7, total: att.total - 7 }
  ];
  const missed = [izin && `${izin} izin`, absen && `${absen} absen`].filter(Boolean).join(' · ') || 'Hadir di semua sesi';


  return (
    <Screen role="wali">
      <div className="row">
        <BackLink href="/wali" />
        <div className="grow">
          <span className="lbl">Perkembangan anak</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Raka</h1>
        </div>
        <Go href={detail('player', 'raka')} label="Profil Raka Pratama"><Avatar src={RAKA.photo} alt="" size={48} /></Go>
      </div>

      <Tilt style={{ borderRadius: 24 }}>
      <Go href="/player/statistik/skor" className="ink row" style={{ padding: '14px 18px', gap: 14 }}>
        <Ring value={RAKA.score} size={72} />
        <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span className="lbl">Skor OBL · naik 6</span>
          <span style={{ fontSize: 14, lineHeight: 1.35, color: '#E9E4DE' }}>Raka main 6 laga, 3 menang. Coach menyarankan kelas Development.</span>
        </div>
      </Go>
      </Tilt>

      <div className="grid4">
        {RAKA.stats.map((s) => (
          <Go key={s.k} href={`/player/statistik/${METRIC[s.k] ?? 'poin'}`} label={`${s.label}: ${s.v}`} className="card" style={{ padding: '10px 6px', textAlign: 'center', borderRadius: 16 }}>
            <span className="num" style={{ display: 'block', fontSize: 19, fontWeight: 600 }}><CountUp value={parseFloat(s.v)} />{s.v.replace(/^[\d.]+/, '')}</span>
            <span className="mut" style={{ display: 'block', fontSize: 11, fontWeight: 600 }}>{s.k}</span>
          </Go>
        ))}
      </div>

      <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Coach Raka</span>
        <Go href={detail('coach', 'dimas')} className="row">
          <Avatar src="/img/av-dimas.jpg" alt="" />
          <span className="grow">
            <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>Dimas Hartono</span>
            <span className="mut" style={{ display: 'block', fontSize: 12 }}>Head coach Garuda Muda · lisensi PERBASI · ulasan 4,8</span>
            <span style={{ display: 'block', marginTop: 4 }}><ContractPill coach="dimas" /></span>
          </span>
        </Go>
        {fb && (
          <Go href={detail('game', gameId(fb.game))} style={{ borderRadius: 14, background: 'rgba(17,17,17,0.05)', padding: '10px 12px', fontSize: 13, lineHeight: 1.4, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span><b>Feedback {fb.game}:</b> {fb.note}</span>
            <div className="grid3">
              {SCORE_LABELS.map((label, i) => (
                <div key={label}>
                  <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{label}</div>
                  <b className="num" style={{ fontSize: 15 }}>{fb.scores[i]}/5</b>
                </div>
              ))}
            </div>
            <span className="mut" style={{ fontSize: 11 }}>Dikirim {fb.sentAt} · lihat laga ↗</span>
          </Go>
        )}
        <div className="grid2" style={{ gap: 8 }}>
          <button type="button" className="chip" onClick={() => setChat(true)} style={{ height: 40 }}>
            Chat coach
          </button>
          <Go href="/wali/kelas" className="chip on" style={{ height: 40 }}>Jadwal kelas</Go>
        </div>
      </div>

      <div className="grid2">
        <Go href="/wali/anak" className="card" style={{ padding: '12px 14px' }}>
          <span className="lbl">Badge</span>
          <div className="num" style={{ fontSize: 20, fontWeight: 600 }}><CountUp value={state.badges.length} /> / {BADGE_TOTAL}</div>
          <div className="mut" style={{ fontSize: 12 }}>Lihat pencapaian ↗</div>
        </Go>
        <Go href="/wali/kehadiran" className="card" style={{ padding: '12px 14px' }}>
          <span className="lbl">Kehadiran</span>
          <div className="num" style={{ fontSize: 20, fontWeight: 600 }}><CountUp value={att.present} /> / {att.total}</div>
          <div className="mut" style={{ fontSize: 12 }}>{missed}</div>
        </Go>
      </div>

      <SectionHead label="Poin 4 laga terakhir" href="/wali/anak" more="BADGE ↗" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120 }}>
          {TREND.map((g) => (
            <Go key={g.no} href={detail('game', g.id)} label={`${g.no} ${g.vs}: ${g.pts} poin`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
              <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{g.pts}</span>
              <span className="grow-y" style={{ display: 'block', width: '100%', maxWidth: 44, height: `${(g.pts / TREND_MAX) * 80}%`, borderRadius: 10, background: g.wl === 'M' ? '#C94417' : 'rgba(17,17,17,0.18)' }} />
            </Go>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {TREND.map((g) => (
            <Go key={g.no} href={detail('game', g.id)} style={{ flex: 1, textAlign: 'center', fontSize: 11 }}>
              <b style={{ display: 'block' }}>{g.no}</b>
              <span className="mut">{g.wl === 'M' ? 'Menang' : 'Kalah'} {g.score}</span>
            </Go>
          ))}
        </div>
        <div className="divider mut" style={{ paddingTop: 10, fontSize: 13 }}>
          Poin tertinggi 16 di Laga 4 dan terpilih MVP. Kalah 55–63 dari Satria Selatan di Laga 3 jadi catatan coach soal shot selection.
        </div>
      </div>

      <SectionHead label="Kehadiran per bulan" href="/wali/kehadiran" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {months.map((m) => (
          <Go key={m.m} href="/wali/kehadiran" style={{ display: 'grid', gridTemplateColumns: '36px 1fr 48px', alignItems: 'center', gap: 10, fontSize: 13 }}>
            <b>{m.m}</b>
            <Bar value={m.total ? m.present / m.total : 0} color={m.present === m.total ? '#1E6B3A' : '#C94417'} label={`${m.m}: hadir ${m.present} dari ${m.total} sesi`} />
            <span className="num" style={{ textAlign: 'right', fontWeight: 600 }}>{m.present}/{m.total}</span>
          </Go>
        ))}
        <div className="divider" style={{ paddingTop: 4 }}>
          {state.training.slice(0, 3).map((t, i) => {
            const [bg, fg] = STATUS_TONE[t.status];
            return (
              <Go key={i} href={detail('training', i)} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', paddingTop: 10 }}>
                <span className="pill" style={{ background: bg, color: fg, flex: 'none', minWidth: 58, justifyContent: 'center' }}>{t.status}</span>
                <span className="grow" style={{ fontSize: 13 }}>
                  <b>{t.title}</b>
                  <span className="mut" style={{ display: 'block', fontSize: 12 }}>{t.meta} · {t.note}</span>
                </span>
              </Go>
            );
          })}
        </div>
      </div>

      <SectionHead label="Target dari Coach Dimas" href={detail('coach', 'dimas')} more="COACH ↗" />
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {TARGETS.map((t) => (
          <Go key={t.name} href={t.href} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 14 }}>
              <b style={{ fontWeight: 600 }}>{t.name}</b>
              <span className="num" style={{ color: '#F29A74', fontWeight: 600 }}>{t.now}</span>
            </div>
            <Bar value={t.value} color="#E5582B" track="rgba(255,255,255,0.12)" label={`${t.name}: ${Math.round(t.value * 100)}% tercapai`} />
            <span className="mut" style={{ fontSize: 12 }}>Tenggat: {t.by}</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Latihan di rumah" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {HOME_TIPS.map(([q, a], i) => (
          <details key={q} className={i ? 'divider' : undefined} style={DETAILS}>
            <summary style={SUMMARY}>{q}<span aria-hidden="true">+</span></summary>
            <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 6 }}>{a}</p>
          </details>
        ))}
      </div>
      <ContactSheet open={chat} onClose={() => setChat(false)} who="dimas" />
    </Screen>
  );
}
