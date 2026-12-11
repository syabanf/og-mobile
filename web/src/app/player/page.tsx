'use client';

import { Avatar, CountUp, Go, Icon, Pill, Screen, Tilt } from '@/components/ui';
import { BADGE_TOTAL, PEOPLE, RAKA, detail } from '@/lib/data';
import { useStore, type Registration } from '@/lib/store';
import { AGENDA, STANDINGS, gameHref, useReminders } from './_data';
import { Photo, SectionHead } from './_parts';

const STATUS: Record<Registration['status'], { pill: string; dot: string; note: string }> = {
  'Menunggu izin wali': { pill: 'Menunggu wali', dot: '#E3B341', note: 'Menunggu izin Ibu Sari' },
  'Ditinjau OBL': { pill: 'Ditinjau', dot: '#E5582B', note: 'Izin wali diterima' },
  Diterima: { pill: 'Diterima', dot: '#5FBF7F', note: 'Diterima OBL' },
  'Ditolak wali': { pill: 'Ditolak', dot: '#8A837C', note: 'Wali tidak memberi izin' },
  'Ditolak OBL': { pill: 'Ditolak OBL', dot: '#8A837C', note: 'OBL menolak pendaftaran. Lihat alasan di detail.' }
};

const NEWS = [
  { title: 'Jadwal cek skill U16 Jakarta keluar', meta: 'Musim Perdana · 05 Jan 2027', img: '/img/game.jpg', pos: '30% 40%', href: detail('news', 'jadwal-u16') },
  { title: 'Skills Camp Bandung 20–22 Des', meta: 'Tersisa 39 kursi · Rp0', img: '/img/gym.jpg', pos: 'center', href: detail('news', 'camp-bdg') },
  { title: 'Raka MVP Laga 4 vs Rajawali Utara', meta: '16 PTS · 7 AST · 12 Des', img: '/img/player.jpg', pos: 'center 20%', href: detail('news', 'mvp-laga4') }
];

