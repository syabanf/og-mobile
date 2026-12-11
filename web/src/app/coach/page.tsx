'use client';

import { useState } from 'react';
import { ArrowButton, Avatar, CountUp, FlipCard, Go, Icon, Screen, Tilt } from '@/components/ui';
import { NEWS, RAKA, detail, rp } from '@/lib/data';
import { useStore, type Attendance } from '@/lib/store';
import { Chevron, Initials, SectionHead, playerHref, rowLine } from './_parts';

const WEEK = [
  { day: 'SAB', date: '12', title: 'Shooting Form & Footwork', meta: '08.00 · Development · 8/12', href: detail('class', 'shoot') },
  { day: 'SAB', date: '12', title: 'Team Defense', meta: '10.00 · Performance · 6/10', href: detail('class', 'def') },
  { day: 'MIN', date: '13', title: 'Cek skill draft U16', meta: '09.00 · Kompetisi OBL · 24 pemain', href: detail('event', 'OBL-U16-JKT') }
];

const QUICK: [string, string, string][] = [
  ['Absensi', 'check', '/coach/absensi'],
  ['Feedback', 'ball', '/coach/game'],
  ['Asesmen', 'clip', '/coach/asesmen'],
  ['Profil Raka', 'user', '/coach/pemain'],
  ['Jadwal', 'calendar', '/coach/jadwal'],
  ['Tim U15', 'users', '/coach/tim'],
  ['Materi', 'doc', '/coach/materi'],
  ['Pendapatan', 'wallet', '/coach/pendapatan']
];

const NEWS_POS = ['center 30%', 'center 40%', 'center 20%'];

/* Roll defaults match Coach Absensi until the coach saves. */
const ROLL_DEFAULT: Record<string, Attendance> = { 'Kevin Halim': 'Izin', 'Gilang Ramadhan': 'Absen' };

