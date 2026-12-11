'use client';

import { Avatar, BackLink, Go, Icon, Pill, Screen } from '@/components/ui';
import { CLASSES, detail, EVENTS, PEOPLE, rp } from '@/lib/data';
import { useStore } from '@/lib/store';
import { nadiaLook, SectionHead } from '../_parts';

/** Classes whose level covers U12 or younger, for an 11-year-old without a team. */
const FOR_NADIA = CLASSES.filter((c) => c.id === 'mini' || c.id === 'shoot');

export default function WaliNadia() {
  const { state } = useStore();
  const camp = state.consents.find((c) => c.id === 'camp-nadia');
  const [label, tone, text] = nadiaLook(camp);
  const event = EVENTS.find((e) => e.code === 'CAMP-BDG-2026');
  const nadiaConsents = state.consents.filter((c) => c.child === 'Nadia');

  const steps: [string, string, boolean, string][] = [
    ['Akun OG dibuat', 'OBL · 10 Nov', true, '/wali/izin'],
    ['Izin wali untuk camp', camp?.status === 'pending' ? 'Menunggu jawaban Ibu' : camp?.status === 'approved' ? 'Sudah Ibu berikan' : 'Ibu menolak', camp?.status === 'approved', '/wali/izin'],
    ['Cek skill di camp', '22 Des · masuk ke Paspor OG', false, detail('event', 'CAMP-BDG-2026')],
    ['Gabung tim U12', 'Belum ada tim · Garuda Muda BC buka U12 Januari', false, detail('class', 'mini')]
  ];

  return (
    <Screen role="wali" tab="/wali/perkembangan">
      <div className="row">
        <BackLink href="/wali" />
        <div className="grow">
          <span className="lbl">Profil anak</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Nadia</h1>
        </div>
        <Pill tone={tone}>{label}</Pill>
      </div>

      <div className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row">
          <Avatar src={PEOPLE.nadia.photo} alt="Nadia Pratama" size={64} />
          <div className="grow">
            <div style={{ fontSize: 20, fontWeight: 600 }}>{PEOPLE.nadia.name}</div>
            <div className="mut" style={{ fontSize: 13 }}>11 th · U12 Putri · Guard</div>
          </div>
        </div>
        <div className="grid3 mut" style={{ fontSize: 12 }}>
          <Go href={detail('event', 'OBL-U12-SBY')}>Kelompok<b style={{ display: 'block', color: '#ffffff', fontSize: 15 }}>U12 ↗</b></Go>
          <Go href={detail('class', 'mini')}>Tim<b style={{ display: 'block', color: '#ffffff', fontSize: 15 }}>Belum ada ↗</b></Go>
          <Go href={detail('player', 'nadia')}>Akun OG<b style={{ display: 'block', color: '#ffffff', fontSize: 15 }}>Aktif ↗</b></Go>
        </div>
        <Go href={detail('player', 'nadia')} style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#F29A74' }}>PROFIL PEMAIN LENGKAP ↗</Go>
      </div>

      <SectionHead label="Izin camp" href="/wali/izin" more="BUKA IZIN ↗" />
      <Go href={detail('consent', 'camp-nadia')} className={camp?.status === 'pending' ? 'accent' : 'card'} style={{ borderRadius: 24, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#ffffff', color: camp?.status === 'approved' ? '#1E6B3A' : '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          <Icon name="shield" size={22} />
        </span>
        <span className="grow">
          <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>Youth Skills Camp Bandung</span>
          <span style={{ display: 'block', fontSize: 13 }} className={camp?.status === 'pending' ? undefined : 'mut'}>{text}</span>
        </span>
        <Icon name="chevron" size={18} />
      </Go>

      {event && (
        <Go href={detail('event', event.code)} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="lbl">{event.code}</span>
          <b style={{ fontSize: 17, lineHeight: 1.2 }}>{event.title}</b>
          <span className="mut" style={{ fontSize: 13 }}>{event.dates} · {event.venue}, {event.city}</span>
          <span style={{ fontSize: 13, lineHeight: 1.4 }}>{event.about}</span>
        </Go>
      )}

      <SectionHead label="Langkah Nadia" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {steps.map(([title, meta, done, href], i) => (
          <Go key={title} href={href} className={i ? 'divider' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
            <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? '#E3F1E7' : 'rgba(17,17,17,0.08)', color: done ? '#1E6B3A' : '#57524D', fontSize: 13, fontWeight: 700 }}>
              {done ? '✓' : i + 1}
            </span>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{title}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{meta}</span>
            </span>
            <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>{done ? 'Selesai' : 'Belum'}</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Kelas cocok untuk U12" href="/wali/kelas" more="BOOKING ↗" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {FOR_NADIA.map((c, i) => {
          const coach = PEOPLE[c.coach as keyof typeof PEOPLE];
          return (
            <Go key={c.id} href={detail('class', c.id)} className={'row' + (i ? ' divider' : '')} style={{ padding: '10px 0' }}>
              <Avatar src={coach.photo} alt="" size={40} />
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{c.title}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{c.level} · {c.schedule} · Coach {coach.name.split(' ')[0]}</span>
              </span>
              <b style={{ fontSize: 13 }}>{rp(c.price)}</b>
            </Go>
          );
        })}
      </div>

      <SectionHead label="Riwayat izin Nadia" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {nadiaConsents.map((c, i) => (
          <Go key={c.id} href={detail('consent', c.id)} className={'row' + (i ? ' divider' : '')} style={{ padding: '10px 0' }}>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{c.title}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{c.from} · {c.meta}</span>
            </span>
            <Pill tone={c.status === 'approved' ? 'ok' : c.status === 'pending' ? 'warn' : 'muted'}>
              {c.status === 'approved' ? 'Disetujui' : c.status === 'pending' ? 'Menunggu' : 'Ditolak'}
            </Pill>
          </Go>
        ))}
        <div className="divider mut" style={{ padding: '10px 0', fontSize: 12 }}>Akun OG Nadia dibuat OBL pada 10 Nov dan sudah Ibu setujui.</div>
      </div>
    </Screen>
  );
}
