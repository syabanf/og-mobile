'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, BackLink, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { BADGES, RAKA, detail } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { Bar, Done, Initials, SectionHead, playerHref, rowLine } from '../_parts';

const SKILLS = ['Dribel', 'Passing', 'Shooting', 'Defense', 'Baca permainan'];
const BADGE = BADGES.find((b) => b.id === 'vision')!;

const RUBRIC: [number, string, string][] = [
  [1, 'Belum bisa', 'Butuh contoh dan bantuan coach di setiap repetisi.'],
  [2, 'Mulai bisa', 'Berhasil di drill tanpa tekanan, belum konsisten.'],
  [3, 'Konsisten di latihan', 'Lancar di drill dan scrimmage, goyah saat laga.'],
  [4, 'Konsisten di laga', 'Dipakai dengan benar di laga resmi OBL.'],
  [5, 'Contoh untuk tim', 'Bisa mengajari teman dan membaca situasi sendiri.']
];

const LOOK_FOR: [string, string][] = [
  ['Dribel', 'Kepala tegak, bola di bawah pinggang, ganti tangan saat ditekan.'],
  ['Passing', 'Umpan ke sisi aman penerima, chest dan bounce pass tepat waktu.'],
  ['Shooting', 'Siku lurus, follow-through, kaki selebar bahu sebelum melepas bola.'],
  ['Defense', 'Stance rendah, slide tanpa menyilang kaki, tangan aktif di jalur umpan.'],
  ['Baca permainan', 'Melihat pemain bebas sebelum menerima bola, keputusan di bawah 2 detik.']
];

/* Raka's previous monthly assessments, oldest first. */
const HISTORY = [
  { month: 'Sep 2026', scores: [3, 3, 2, 2, 3], coach: 'Coach Rina' },
  { month: 'Okt 2026', scores: [3, 4, 2, 3, 3], coach: 'Coach Dimas' },
  { month: 'Nov 2026', scores: [4, 4, 2, 3, 4], coach: 'Coach Dimas' }
];

const QUEUE = ['Bima Santoso', 'Dafa Ramli', 'Yoga Saputra', 'Kevin Halim'];

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const comma = (n: number) => n.toFixed(1).replace('.', ',');