export default function CoachHome() {
  const { state, notify } = useStore();
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [slide, setSlide] = useState(0);
  const pending = state.assessment.sent ? 4 : 5;
  const rakaFeedback = state.feedback[0]?.game.startsWith('Laga 4') ?? false;
  const roll = { ...ROLL_DEFAULT, ...state.roll };
  const clinic = state.consents.find((c) => c.id === 'clinic-raka');
  const contract = state.contracts.find((c) => c.coach === 'dimas');

  const agenda = [
    { time: '14.30', title: 'Cek lapangan & alat', meta: 'GOR Cempaka Putih · 16 bola, 20 cone', done: true, href: '/coach/training' },
    { time: '16.00', title: 'Ball Handling Dasar · sesi 3/4', meta: state.rollSaved ? 'Absensi tersimpan' : 'Absensi belum diisi', done: state.rollSaved, href: '/coach/absensi' },
    { time: '17.45', title: 'Feedback Laga 4 untuk Raka', meta: rakaFeedback ? 'Terkirim ke Raka & Ibu Sari' : 'Belum dikirim', done: rakaFeedback, href: '/coach/game' },
    { time: '19.30', title: 'Asesmen bulanan Raka', meta: state.assessment.sent ? 'Terkirim, +500 XP untuk Raka' : '5 skill, rekomendasi level', done: state.assessment.sent, href: '/coach/asesmen' }
  ];

  const watch = [
    { name: RAKA.name, photo: RAKA.photo, href: '/coach/pemain', note: clinic ? `Klinik shooting: ${clinic.status === 'approved' ? 'wali setuju' : clinic.status === 'declined' ? 'wali menolak' : 'menunggu wali'}` : '3PT 2/7 di Laga 4, tawarkan klinik', tone: clinic?.status === 'approved' ? 'ok' : 'warn' },
    { name: 'Gilang Ramadhan', href: playerHref('Gilang Ramadhan'), note: roll['Gilang Ramadhan'] === 'Absen' ? 'Absen hari ini, 2 kali bulan ini' : `Hari ini: ${roll['Gilang Ramadhan'] ?? 'Hadir'}`, tone: roll['Gilang Ramadhan'] === 'Absen' ? 'warn' : 'ok' },
    { name: 'Kevin Halim', href: playerHref('Kevin Halim'), note: roll['Kevin Halim'] === 'Izin' ? 'Izin cedera pergelangan, cek sebelum Sab' : `Hari ini: ${roll['Kevin Halim'] ?? 'Hadir'}`, tone: roll['Kevin Halim'] === 'Hadir' ? 'ok' : 'warn' },
    { name: 'Yoga Saputra', href: playerHref('Yoga Saputra'), note: 'Layup tangan kiri 3/10 di latihan Rabu', tone: 'warn' }
  ];

  const toggleSave = (id: string, title: string) => {
    const next = !saved[id];
    setSaved((s) => ({ ...s, [id]: next }));
    notify(next ? `Disimpan: ${title}` : 'Dihapus dari simpanan.');
  };
  return (
    <Screen role="coach">
      <div className="row">
        <Go href="/akun" label="Akun Coach Dimas" className="row grow">
          <div className="grow">
            <h1 style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>Coach Dimas</h1>
            <div className="mut" style={{ fontSize: 13, fontWeight: 600 }}>Coach OBL · ulasan 4,8 dari 37</div>
          </div>
        </Go>
      </div>

      <Tilt className="ink sheen" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="lbl">Hari ini · Jum 11 Des</span>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#F7C9B3' }}>Mulai 16.00</span>
        </div>
        <Go href={detail('class', 'ball')} style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.05, textTransform: 'uppercase' }}>Ball Handling Dasar ↗</Go>
        <div className="mut" style={{ fontSize: 13 }}>Foundation · Sesi 3 dari 4 · GOR Cempaka Putih · 10 dari 12 pemain</div>
        <ArrowButton href="/coach/absensi" style={{ marginTop: 4 }}>{state.rollSaved ? 'Absensi tersimpan' : 'Buka absensi'}</ArrowButton>
      </Tilt>

      <div className="grid3">
        <Go href="/coach/asesmen" className="card" style={{ padding: 12 }}>
          <div key={pending} className="pop" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, color: '#A3350F' }}><CountUp value={pending} /></div>
          <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>Asesmen tertunda</div>
        </Go>
        <Go href={detail('class', 'ball')} className="card" style={{ padding: 12 }}>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}><CountUp value={14} /></div>
          <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>Waitlist kelas baru</div>
        </Go>
        <Go href="/coach/tim" className="card" style={{ padding: 12 }}>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}><CountUp value={38} /></div>
          <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>Pemain aktif</div>
        </Go>
      </div>

      <Go href="/klub-saya" className="card row" style={{ padding: '12px 16px' }}>
        <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, background: '#111', color: '#E5582B', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>
        <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Klub saya</b><span className="mut" style={{ fontSize: 12.5 }}>Garuda Muda BC · tim, pengumuman, papan klub</span></span>
        <Icon name="chevron" size={18} />
      </Go>

      <SectionHead title="Jadwal minggu ini" href="/coach/jadwal" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {WEEK.map((w, i) => (
          <Go key={w.title} href={w.href} className="row" style={{ padding: '10px 0', ...rowLine(i, WEEK.length) }}>
            <div style={{ width: 46, textAlign: 'center' }}>
              <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{w.day}</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{w.date}</div>
            </div>
            <div className="grow">
              <div style={{ fontSize: 15, fontWeight: 600 }}>{w.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{w.meta}</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>

      {contract && (
        <FlipCard
          height={104}
          label="Balik kartu kontrak"
          front={
            <div className="card row" style={{ padding: '14px 16px', borderRadius: 24 }}>
              <span style={{ width: 44, height: 44, borderRadius: 14, background: contract.status === 'Aktif' ? '#E3F1E7' : '#FBE3D8', color: contract.status === 'Aktif' ? '#1E6B3A' : '#8E2F0C', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="doc" size={22} /></span>
              <div className="grow">
                <span className="lbl">Status kontrak</span>
                <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>Kontrak {contract.status.toLowerCase()} sampai {contract.end}</div>
                <div className="mut" style={{ fontSize: 12 }}>{contract.role} · Garuda Muda BC · ketuk untuk balik</div>
              </div>
            </div>
          }
          back={
            <div className="ink" style={{ padding: '12px 16px', borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}><span className="mut">Fee bulanan</span><b className="num">{rp(contract.fee)}</b></div>
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}><span className="mut">Minimal sesi</span><b>{contract.sessionsPerMonth} / bulan</b></div>
              <Go href="/coach/kontrak" style={{ fontSize: 13, fontWeight: 600, color: '#F29A74' }}>Buka kontrak lengkap ↗</Go>
            </div>
          }
        />
      )}

      <Go href="/coach/pendapatan" className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><span className="lbl">Bagian coach · Des</span><div style={{ fontSize: 20, fontWeight: 700 }}>Rp<CountUp value={4320000} /></div></div>
        <span className="pill" style={{ background: 'rgba(17,17,17,0.06)' }}>Payout 31 Des ↗</span>
      </Go>

      <div className="grid4">
        {QUICK.map(([label, icon, href]) => (
          <Go key={href} href={href} className="card" style={{ padding: '12px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, borderRadius: 18 }}>
            <span style={{ width: 40, height: 40, borderRadius: 12, background: '#111111', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={20} /></span>
            <span style={{ fontSize: 12, fontWeight: 600, textAlign: 'center' }}>{label}</span>
          </Go>
        ))}
      </div>

      <SectionHead title="Agenda hari ini" href="/coach/training" />
      <div className="card" style={{ padding: '14px 16px' }}>
        {agenda.map((a, i) => (
          <Go key={a.time} href={a.href} className="row" style={{ alignItems: 'stretch', gap: 12 }}>
            <span className="num mut" style={{ width: 40, fontSize: 12, fontWeight: 600, paddingTop: 1 }}>{a.time}</span>
            <span aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 12 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', flex: 'none', marginTop: 2, background: a.done ? '#1E6B3A' : '#ffffff', border: a.done ? 0 : '2px solid #C94417' }} />
              {i < agenda.length - 1 && <span style={{ flex: 1, width: 2, background: 'rgba(17,17,17,0.1)', margin: '4px 0' }} />}
            </span>
            <div className="grow" style={{ paddingBottom: i < agenda.length - 1 ? 14 : 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{a.title}</div>
              <div className="mut" style={{ fontSize: 12, color: a.done ? '#1E6B3A' : undefined }}>{a.meta}</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title="Pemain perlu perhatian" href="/coach/tim" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {watch.map((w, i) => (
          <Go key={w.name} href={w.href} className="row" style={{ padding: '11px 0', ...rowLine(i, watch.length) }}>
            {w.photo ? <Avatar src={w.photo} alt={w.name} size={36} /> : <Initials name={w.name} />}
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{w.name}</div>
              <div className="mut" style={{ fontSize: 12 }}>{w.note}</div>
            </div>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', flex: 'none', background: w.tone === 'ok' ? '#1E6B3A' : '#C94417' }} />
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title={`Pengumuman OBL · ${slide + 1}/${NEWS.length}`} href="/coach/notifikasi" />
      <div className="hscroll" onScroll={(e) => setSlide(Math.min(NEWS.length - 1, Math.round(e.currentTarget.scrollLeft / 260)))} style={{ gap: 10, scrollSnapType: 'x mandatory', scrollPaddingLeft: 20 }}>
        {NEWS.map((n, k) => (
          <article key={n.id} style={{ flex: 'none', width: 250, height: 170, position: 'relative', borderRadius: 20, overflow: 'hidden', color: '#ffffff', scrollSnapAlign: 'start' }}>
            <Go href={detail('news', n.id)} style={{ position: 'absolute', inset: 0, display: 'block' }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local news photo */}
              <img src={n.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: NEWS_POS[k % NEWS_POS.length] }} />
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,8,7,0.1), rgba(10,8,7,0.85))', padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <span className="pill" style={{ background: 'rgba(255,255,255,0.16)', color: '#ffffff', fontSize: 11, alignSelf: 'flex-start', textTransform: 'uppercase' }}>{n.tag}</span>
                <span>
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 600, lineHeight: 1.2 }}>{n.title}</span>
                  <span style={{ display: 'block', fontSize: 12, color: '#CFC8C0', marginTop: 4 }}>{n.date}</span>
                </span>
              </span>
            </Go>
            <button type="button" aria-pressed={!!saved[n.id]} aria-label={`Simpan pengumuman: ${n.title}`} onClick={() => toggleSave(n.id, n.title)} style={{ position: 'absolute', top: 14, right: 14, width: 32, height: 32, borderRadius: '50%', border: 0, cursor: 'pointer', background: saved[n.id] ? '#C94417' : 'rgba(255,255,255,0.16)', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={saved[n.id] ? 'check' : 'star'} size={16} />
            </button>
          </article>
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 6 }} aria-hidden="true">
        {NEWS.map((n, k) => <span key={n.id} style={{ width: k === slide ? 18 : 6, height: 6, borderRadius: 3, background: k === slide ? '#C94417' : 'rgba(17,17,17,0.18)', transition: 'width .2s' }} />)}
      </div>
    </Screen>
  );
}
