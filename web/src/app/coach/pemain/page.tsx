'use client';

import { useState } from 'react';
import { Avatar, BackLink, CountUp, Go, KV, Pill, Screen, Sheet, Spark, SwipeHint, SwipeRow } from '@/components/ui';
import { BADGE_TOTAL, BADGES, GAMES, PEOPLE, RAKA, detail } from '@/lib/data';
import { BASE_ATTENDANCE, rakaAttendance, useStore, type Decision } from '@/lib/store';
import { Bar, Chevron, SectionHead, gameIdOf, rowLine } from '../_parts';
import { CrudSheets, NewPill, crudSwipe, useCrud, type Field } from '../_crud';

const CONSENT_LOOK: Record<Decision, [string, string]> = {
  approved: ['Disetujui', '#8FD3A6'],
  pending: ['Menunggu', '#F29A74'],
  declined: ['Ditolak', '#F29A74']
};
/* Base history: one excused session (07 Des) among the earlier sessions. */
const EXCUSED_AT = 8;

/* Raka's shooting by zone over Laga 1 to 4. */
const ZONES: [string, string][] = [['Paint', '58%'], ['Jarak menengah', '36%'], ['3PT sudut', '22%'], ['3PT atas', '29%']];

/* Raka's stat keys → the player statistics breakdown pages. */
const METRIC: Record<string, string> = { PTS: 'poin', AST: 'assist', REB: 'rebound', FG: 'fg' };
const NOTE_FIELDS: Field[] = [{ key: 'text', label: 'Catatan untuk Raka', type: 'textarea', placeholder: 'Contoh: latih release lebih cepat' }];
const SEED_NOTE = 'Rab 09 Des: slide kaki lebih cepat. Ingatkan minum cukup, kram di menit 40.';

const GROWTH = [
  { month: 'Agu', height: 164, weight: 51 },
  { month: 'Sep', height: 165, weight: 52 },
  { month: 'Okt', height: 166, weight: 53 },
  { month: 'Nov', height: 167, weight: 53 },
  { month: 'Des', height: 168, weight: 54 }
];

/* Coach goals for the rest of the season, tied to badge progress. */
const GOALS = [
  { title: 'Tripoin sudut 10 kali masuk', badge: 'corner', value: 30 },
  { title: 'Free throw di atas 75%', badge: 'ft', value: 71 / 75 * 100 },
  { title: 'Layup kiri 15 kali di laga', badge: 'layup', value: 40 }
];

