'use client';

import { useState } from 'react';
import { Avatar, CountUp, FlipCard, Go, Icon, Pill, Screen, Tilt } from '@/components/ui';
import { detail } from '@/lib/data';
import { rakaAttendance, useStore, type Consent, type Registration } from '@/lib/store';
import { ContractPill, ContactSheet, familyAgenda, Initials, nadiaLook, Photo, SectionHead, SNAP, SNAP_ITEM, useSaved, type ContactId } from './_parts';

const BANNER: React.CSSProperties = { borderRadius: 24, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 };
const BANNER_ICON: React.CSSProperties = { width: 44, height: 44, borderRadius: 14, background: '#ffffff', color: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' };
const SPLIT: React.CSSProperties = { borderTop: '1px solid rgba(17,17,17,0.08)', paddingTop: 10 };

const REG_PILL: Record<Registration['status'], [string, 'ink' | 'warn' | 'ok' | 'muted']> = {
  'Menunggu izin wali': ['Butuh izin', 'warn'],
  'Ditinjau OBL': ['Ditinjau', 'ink'],
  Diterima: ['Diterima', 'ok'],
  'Ditolak wali': ['Ditolak', 'muted'],
  'Ditolak OBL': ['Ditolak OBL', 'muted']
};

const NEWS = [
  { id: 'mvp', href: detail('news', 'mvp-laga4'), img: '/img/player.jpg', pos: 'center 20%', tag: 'Garuda Muda BC', title: 'Raka terpilih MVP Laga 4', meta: '16 poin dan 7 assist saat menang 68–61 atas Rajawali Utara' },
  { id: 'libur', href: detail('news', 'jadwal-u16'), img: '/img/gym.jpg', pos: 'center 60%', tag: 'Jadwal', title: 'Latihan Rabu libur 23 & 30 Des', meta: 'Libur akhir tahun. Kelas Sabtu di GOR Cempaka Putih tetap jalan' },
  { id: 'laga5', href: '/wali/agenda', img: '/img/game.jpg', pos: 'center 40%', tag: 'Musim Perdana', title: 'Laga 5 vs Elang Timur', meta: 'Sab 19 Des 15.00 · GOR Cempaka Putih · penonton gratis' }
];

const CONTACTS = [
  { id: 'dimas' as ContactId, name: 'Dimas Hartono', role: 'Head coach U15 · balas < 1 jam', photo: '/img/av-dimas.jpg', href: detail('coach', 'dimas') },
  { id: 'rina' as ContactId, name: 'Rina Kartika', role: 'Coach fisik U15 & U12', photo: '/img/av-rina.jpg', href: detail('coach', 'rina') },
  { id: 'admin' as ContactId, name: 'Admin Garuda Muda', role: 'Iuran, jersey, jadwal GOR', photo: null, href: detail('person', 'andi') }
];

const TILE: React.CSSProperties = { padding: '12px 4px', borderRadius: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, position: 'relative', textAlign: 'center' };
const DOT: React.CSSProperties = { position: 'absolute', top: 6, right: 10, minWidth: 18, height: 18, borderRadius: 9, background: '#C94417', color: '#ffffff', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px' };

function describe(c: Consent) {
  if (c.id === 'camp-nadia') return 'Nadia ingin ikut Youth Skills Camp Bandung';
  return `${c.child}: ${c.title}`;
}

export default function WaliHome() {
  const { state } = useStore();
  const pending = state.consents.filter((c) => c.status === 'pending');
  const att = rakaAttendance(state);
  const reg = state.registrations[0];
  const [regLabel, regTone] = reg ? REG_PILL[reg.status] : ['Belum daftar', 'muted' as const];
  const camp = state.consents.find((c) => c.id === 'camp-nadia');
  const [nadiaLabel, nadiaTone, nadiaText] = nadiaLook(camp);
  const saved = useSaved();
  const [contact, setContact] = useState<ContactId | null>(null);
  const [slide, setSlide] = useState(0);

  const agenda = familyAgenda(state);
  const rakaPending = pending.filter((c) => c.child === 'Raka').length;

  return (
    <Screen role="wali">
      <div className="row">
        <div className="grow">
          <span className="lbl">Guardian · 2 anak terhubung</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.05 }}>Halo, <Go href="/akun">Ibu Sari</Go></h1>
          <span className="mut" style={{ display: 'block', fontSize: 13 }}>{pending.length ? `${pending.length} izin menunggu, ${agenda.length} agenda minggu ini` : `${agenda.length} agenda minggu ini`}</span>
        </div>
        <Go href="/wali/agenda" className="chip" style={{ height: 40 }}>Agenda</Go>
      </div>

      <Tilt style={{ borderRadius: 24 }}>
      <Go href="/wali/izin" className={(pending.length ? 'accent' : 'card') + (pending.length ? ' sheen' : '')} style={BANNER}>
        <span style={pending.length ? BANNER_ICON : { ...BANNER_ICON, background: '#E3F1E7', color: '#1E6B3A' }}>
          <Icon name="shield" size={22} />
        </span>
        <span className="grow">
          <span style={{ display: 'block', fontSize: 18, fontWeight: 600 }}>
            {pending.length ? `${pending.length} izin menunggu` : 'Semua izin terjawab'}
          </span>
          <span style={{ display: 'block', fontSize: 13 }} className={pending.length ? undefined : 'mut'}>
            {pending.length ? describe(pending[0]) : 'Riwayat keputusan ada di halaman Izin'}
          </span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </Go>
      </Tilt>

      <span className="lbl" style={{ marginTop: 4 }}>Anak</span>
      <FlipCard
        height={208}
        label="Balik kartu Raka: jadwal dan izin"
        front={
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 16px' }}>
            <Go href={detail('player', 'raka')} className="row">
              <Avatar src="/img/av-raka.jpg" alt="" />
              <span className="grow">
                <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>Raka Pratama</span>
                <span className="mut" style={{ display: 'block', fontSize: 13 }}>14 th · U15 · Guard</span>
              </span>
              <Pill tone={regTone}>{regLabel}</Pill>
            </Go>
            <div className="grid3" style={{ ...SPLIT, fontSize: 12 }}>
              <Go href="/wali/agenda"><span className="mut" style={{ display: 'block' }}>Main berikut</span><b style={{ fontSize: 14 }}>Sab 19 Des</b></Go>
              <Go href={detail('class', 'shoot')}><span className="mut" style={{ display: 'block' }}>Kelas</span><b style={{ fontSize: 14 }}>Sab 08.00</b></Go>
              <Go href="/wali/kehadiran"><span className="mut" style={{ display: 'block' }}>Hadir</span><b style={{ fontSize: 14 }}><CountUp value={att.present} /> / {att.total} sesi</b></Go>
            </div>
            <Go href="/wali/perkembangan" style={{ ...SPLIT, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, fontWeight: 600, paddingRight: 36 }}>
              <span><CountUp value={state.badges.length} /> badge · Mata Elang Emas</span>
              <span style={{ letterSpacing: '0.06em' }}>LAPORAN ↗</span>
            </Go>
          </div>
        }
        back={
          <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px' }}>
            <span className="lbl">Jadwal &amp; izin Raka</span>
            {agenda.filter((a) => a.who === 'Raka').map((a) => (
              <Go key={a.title} href={a.href} style={{ display: 'flex', gap: 10, fontSize: 13 }}>
                <b style={{ width: 52, flex: 'none' }}>{a.day}</b>
                <span className="grow">{a.title}<span className="mut"> · {a.time}</span></span>
              </Go>
            ))}
            <Go href="/wali/izin" style={{ marginTop: 'auto', fontSize: 13, color: '#F29A74', fontWeight: 600, paddingRight: 36 }}>
              {rakaPending ? `${rakaPending} izin Raka menunggu ↗` : 'Semua izin Raka terjawab ↗'}
            </Go>
          </div>
        }
      />
      <FlipCard
        height={162}
        label="Balik kartu Nadia: camp dan izin"
        front={
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 16px' }}>
            <Go href="/wali/nadia" className="row">
              <Avatar src="/img/av-nadia.jpg" alt="" />
              <span className="grow">
                <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>Nadia Pratama</span>
                <span className="mut" style={{ display: 'block', fontSize: 13 }}>11 th · U12 · belum ada tim</span>
              </span>
              <span key={nadiaLabel} className="pop" style={{ display: 'inline-flex', flex: 'none' }}><Pill tone={nadiaTone}>{nadiaLabel}</Pill></span>
            </Go>
            <span className="mut" style={{ ...SPLIT, display: 'block', fontSize: 13, paddingRight: 36 }}>{nadiaText}</span>
          </div>
        }
        back={
          <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px' }}>
            <span className="lbl">Camp &amp; izin Nadia</span>
            <Go href={detail('event', 'CAMP-BDG-2026')} style={{ fontSize: 14, fontWeight: 600 }}>Youth Skills Camp Bandung · 20–22 Des ↗</Go>
            <span className="mut" style={{ fontSize: 12 }}>GOR Pajajaran · berangkat Minggu 06.00 · Rp0</span>
            <Go href={detail('consent', 'camp-nadia')} style={{ marginTop: 'auto', fontSize: 13, color: '#F29A74', fontWeight: 600, paddingRight: 36 }}>Status izin: {nadiaLabel} ↗</Go>
          </div>
        }
      />

      <Go href="/klub-saya" className="card row" style={{ padding: '12px 16px' }}>
        <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, background: '#111', color: '#E5582B', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>
        <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Klub anak</b><span className="mut" style={{ fontSize: 12.5 }}>Garuda Muda BC · iuran, jadwal, daftarkan Nadia</span></span>
        <Icon name="chevron" size={18} />
      </Go>

      <div className="grid4" role="navigation" aria-label="Aksi cepat">
        {[
          ['Izin', 'shield', '/wali/izin', pending.length],
          ['Kelas', 'calendar', '/wali/kelas', 0],
          ['Badge', 'star', '/wali/anak', 0],
          ['Laporan', 'chart', '/wali/perkembangan', 0]
        ].map(([label, icon, href, count]) => (
          <Go key={label as string} href={href as string} className="card" style={TILE}>
            <span style={{ width: 40, height: 40, borderRadius: 14, background: '#111111', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={icon as string} size={20} />
            </span>
            {label}
            {(count as number) > 0 && <span style={DOT} aria-label={`${count} menunggu`}>{count}</span>}
          </Go>
        ))}
      </div>

      <SectionHead label="Agenda keluarga" href="/wali/agenda" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {agenda.map((a, i) => (
          <Go key={a.title} href={a.href} className={i ? 'divider' : undefined} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0' }}>
            <div style={{ width: 48, flex: 'none', textAlign: 'center', borderRadius: 12, background: a.who === 'Nadia' ? '#FBE3D6' : 'rgba(17,17,17,0.06)', padding: '6px 0' }}>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 700, lineHeight: 1.1 }}>{a.day}</span>
              <span className="num mut" style={{ display: 'block', fontSize: 11 }}>{a.time}</span>
            </div>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{a.title}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{a.who} · {a.meta}</span>
            </span>
            {a.note && <Pill tone={a.tone}>{a.note}</Pill>}
          </Go>
        ))}
      </div>

      <SectionHead label="Tagihan &amp; booking" href="/wali/tagihan" />
      {state.bills.map((b, i) => (
        <Go key={i} href={detail('bill', i)} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14 }}>
          <span><b>{b.title}</b><span className="mut" style={{ display: 'block', fontSize: 12 }}>{b.meta}</span></span>
          <Pill tone="ok">{b.status}</Pill>
        </Go>
      ))}

      <SectionHead label="Pengumuman klub" href="/wali/simpanan" more={saved.list.length ? `SIMPANAN (${saved.list.length}) ↗` : 'SIMPANAN ↗'} />
      <div className="hscroll" style={{ gap: 12, ...SNAP }} onScroll={(e) => setSlide(Math.min(NEWS.length - 1, Math.round(e.currentTarget.scrollLeft / 262)))}>
        {NEWS.map((n) => {
          const on = saved.has(`news-${n.id}`);
          return (
            <article key={n.id} className="card" style={{ flex: 'none', width: 250, padding: 0, overflow: 'hidden', ...SNAP_ITEM }}>
              <Go href={n.href} style={{ display: 'block' }}>
                <span style={{ display: 'block', position: 'relative' }}>
                  <Photo src={n.img} alt="" height={120} position={n.pos} />
                  <span className="pill" style={{ position: 'absolute', left: 10, top: 10, background: 'rgba(17,15,13,0.7)', color: '#ffffff' }}>{n.tag}</span>
                </span>
                <span style={{ padding: '10px 14px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b style={{ fontSize: 15, lineHeight: 1.2 }}>{n.title}</b>
                  <span className="mut" style={{ fontSize: 12, lineHeight: 1.35 }}>{n.meta}</span>
                </span>
              </Go>
              <div style={{ padding: '0 14px 12px', display: 'flex', flexDirection: 'column' }}>
                <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => saved.toggle({ ref: `news-${n.id}`, title: n.title, meta: n.meta, href: n.href, kind: 'Pengumuman' })} style={{ alignSelf: 'flex-start', height: 32, marginTop: 4 }}>
                  {on ? 'Tersimpan' : 'Simpan'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div aria-label={`Pengumuman ${slide + 1} dari ${NEWS.length}`} style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: -6 }}>
        {NEWS.map((n, i) => <span key={n.id} style={{ width: i === slide ? 18 : 6, height: 6, borderRadius: 3, background: i === slide ? '#C94417' : 'rgba(17,17,17,0.18)', transition: 'width .2s' }} />)}
      </div>

      <SectionHead label="Kontak klub" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {CONTACTS.map((c, i) => (
          <div key={c.name} className={'row' + (i ? ' divider' : '')} style={{ padding: '10px 0' }}>
            <Go href={c.href} className="row grow">
              {c.photo ? <Avatar src={c.photo} alt="" size={40} /> : <Initials name="Garuda Muda" size={40} bg="#C94417" />}
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{c.name}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{c.role}</span>
                {c.id !== 'admin' && <span style={{ display: 'block', marginTop: 4 }}><ContractPill coach={c.id} /></span>}
              </span>
            </Go>
            <button type="button" className="chip" style={{ height: 34 }} onClick={() => setContact(c.id)}>Chat</button>
          </div>
        ))}
      </div>
      {contact && <ContactSheet open onClose={() => setContact(null)} who={contact} />}
    </Screen>
  );
}
