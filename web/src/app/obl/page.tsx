'use client';

import Link from 'next/link';
import { Avatar, CountUp, FlipCard, Go, Icon, Pill, Screen, Tilt } from '@/components/ui';
import { CLASSES, COACHES, EVENTS, NEWS, PEOPLE, RULES, detail } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Faq, Photo, SectionHead } from '../player/_parts';
import { Carousel, Quota, STATUS_TONE, feeLabel, useShellRole } from './_parts';

const COACH_KEYS = Object.keys(COACHES) as (keyof typeof COACHES)[];

export default function OblHome() {
  const { state } = useStore();
  const role = useShellRole();
  const openCount = EVENTS.filter((e) => state.eventOpen[e.code]).length;
  const cities = new Set(EVENTS.map((e) => e.city)).size;
  const openSeats = CLASSES.reduce((n, c) => n + Math.max(0, c.seats - c.taken), 0);

  return (
    <Screen role={role}>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="grow">
          <span className="lbl">Our Basketball League</span>
          <h1 className="h1" style={{ marginTop: 2 }}>Liga basket pelajar</h1>
          <p className="mut" style={{ fontSize: 13, marginTop: 4 }}>Musim Perdana 2026/27 · U12 sampai U16 · {cities} kota</p>
        </div>
        {role ? <Go href="/daftar" className="chip on">Daftar</Go> : <Link href="/" className="chip">Masuk</Link>}
      </div>

      <Tilt className="card sheen" style={{ padding: 0, overflow: 'hidden' }}>
        <Go href="/daftar" label="Daftar event OBL" style={{ display: 'block' }}>
          <Photo src="/img/game.jpg" alt="Pemain U15 berebut bola di laga OBL" height={170} position="center 40%">
            <span className="pill" style={{ alignSelf: 'flex-start', background: '#C94417', color: '#fff' }}>Musim Perdana 2026/27</span>
            <b style={{ fontSize: 20, lineHeight: 1.1, marginTop: 6 }}>Trial, camp dan liga U12 sampai U16. Semua event gratis.</b>
          </Photo>
        </Go>
        <div className="grid3" style={{ padding: '10px 14px' }}>
          <Go href="/daftar" style={{ display: 'block', padding: '4px 0' }} label={`${openCount} event buka, pilih event`}><div className="num" style={{ fontSize: 20, fontWeight: 600 }}><CountUp value={openCount} /></div><div className="mut" style={{ fontSize: 12 }}>event buka ↗</div></Go>
          <a href="#event-musim" style={{ display: 'block', padding: '4px 0' }}><div className="num" style={{ fontSize: 20, fontWeight: 600 }}><CountUp value={cities} /></div><div className="mut" style={{ fontSize: 12 }}>kota ↓</div></a>
          <a href="#aturan" style={{ display: 'block', padding: '4px 0' }}><div className="num" style={{ fontSize: 20, fontWeight: 600 }}>Rp0</div><div className="mut" style={{ fontSize: 12 }}>biaya daftar ↓</div></a>
        </div>
      </Tilt>

      {state.announcement && (
        <Go href="/daftar" className="ink" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 14px' }}>
          <span style={{ color: '#F29A74', flex: 'none', marginTop: 2 }}><Icon name="megaphone" size={20} /></span>
          <div className="grow">
            <span className="lbl">Pengumuman OBL</span>
            <p style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 2 }}>{state.announcement}</p>
          </div>
          <Icon name="chevron" size={18} />
        </Go>
      )}

      {state.registrations.length > 0 && (
        <>
          <SectionHead label="Pendaftaran Raka" href="/daftar" more="DAFTAR LAGI ↗" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.registrations.map((r) => (
              <Go key={r.regNo} href={`/daftar/selesai/${r.regNo}`} className="card row" style={{ padding: '12px 14px' }}>
                <div className="grow">
                  <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{r.title}</div>
                  <div className="mut num" style={{ fontSize: 12 }}>{r.regNo} · langkah {r.step}/5</div>
                </div>
                <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill>
              </Go>
            ))}
          </div>
        </>
      )}

      <SectionHead label={<span id="event-musim" style={{ scrollMarginTop: 24 }}>Event musim ini</span>} href="/daftar" more="SEMUA ↗" />
      <Carousel label="Event musim ini">
        {EVENTS.map((e) => {
          const open = state.eventOpen[e.code];
          const reg = state.registrations.find((r) => r.code === e.code);
          const status = reg ? <Pill tone={STATUS_TONE[reg.status]}>{reg.status}</Pill> : <Pill tone={open ? 'warn' : 'muted'}>{open ? 'Buka' : 'Ditutup'}</Pill>;
          return (
            <FlipCard
              key={e.code}
              height={236}
              label={`Balik kartu ${e.title}`}
              style={{ width: '100%' }}
              front={
                <div className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative', color: '#fff' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local demo photo */}
                  <img src={e.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,15,13,0.1) 20%, rgba(17,15,13,0.9))' }} />
                  <div style={{ position: 'absolute', inset: 0, padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                      <span className="lbl" style={{ color: '#F7D2C1' }}>{e.code}</span>
                      {status}
                    </div>
                    <div style={{ marginTop: 'auto' }}>
                      <b style={{ fontSize: 19, lineHeight: 1.1, display: 'block' }}>{e.title}</b>
                      <span style={{ fontSize: 12.5, color: '#E8E2DC' }}>{e.city} · {e.format}</span>
                    </div>
                    <Go href={`/obl/${e.code}`} className="chip" style={{ alignSelf: 'flex-start', height: 32, fontSize: 12, background: 'rgba(255,255,255,0.9)' }}>Lihat detail</Go>
                  </div>
                </div>
              }
              back={
                <div className="ink" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                    <span className="lbl">{e.code}</span>
                    {status}
                  </div>
                  <div className="grid2" style={{ gap: 8 }}>
                    <div><div className="mut" style={{ fontSize: 11 }}>Tanggal</div><b style={{ fontSize: 13 }}>{e.dates}</b></div>
                    <div><div className="mut" style={{ fontSize: 11 }}>Biaya</div><b style={{ fontSize: 13 }}>{feeLabel(e.fee)}</b></div>
                    <div style={{ gridColumn: 'span 2' }}><div className="mut" style={{ fontSize: 11 }}>Usia · tempat</div><b style={{ fontSize: 13 }}>{e.ages} · {e.venue}</b></div>
                  </div>
                  <Quota filled={e.filled} quota={e.quota} dark />
                  <div className="row" style={{ marginTop: 'auto', gap: 8, paddingRight: 36 }}>
                    {reg
                      ? <Go href={`/daftar/selesai/${reg.regNo}`} className="chip" style={{ height: 34, fontSize: 12 }}>Status {reg.regNo}</Go>
                      : open ? <Go href={`/daftar/${e.code}`} className="chip on" style={{ height: 34, fontSize: 12 }}>Daftar</Go> : <span className="mut" style={{ fontSize: 12 }}>Pendaftaran belum dibuka</span>}
                    <Go href={`/obl/${e.code}`} className="chip" style={{ height: 34, fontSize: 12 }}>Detail</Go>
                  </div>
                </div>
              }
            />
          );
        })}
      </Carousel>
      <p className="mut" style={{ fontSize: 12, textAlign: 'center', marginTop: -8 }}>Ketuk kartu untuk melihat tanggal, biaya dan kuota.</p>

      <SectionHead label="Kabar OBL" />
      <Carousel label="Kabar OBL" width="78%">
        {NEWS.map((n) => (
          <Go key={n.id} href={detail('news', n.id)} className="card" style={{ padding: 0, overflow: 'hidden', width: '100%', display: 'flex', flexDirection: 'column' }}>
            <Photo src={n.img} alt="" height={92}>
              <span className="pill" style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.2)', color: '#fff' }}>{n.tag}</span>
            </Photo>
            <div style={{ padding: '10px 14px 14px' }}>
              <span className="lbl">{n.date}</span>
              <div style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.2, marginTop: 2 }}>{n.title}</div>
            </div>
          </Go>
        ))}
      </Carousel>

      <SectionHead label="Coach & kelas latihan" href="/jelajah" more="JELAJAHI ↗" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 14 }}>
        <div className="grid3">
          {COACH_KEYS.map((k) => (
            <Go key={k} href={detail('coach', k)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, textAlign: 'center' }} label={`Coach ${PEOPLE[k].name}`}>
              <Avatar src={PEOPLE[k].photo} alt="" size={48} />
              <b style={{ fontSize: 12.5, lineHeight: 1.1 }}>{PEOPLE[k].name.split(' ')[0]}</b>
              <span className="num mut" style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 2 }}><Icon name="star" size={11} />{COACHES[k].rating.toFixed(1)}</span>
            </Go>
          ))}
        </div>
        <Go href="/jelajah" className="row" style={{ padding: '8px 0', borderTop: '1px solid rgba(17,17,17,0.08)' }}>
          <span className="grow" style={{ fontSize: 13, fontWeight: 600 }}>{CLASSES.length} kelas di Jakarta, sisa {openSeats} kursi</span>
          <Icon name="chevron" size={18} />
        </Go>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CLASSES.map((c) => (
            <Go key={c.id} href={detail('class', c.id)} className="chip" style={{ height: 32, fontSize: 12 }}>
              {c.title}{c.taken >= c.seats && <span className="mut" style={{ fontWeight: 600 }}>· penuh</span>}
            </Go>
          ))}
        </div>
      </div>

      <SectionHead label={<span id="aturan" style={{ scrollMarginTop: 24 }}>Aturan & siapa yang boleh ikut</span>} />
      <div className="card" style={{ padding: '2px 14px' }}>
        {RULES.map(([q, a], i) => <Faq key={q} q={q} first={i === 0}>{a}</Faq>)}
      </div>

      <div className="accent" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b style={{ fontSize: 18, lineHeight: 1.15 }}>Siap ikut? Daftar pakai akun OG dalam 4 langkah.</b>
        <p style={{ fontSize: 13, lineHeight: 1.4, color: '#FBE3D8' }}>Data pemain terisi dari akun OG. Wali menyetujui lewat akun OG wali, lalu admin OBL meninjau.</p>
        <Go href="/daftar" className="btn ink-btn">
          Daftar sekarang<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span>
        </Go>
      </div>
    </Screen>
  );
}