export default function CoachPemain() {
  const { state, notify } = useStore();
  const [chat, setChat] = useState(false);
  const [chatSheet, setChatSheet] = useState(false);
  const notes = useCrud('coachNotes');
  const att = rakaAttendance(state);
  const bars = Array.from({ length: BASE_ATTENDANCE.total }, (_, i) => i !== EXCUSED_AT);
  if (state.rollSaved) bars.push(state.training[0].status === 'Hadir');
  const latest = state.rollSaved && state.training[0].status !== 'Hadir' ? state.training[0] : null;
  const consents = state.consents.filter((c) => c.child === 'Raka');

  const fb = state.feedback[0];
  const earned = state.badges.length;

  const openChat = () => {
    setChat(true);
    setChatSheet(false);
    notify('Chat dengan Ibu Sari dibuka. Nomor HP tetap disembunyikan.');
  };

  return (
    <Screen role="coach" tab="/coach/asesmen">
      <div className="row">
        <BackLink href="/coach/asesmen" />
        <span className="lbl grow">Profil pemain · U15</span>
        <Go href="/coach/game" className="pill" style={{ background: '#111111', color: '#ffffff' }}>Beri feedback ↗</Go>
      </div>

      <div className="row" style={{ gap: 14 }}>
        <Avatar src={RAKA.photo} alt={RAKA.name} size={64} />
        <div className="grow">
          <h1 style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.05, textTransform: 'uppercase' }}>{RAKA.name}</h1>
          <div className="mut" style={{ fontSize: 13 }}>#{RAKA.no} · {RAKA.position} · {RAKA.age} th · {RAKA.height}</div>
        </div>
        <Go href="/player/statistik/skor" label={`Skor OBL ${RAKA.score}`} style={{ textAlign: 'center', background: '#111111', color: '#ffffff', borderRadius: 14, padding: '6px 10px' }}>
          <div className="num" style={{ fontSize: 20, fontWeight: 600, lineHeight: 1 }}><CountUp value={RAKA.score} /></div>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', color: '#F29A74' }}>SKOR</div>
        </Go>
      </div>

      <div className="grid4">
        {RAKA.stats.map((s) => (
          <Go key={s.k} href={`/player/statistik/${METRIC[s.k]}`} label={`${s.label}: ${s.v}`} className="card" style={{ padding: '10px 6px', textAlign: 'center', borderRadius: 16 }}>
            <div className="num" style={{ fontSize: 19, fontWeight: 600 }}>{s.v}</div>
            <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{s.k}</div>
          </Go>
        ))}
      </div>

      <Go href="/player/statistik/zona" className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="lbl">Hot zone & kebiasaan</span>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>4 laga ↗</span>
        </div>
        <div className="row" style={{ gap: 12, alignItems: 'center' }}>
          <svg width="96" height="72" viewBox="0 0 96 72" aria-hidden="true" style={{ flex: 'none' }}>
            <rect x="1" y="1" width="94" height="70" rx="8" fill="rgba(17,17,17,0.04)" stroke="rgba(17,17,17,0.15)" />
            <path d="M8 1v22a40 40 0 0 0 80 0V1" fill="rgba(201,68,23,0.12)" stroke="rgba(17,17,17,0.15)" />
            <rect x="34" y="1" width="28" height="30" fill="#C94417" opacity="0.75" />
            <rect x="1" y="1" width="7" height="22" fill="#C94417" opacity="0.25" />
            <rect x="88" y="1" width="7" height="22" fill="#C94417" opacity="0.25" />
            <circle cx="48" cy="8" r="3" fill="none" stroke="#111111" strokeWidth="1.5" />
          </svg>
          <div className="grow" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '4px 10px', fontSize: 13 }}>
            {ZONES.map(([zone, pct]) => (
              <span key={zone} style={{ display: 'contents' }}>
                <span>{zone}</span>
                <span className="num" style={{ fontWeight: 600, textAlign: 'right' }}>{pct}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="mut" style={{ fontSize: 12 }}>Drive ke kanan 64% dari penetrasi. Tembakan sudut kiri jarang: 3 dari 21 percobaan 3PT.</div>
      </Go>

      <Go href="/coach/kehadiran" className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="lbl">Kehadiran training ↗</span>
          <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{att.present} / {att.total}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`, gap: 4 }} aria-hidden="true">
          {bars.map((on, i) => <span key={i} style={{ height: 8, borderRadius: 4, background: on ? '#C94417' : 'rgba(17,17,17,0.15)' }} />)}
        </div>
        <div className="mut" style={{ fontSize: 12 }}>Izin 07 Des: sakit, dikirim Ibu Sari.</div>
        {latest && <div className="mut" style={{ fontSize: 12 }}>{latest.status} {latest.meta.split(' · ')[0]}: dicatat di absensi Coach Dimas.</div>}
      </Go>

      <div className="ink" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="lbl">Wali terhubung</span>
        <div className="row">
          <Go href={detail('person', 'sari')} className="row grow">
            <Avatar src={PEOPLE.sari.photo} alt="" size={44} />
            <div className="grow">
              <div style={{ fontSize: 16, fontWeight: 600 }}>{PEOPLE.sari.name} ↗</div>
              <div className="mut" style={{ fontSize: 12 }}>Ibu · nomor HP disembunyikan OBL</div>
            </div>
          </Go>
          <button type="button" className="btn" onClick={() => setChatSheet(true)} style={{ height: 40, padding: '0 16px', fontSize: 12, background: chat ? '#1E6B3A' : '#C94417' }}>
            {chat ? 'Chat aktif' : 'Chat wali'}
          </button>
        </div>
        <div className="divider" style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 10 }}>
          {consents.length === 0 && <span style={{ fontSize: 13, color: '#CFC8C0' }}>Belum ada permintaan izin.</span>}
          {consents.map((c) => {
            const [label, color] = CONSENT_LOOK[c.status];
            return (
              <Go key={c.id} href={detail('consent', c.id)} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
                <span style={{ color: '#CFC8C0' }}>{c.title}</span>
                <span style={{ fontWeight: 600, color, flex: 'none' }}>{label} ↗</span>
              </Go>
            );
          })}
        </div>
      </div>

      <SectionHead title="Laga terakhir" href="/coach/game" />
      {fb && (
        <Go href={detail('game', gameIdOf(fb.game))} className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <b style={{ fontSize: 14 }}>{fb.game}</b>
            <span className="mut" style={{ fontSize: 12 }}>Feedback {fb.sentAt}</span>
          </div>
          <div className="grid3">
            {['Shooting', 'Defense', 'Komunikasi'].map((label, i) => (
              <div key={label} style={{ borderRadius: 12, background: 'rgba(17,17,17,0.05)', padding: '8px 10px' }}>
                <div className="num" style={{ fontSize: 18, fontWeight: 600 }}>{fb.scores[i]}<span className="mut" style={{ fontSize: 12 }}>/5</span></div>
                <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{label}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.4 }}>{fb.note}</p>
        </Go>
      )}
      <div className="card" style={{ padding: '2px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.id} href={detail('game', g.id)} className="row" style={{ padding: '10px 0', ...rowLine(i, GAMES.length) }}>
            <span style={{ width: 28, height: 28, borderRadius: 9, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: g.wl === 'M' ? '#E3F1E7' : '#FBE3D8', color: g.wl === 'M' ? '#1E6B3A' : '#8E2F0C' }}>{g.wl}</span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{g.vs} <span className="num mut" style={{ fontSize: 12 }}>{g.score}</span></div>
              <div className="mut" style={{ fontSize: 12 }}>{g.meta}</div>
            </div>
            <span className="num" style={{ fontSize: 12, fontWeight: 600 }}>{g.line}</span>
            <Chevron />
          </Go>
        ))}
        <Go href="/player/statistik/poin" style={{ display: 'block', padding: '6px 0 12px' }}>
          <div className="mut" style={{ fontSize: 11, fontWeight: 600, marginBottom: 4 }}>POIN PER LAGA, 6 LAGA TERAKHIR ↗</div>
          <Spark values={RAKA.pointsPerGame} color="#C94417" />
        </Go>
      </div>

      <SectionHead title="Catatan pertumbuhan" />
      <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Go href={detail('player', 'raka')} label="Buka profil fisik Raka" style={{ display: 'grid', gridTemplateColumns: `repeat(${GROWTH.length}, minmax(0, 1fr))`, gap: 6, textAlign: 'center' }}>
          {GROWTH.map((g, i) => (
            <div key={g.month} style={{ borderRadius: 12, padding: '8px 2px', background: i === GROWTH.length - 1 ? '#111111' : 'rgba(17,17,17,0.05)', color: i === GROWTH.length - 1 ? '#ffffff' : '#111111' }}>
              <div className="num" style={{ fontSize: 15, fontWeight: 600 }}>{g.height}</div>
              <div style={{ fontSize: 10, fontWeight: 600, opacity: 0.7 }}>{g.weight} kg</div>
              <div style={{ fontSize: 10, fontWeight: 600, marginTop: 2, color: i === GROWTH.length - 1 ? '#F29A74' : '#A3350F' }}>{g.month.toUpperCase()}</div>
            </div>
          ))}
        </Go>
        <div className="mut" style={{ fontSize: 12 }}>Tinggi naik 4 cm sejak Agustus. Fase tumbuh cepat: kurangi lompatan berulang, tambah latihan core.</div>
        <Go href="/player/statistik/skor" className="divider" style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {RAKA.attrs.map((a) => (
            <div key={a.k} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 28px', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em' }}>{a.k}</span>
              <Bar value={a.v} />
              <span className="num" style={{ fontSize: 12, fontWeight: 600, textAlign: 'right' }}>{a.v}</span>
            </div>
          ))}
        </Go>
      </div>

      <SectionHead title={`Target musim · badge ${earned}/${BADGE_TOTAL}`} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {GOALS.map((g) => {
          const badge = BADGES.find((b) => b.id === g.badge)!;
          return (
            <Go key={g.badge} href={detail('badge', g.badge)} className="card" style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <b style={{ fontSize: 14 }}>{g.title}</b>
                <span className="num" style={{ fontSize: 12, fontWeight: 600 }}>{Math.round(g.value)}%</span>
              </div>
              <Bar value={g.value} />
              <span className="mut" style={{ fontSize: 12 }}>Badge {badge.name} · {badge.progress} ↗</span>
            </Go>
          );
        })}
      </div>

      <SectionHead title="Riwayat training" href="/coach/kehadiran" more="KEHADIRAN ↗" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {state.training.map((t, i) => (
          <Go key={t.meta + i} href={detail('training', i)} style={{ display: 'block', padding: '10px 0', ...rowLine(i, state.training.length) }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <b style={{ fontSize: 14 }}>{t.title}</b>
              <Pill tone={t.status === 'Hadir' ? 'ok' : t.status === 'Izin' ? 'warn' : 'muted'}>{t.status}</Pill>
            </div>
            <div className="mut" style={{ fontSize: 12, marginTop: 2 }}>{t.meta} · {t.note}</div>
          </Go>
        ))}
      </div>

      <SectionHead title={`Catatan coach (privat) · ${notes.items.length + 1}`} onMore={() => notes.setMode({ kind: 'add' })} more="+ TAMBAH" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {notes.items.map((n) => (
          <SwipeRow key={n.id} {...crudSwipe(notes, n)} style={{ borderRadius: 0, borderBottom: '1px solid rgba(17,17,17,0.08)' }}>
            <button type="button" onClick={() => notes.setMode({ kind: 'edit', item: n })} className="row" style={{ width: '100%', padding: '11px 0', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit', alignItems: 'flex-start' }}>
              <span className="grow">
                <span style={{ display: 'block', fontSize: 13, lineHeight: 1.4 }}>{String(n.text)}</span>
                <span className="mut" style={{ fontSize: 11 }}>{n.createdAt} · ketuk untuk ubah</span>
              </span>
              <NewPill />
            </button>
          </SwipeRow>
        ))}
        <p style={{ fontSize: 13, lineHeight: 1.4, padding: '11px 0' }}>{SEED_NOTE}</p>
      </div>
      {notes.items.length > 0 && <SwipeHint text="geser kiri hapus, kanan ubah" />}
      <CrudSheets crud={notes} fields={NOTE_FIELDS} noun="catatan" labelOf={(it) => String(it.text ?? '').slice(0, 32)} extra={{ player: 'raka' }} />

      <Sheet
        open={chatSheet}
        onClose={() => setChatSheet(false)}
        title="Chat dengan wali Raka"
        actions={<>
          <button type="button" className="btn center" onClick={openChat}>{chat ? 'Lanjutkan chat' : 'Mulai chat'}</button>
          <button type="button" className="chip" onClick={() => setChatSheet(false)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <div className="row">
          <Avatar src={PEOPLE.sari.photo} alt="" size={44} />
          <Go href={detail('person', 'sari')} className="grow"><b>{PEOPLE.sari.name} ↗</b><div className="mut" style={{ fontSize: 12 }}>Ibu dari Raka Pratama</div></Go>
        </div>
        <KV k="Saluran" v="Chat aplikasi OBL" />
        <KV k="Nomor HP" v="Disembunyikan OBL" />
        <KV k="Jam balas wajar" v="07.00 sampai 21.00" />
        <span className="mut" style={{ fontSize: 12 }}>Riwayat chat tersimpan di OBL dan bisa dilihat admin klub bila ada laporan.</span>
      </Sheet>
    </Screen>
  );
}