export default function PlayerHome() {
  const { state } = useStore();
  const reg = state.registrations[0];
  const fb = state.feedback[0];
  const look = reg && STATUS[reg.status];
  const reminders = useReminders();
  const ready = state.redemptions.filter((r) => r.status === 'Siap diambil').length;
  const quick = [
    { label: 'Paspor', sub: 'QR check-in', icon: 'card', href: '/player/paspor' },
    { label: 'Kompetisi', sub: `${state.registrations.length} terdaftar`, icon: 'trophy', href: '/player/kompetisi' },
    { label: 'Badge', sub: `${state.badges.length}/${BADGE_TOTAL}`, icon: 'star', href: '/player/badge' },
    { label: 'Riwayat', sub: `${state.training.length} sesi`, icon: 'calendar', href: '/player/riwayat' }
  ];
  // The seeded trial was approved on a known date; new registrations show the plain status.
  const note = reg && (reg.code === 'TRIAL-JKT-2026' && reg.status === 'Ditinjau OBL' ? look.note + ' 08 Des' : look.note);

  return (
    <Screen role="player">
      <div className="row">
        <Go href="/akun" className="row grow" label="Buka akun Raka" style={{ minWidth: 0 }}>
          <div className="grow" style={{ minWidth: 0 }}>
            <h1 style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>Halo, {RAKA.first}</h1>
            <div className="mut" style={{ fontSize: 13, fontWeight: 600 }}>Player · U15 · Guard #{RAKA.no}</div>
          </div>
        </Go>
      </div>

      {reg ? (
        <Tilt style={{ borderRadius: 24 }}>
        <Go href={detail('registration', reg.regNo)} className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="lbl">Status pendaftaran · {reg.regNo}</span>
            <span className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#F7C9B3' }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: look.dot }} />{look.pill}
            </span>
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.1, textTransform: 'uppercase' }}>{reg.title}</div>
          <div className="mut" style={{ fontSize: 13 }}>{reg.meta}</div>
          <div role="img" aria-label={`Langkah ${reg.step} dari 5`} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => <div key={n} style={{ height: 6, borderRadius: 3, background: n <= reg.step ? '#E5582B' : '#3A3530' }} />)}
          </div>
          <div className="mut" style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 12 }}>
            <span>Langkah {reg.step} dari 5</span><span>{note}</span>
          </div>
          {reg.status === 'Ditolak OBL' && reg.note && <div style={{ fontSize: 12.5, color: '#F7C9B3', lineHeight: 1.35 }}>Alasan: {reg.note}</div>}
        </Go>
        </Tilt>
      ) : (
        <Go href="/player/kompetisi" className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="lbl">Status pendaftaran</span>
          <span style={{ fontSize: 18, fontWeight: 600 }}>Belum ada pendaftaran. Pilih liga di Kompetisi ↗</span>
        </Go>
      )}

      <div className="grid2">
        <Go href="/player/jadwal#laga-5" style={{ position: 'relative', borderRadius: 22, overflow: 'hidden', color: '#fff', padding: 14, display: 'flex', flexDirection: 'column', gap: 6, justifyContent: 'flex-end', minHeight: 128 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local decorative photo */}
          <img src="/img/game.jpg" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,8,7,0.1), rgba(10,8,7,0.85))' }} />
          <span style={{ position: 'relative', fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#F29A74' }}>MAIN BERIKUTNYA</span>
          <div style={{ position: 'relative', fontSize: 20, fontWeight: 600, lineHeight: 1.05 }}>Sab, 19 Des</div>
          <div style={{ position: 'relative', fontSize: 13, fontWeight: 600 }}>16.00 · vs Elang Timur</div>
        </Go>
        <Go href="/player/wallet" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 14 }}>
          <span className="lbl">Wallet XP</span>
          <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1 }}><CountUp value={state.xp} /></div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>XP siap ditukar</div>
          <div className="mut" style={{ fontSize: 12 }}>{state.badges.length} dari {BADGE_TOTAL} badge</div>
        </Go>
      </div>

      <Go href="/klub-saya" className="card row" style={{ padding: '12px 16px' }}>
        <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, background: '#111', color: '#E5582B', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>
        <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Klub saya</b><span className="mut" style={{ fontSize: 12.5 }}>Garuda Muda BC · tim, papan klub, kartu anggota</span></span>
        <Icon name="chevron" size={18} />
      </Go>

      {fb && (
        <Go href={gameHref(fb.game)} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="lbl">Feedback coach · {fb.game.split(' vs ')[0].toLowerCase()}</span>
            <Pill tone="ok">Baru · {fb.sentAt}</Pill>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <Avatar src={PEOPLE.dimas.photo} alt={'Coach ' + PEOPLE.dimas.name} size={36} />
            <div style={{ fontSize: 13.5, lineHeight: 1.4 }}>{fb.note}</div>
          </div>
          <div className="grid3" style={{ fontSize: 12 }}>
            {(['Shooting', 'Defense', 'Komunikasi'] as const).map((k, i) => (
              <div key={k} className="mut">{k}<b className="num" style={{ display: 'block', color: '#111', fontSize: 15 }}>{fb.scores[i]}/5</b></div>
            ))}
          </div>
        </Go>
      )}
      <div className="grid4">
        {quick.map((q) => (
          <Go key={q.href} href={q.href} className="card" style={{ padding: '12px 4px', borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textAlign: 'center' }}>
            <span style={{ width: 36, height: 36, borderRadius: 12, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={q.icon} size={18} /></span>
            <span style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.1 }}>{q.label}</span>
            <span className="mut num" style={{ fontSize: 11 }}>{q.sub}</span>
          </Go>
        ))}
      </div>

      {ready > 0 && (
        <Go href="/player/wallet/voucher" className="accent" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Icon name="qr" size={20} />
          <span className="grow" style={{ fontSize: 13.5, fontWeight: 600 }}>{ready} voucher siap diambil di booth tenant</span>
          <span style={{ fontSize: 12, fontWeight: 600 }}>LIHAT ↗</span>
        </Go>
      )}

      {state.announcement && (
        <Go href="/player/notifikasi#pengumuman" className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', borderLeft: '4px solid #C94417' }}>
          <span style={{ width: 34, height: 34, borderRadius: 11, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="bell" size={18} /></span>
          <div className="grow">
            <span className="lbl">Pengumuman Admin OBL</span>
            <p style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 4 }}>{state.announcement}</p>
          </div>
        </Go>
      )}

      <SectionHead label="Agenda 14–20 Des" href="/player/jadwal" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {AGENDA.map((a, i) => {
          const on = !!reminders.find(a.id);
          return (
            <div key={a.id} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
              <div style={{ width: 44, flex: 'none', textAlign: 'center', borderRadius: 12, padding: '6px 0', background: a.kind === 'Laga' ? '#C94417' : 'rgba(17,17,17,0.06)', color: a.kind === 'Laga' ? '#fff' : '#111' }}>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em' }}>{a.day}</div>
                <div className="num" style={{ fontSize: 18, fontWeight: 600, lineHeight: 1 }}>{a.date}</div>
              </div>
              <Go href={a.href} className="grow" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{a.title}</div>
                <div className="mut" style={{ fontSize: 12 }}>{a.meta}</div>
              </Go>
              <button type="button" aria-label={(on ? 'Matikan pengingat ' : 'Aktifkan pengingat ') + a.title} aria-pressed={on} className={'chip icon-btn' + (on ? ' on' : '')} style={{ width: 38, height: 38 }} onClick={() => reminders.toggle(a)}>
                <Icon name="bell" size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <SectionHead label="Kabar OBL" href="/player/notifikasi#kabar" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {NEWS.map((n) => (
          <Go key={n.title} href={n.href} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 236, padding: 0, overflow: 'hidden' }}>
            <Photo src={n.img} alt="" height={120} position={n.pos}>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#F29A74' }}>OBL</span>
            </Photo>
            <div style={{ padding: '10px 14px 14px' }}>
              <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{n.title}</div>
              <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>{n.meta}</div>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead label="Klasemen U15 · Grup A" more="DETAIL ↗" href="/player/klasemen" />
      <Go href="/player/klasemen" label="Buka klasemen lengkap U15 Grup A" className="ink" style={{ padding: '6px 16px', display: 'block' }}>
        <div className="mut" style={{ display: 'grid', gridTemplateColumns: '20px 1fr 28px 28px 32px', gap: 8, fontSize: 11, fontWeight: 600, padding: '8px 0', letterSpacing: '0.08em' }}>
          <span>#</span><span>TIM</span><span>M</span><span>K</span><span style={{ textAlign: 'right' }}>POIN</span>
        </div>
        {STANDINGS.slice(0, 4).map((t, i) => (
          <div key={t.team} className="num" style={{ display: 'grid', gridTemplateColumns: '20px 1fr 28px 28px 32px', gap: 8, alignItems: 'center', fontSize: 14, padding: '9px 0', borderTop: '1px solid rgba(255,255,255,0.08)', color: t.me ? '#F29A74' : '#fff' }}>
            <span>{i + 1}</span>
            <span style={{ fontFamily: 'var(--font-barlow), sans-serif', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.team}</span>
            <span>{t.w}</span><span>{t.l}</span>
            <span style={{ textAlign: 'right', fontWeight: 600 }}>{t.w * 2 + t.l}</span>
          </div>
        ))}
      </Go>
    </Screen>
  );
}