export default function CoachAsesmen() {
  const { state, notify } = useStore();
  const actions = useActions();
  // Local edits override the stored assessment until the coach sends again.
  const [draft, setDraft] = useState<{ scores?: number[]; badge?: boolean }>({});
  const [note, setNote] = useState('Visi passing bagus. Lepas bola lebih cepat saat ditekan. Latih release point tembakan 3 poin.');
  const scores = draft.scores ?? state.assessment.scores;
  const badge = draft.badge ?? state.assessment.badge;
  const sent = state.assessment.sent && draft.scores === undefined && draft.badge === undefined;
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const level = avg < 2.5 ? 'Foundation' : avg < 3.8 ? 'Development' : 'Performance';

  const prev = HISTORY[HISTORY.length - 1].scores;
  const timeline = [...HISTORY, { month: 'Des 2026', scores, coach: sent ? 'Terkirim' : 'Draf' }];

  const [confirm, setConfirm] = useState(false);
  const [planned, setPlanned] = useState<Record<string, boolean>>({});
  const togglePlan = (name: string) => {
    const next = !planned[name];
    setPlanned((p) => ({ ...p, [name]: next }));
    notify(next ? `Asesmen ${name.split(' ')[0]} dijadwalkan Sab 19 Des setelah sesi Shooting.` : `Jadwal asesmen ${name.split(' ')[0]} dibatalkan.`);
  };
  const router = useRouter();
  const badgeOwned = state.badges.includes(BADGE.id) && !sent;
  const send = () => {
    actions.sendAssessment(scores, badge);
    setDraft({});
    setConfirm(false);
  };

  return (
    <Screen role="coach">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow">
          <span className="lbl">Asesmen 1 dari 5</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}><Go href="/coach/pemain">Raka Pratama ↗</Go></h1>
        </div>
        <span className="pill" style={{ background: '#111111', color: '#ffffff' }}>U15 · #7</span>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 16px' }}>
        {SKILLS.map((name, i) => (
          <div key={name} className="row" style={{ gap: 6 }}>
            <span className="grow" style={{ fontSize: 15, fontWeight: 600 }}>{name}</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`${name} skor ${n}`}
                aria-pressed={n === scores[i]}
                onClick={() => setDraft((d) => ({ ...d, scores: scores.map((v, j) => (j === i ? n : v)) }))}
                style={{ width: 36, height: 36, borderRadius: 10, border: 0, fontWeight: 600, fontSize: 14, cursor: 'pointer', background: n === scores[i] ? '#C94417' : n < scores[i] ? '#FBE3D8' : '#F4F2EF', color: n === scores[i] ? '#ffffff' : '#111111' }}
              >
                {n}
              </button>
            ))}
          </div>
        ))}
      </div>

      <Tilt style={{ borderRadius: 20 }}>
      <a href="#rubrik" className="ink" style={{ borderRadius: 20, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div><div className="lbl">Rekomendasi level</div><div style={{ fontSize: 22, fontWeight: 700, textTransform: 'uppercase' }}>{level}</div></div>
        <div style={{ textAlign: 'right' }}><div key={avg} className="pop" style={{ fontSize: 28, fontWeight: 700, lineHeight: 1 }}>{comma(avg)}</div><div className="mut" style={{ fontSize: 12 }}>rata-rata skor · rubrik ↓</div></div>
      </a>
      </Tilt>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 16px' }}>
        <label htmlFor="catatan" className="lbl">Catatan untuk pemain &amp; wali</label>
        <textarea id="catatan" rows={3} value={note} onChange={(e) => setNote(e.target.value)} style={{ border: 0, resize: 'none', fontFamily: 'inherit', fontSize: 14, lineHeight: 1.4, color: '#111111', background: 'transparent', padding: 0 }} />
      </div>

      <div className="card row" style={{ padding: '12px 16px' }}>
        <Go href={detail('badge', BADGE.id)} className="row grow">
          <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: '50%', background: '#C94417', color: '#ffffff', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>BP</span>
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Beri badge {BADGE.name} ↗</b><span className="mut" style={{ fontSize: 12 }}>Visi passing dan keputusan cepat di asesmen ini</span></span>
        </Go>
        <input type="checkbox" aria-label={`Beri badge ${BADGE.name}`} checked={badge} onChange={() => setDraft((d) => ({ ...d, badge: !badge }))} style={{ width: 22, height: 22, accentColor: '#C94417', flex: 'none' }} />
      </div>

      {sent ? (
        <Done
          title="Asesmen Des terkirim"
          code="ASM-RAKA-1226"
          body={<>Raka dan Ibu Sari menerima skor rata-rata {comma(avg)} dengan rekomendasi level {level}.{state.assessment.badge ? ` Badge ${BADGE.name} masuk ke Paspor Raka.` : ''} Raka mendapat +500 XP. Ubah skor di atas untuk mengirim revisi.</>}
        >
          <Go href="/coach/pemain" className="btn center" style={{ height: 40, fontSize: 13 }}>Lihat profil Raka</Go>
          <Go href="/coach/tim" className="chip" style={{ height: 40, display: 'flex', alignItems: 'center' }}>Asesmen pemain lain</Go>
        </Done>
      ) : (
        <button type="button" className="btn" onClick={() => setConfirm(true)}>
          {state.assessment.sent ? 'Kirim revisi asesmen' : 'Kirim asesmen'}
          <span className="arr" style={{ background: 'rgba(255,255,255,0.6)', color: '#111111' }}><Icon name="arrow" size={14} stroke={2.5} /></span>
        </button>
      )}

      <Sheet
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Kirim asesmen Raka?"
        actions={<>
          <button type="button" className="btn center" onClick={send}>Kirim ke Raka & wali</button>
          <button type="button" className="chip" onClick={() => setConfirm(false)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        {SKILLS.map((name, i) => <KV key={name} k={name} v={`${scores[i]} / 5`} />)}
        <div className="divider" style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <KV k="Rata-rata" v={comma(avg)} strong />
          <KV k="Rekomendasi level" v={level} />
          <KV k="Badge" v={badge ? (badgeOwned ? `${BADGE.name} (sudah dimiliki)` : BADGE.name) : 'Tidak diberikan'} />
          <KV k="XP untuk Raka" v="+500 XP" strong />
          <KV k="Penerima" v="Raka & Ibu Sari" />
        </div>
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>Catatan: {note || 'tanpa catatan'}</p>
      </Sheet>

      <SectionHead title="Perubahan dari Nov 2026" href="/player/statistik/skor" more="SKOR OBL ↗" />
      <Go href="/player/statistik/skor" className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {SKILLS.map((name, i) => {
          const diff = scores[i] - prev[i];
          return (
            <div key={name} style={{ display: 'grid', gridTemplateColumns: '108px 1fr 40px', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{name}</span>
              <span style={{ position: 'relative' }}>
                <Bar value={(scores[i] / 5) * 100} />
                <span aria-hidden="true" style={{ position: 'absolute', top: -3, left: `calc(${(prev[i] / 5) * 100}% - 1px)`, width: 2, height: 14, background: '#111111' }} />
              </span>
              <span className="num" style={{ fontSize: 12, fontWeight: 600, textAlign: 'right', color: diff > 0 ? '#1E6B3A' : diff < 0 ? '#A3350F' : '#57524D' }}>{diff > 0 ? `▲${diff}` : diff < 0 ? `▼${-diff}` : '='}</span>
            </div>
          );
        })}
        <div className="mut" style={{ fontSize: 12 }}>Garis hitam: skor Nov. Bar oranye: skor asesmen ini.</div>
      </Go>

      <SectionHead title="Riwayat asesmen Raka" href="/coach/pemain" />
      <Go href="/coach/pemain" className="ink" style={{ display: 'block', padding: '16px 18px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${timeline.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end', height: 120 }}>
          {timeline.map((t, i) => {
            const avgT = mean(t.scores);
            const now = i === timeline.length - 1;
            return (
              <div key={t.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                <span className="num" style={{ fontSize: 12, fontWeight: 600 }}>{comma(avgT)}</span>
                <span className="grow-y" style={{ width: '100%', height: (avgT / 5) * 76, borderRadius: 8, background: now ? '#C94417' : 'rgba(255,255,255,0.18)' }} />
                <span className="mut" style={{ fontSize: 10, fontWeight: 600 }}>{t.month.slice(0, 3).toUpperCase()}</span>
              </div>
            );
          })}
        </div>
        <div className="divider" style={{ marginTop: 12, paddingTop: 10, fontSize: 12, color: '#CFC8C0' }}>
          Naik dari {comma(mean(HISTORY[0].scores))} di Sep ke {comma(avg)} sekarang. Shooting masih di skor 2 selama 3 bulan, prioritas klinik Rab 23 Des.
        </div>
      </Go>

      <SectionHead title={`Antrean asesmen · ${QUEUE.length + (sent ? 0 : 1)} tertunda`} href="/coach/tim" more="TIM ↗" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {[RAKA.name, ...QUEUE].map((name, i) => {
          const done = i === 0 && sent;
          return (
            <SwipeRow
              key={name}
              left={i === 0 || done ? undefined : { label: planned[name] ? 'Batal jadwal' : 'Jadwalkan', icon: 'calendar', tone: 'ok', onAction: () => togglePlan(name) }}
              right={{ label: 'Profil', icon: 'user', tone: 'ink', onAction: () => router.push(playerHref(name)) }}
              style={{ borderRadius: 0, ...rowLine(i, QUEUE.length + 1) }}
            >
              <div className="row" style={{ padding: '10px 0' }}>
                <Go href={playerHref(name)} className="row grow">
                  {i === 0 ? <Avatar src={RAKA.photo} alt="" size={34} /> : <Initials name={name} size={34} />}
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{name}</span>
                </Go>
                {done ? <Pill tone="ok">Terkirim</Pill> : i === 0 ? <Pill tone="ink">Sedang diisi</Pill> : planned[name] ? (
                  <button type="button" className="chip on" onClick={() => togglePlan(name)} aria-label={`Batalkan jadwal asesmen ${name}`} style={{ height: 32, fontSize: 12 }}>Sab 19 Des ✓</button>
                ) : (
                  <button type="button" className="chip" onClick={() => togglePlan(name)} style={{ height: 32, fontSize: 12 }}>Jadwalkan</button>
                )}
              </div>
            </SwipeRow>
          );
        })}
      </div>
      <SwipeHint text="geser kiri profil, kanan jadwalkan" />

      <span id="rubrik" />
      <SectionHead title="Rubrik penilaian OBL" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {RUBRIC.map(([n, name, desc], i) => (
          <div key={n} className="row" style={{ padding: '9px 0', alignItems: 'flex-start', ...rowLine(i, RUBRIC.length) }}>
            <span className="num" style={{ width: 28, height: 28, borderRadius: 9, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: n >= 4 ? '#C94417' : n === 3 ? '#FBE3D8' : '#F4F2EF', color: n >= 4 ? '#ffffff' : '#111111' }}>{n}</span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{name}</div>
              <div className="mut" style={{ fontSize: 12, lineHeight: 1.35 }}>{desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: '2px 16px' }}>
        {LOOK_FOR.map(([skill, what], i) => (
          <details key={skill} style={{ padding: '12px 0', ...rowLine(i, LOOK_FOR.length) }}>
            <summary style={{ fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Yang dinilai: {skill}</summary>
            <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 6 }}>{what}</p>
          </details>
        ))}
      </div>
    </Screen>
  );
}
