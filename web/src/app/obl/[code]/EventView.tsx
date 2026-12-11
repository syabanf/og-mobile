'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { EVENTS, RULES } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Faq, Photo, SectionHead } from '../../player/_parts';
import { Carousel, EVENT_FAQ, NotFound, PageHead, Quota, SCHEDULE, STATUS_TONE, feeLabel, findEvent, useShellRole } from '../_parts';

export default function EventView() {
  const { code } = useParams<{ code: string }>();
  const { state } = useStore();
  const role = useShellRole();
  const [sheet, setSheet] = useState<'route' | 'quota' | null>(null);
  const event = findEvent(decodeURIComponent(code));

  if (!event) {
    return <Screen role={role}><NotFound back="/obl" backLabel="Kembali ke OBL" what="Event" /></Screen>;
  }

  const open = state.eventOpen[event.code];
  const reg = state.registrations.find((r) => r.code === event.code);
  const schedule = SCHEDULE[event.code] ?? [];
  const facts: [string, string, string][] = [['Tanggal', event.dates, '#jadwal'], ['Usia', event.ages, '#aturan'], ['Format', event.format, '#tentang'], ['Biaya', feeLabel(event.fee), '#aturan']];
  const others = EVENTS.filter((e) => e.code !== event.code);
  const anchor = (id: string, text: string) => <span id={id} style={{ scrollMarginTop: 24 }}>{text}</span>;

  return (
    <Screen role={role}>
      <PageHead label={event.code} title={event.title} sub={`${event.city} · ${event.dates} · ${event.format}`} />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <Photo src={event.img} alt={`Suasana ${event.venue}`} height={160}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {reg ? <Pill tone={STATUS_TONE[reg.status]}>{reg.status}</Pill> : <Pill tone={open ? 'warn' : 'muted'}>{open ? 'Pendaftaran buka' : 'Pendaftaran ditutup'}</Pill>}
            <button type="button" className="pill" onClick={() => setSheet('route')} style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', border: 0, cursor: 'pointer', fontFamily: 'inherit' }}>{event.venue} ↗</button>
          </div>
        </Photo>
        <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="grid2">
            {facts.map(([k, v, href]) => (
              <a key={k} href={href} style={{ display: 'block', padding: '8px 10px', borderRadius: 14, background: 'rgba(17,17,17,0.04)' }}>
                <div className="lbl" style={{ color: '#57524D' }}>{k} ↓</div>
                <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{v}</div>
              </a>
            ))}
          </div>
          <button type="button" onClick={() => setSheet('quota')} aria-label="Lihat rincian kuota" style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', color: '#111', fontFamily: 'inherit' }}>
            <Quota filled={event.filled} quota={event.quota} />
          </button>
        </div>
      </div>

      {reg ? (
        <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="lbl">Raka sudah terdaftar</span>
          <b style={{ fontSize: 16 }}>Sudah terdaftar · {reg.status}</b>
          <span className="mut" style={{ fontSize: 13 }}>Nomor daftar <span className="num">{reg.regNo}</span>, dikirim {reg.submittedAt}.</span>
          <Go href={`/daftar/selesai/${reg.regNo}`} className="btn">
            Lihat status pendaftaran<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span>
          </Go>
        </div>
      ) : open ? (
        <Go href={`/daftar/${event.code}`} className="btn">
          Daftar sekarang<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span>
        </Go>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button type="button" className="btn center" disabled aria-describedby="closed-why">Pendaftaran ditutup</button>
          <p id="closed-why" className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Admin OBL belum membuka pendaftaran event ini. Pantau pengumuman di halaman OBL.</p>
        </div>
      )}

      <SectionHead label={anchor('tentang', 'Tentang event')} />
      <div className="card">
        <p style={{ fontSize: 14, lineHeight: 1.5 }}>{event.about}</p>
      </div>

      {schedule.length > 0 && (
        <>
          <SectionHead label={anchor('jadwal', 'Jadwal')} />
          <ol className="card" style={{ listStyle: 'none', margin: 0, display: 'flex', flexDirection: 'column', gap: 0 }}>
            {schedule.map(([when, what], i) => (
              <li key={when + what} style={{ display: 'flex', gap: 12 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: i === 0 ? '#C94417' : '#111', marginTop: 4 }} />
                  {i < schedule.length - 1 && <span style={{ flex: 1, width: 2, background: 'rgba(17,17,17,0.12)', margin: '4px 0' }} />}
                </div>
                <div style={{ paddingBottom: i < schedule.length - 1 ? 14 : 0 }}>
                  <div className="num" style={{ fontSize: 12.5, fontWeight: 600, color: '#A3350F' }}>{when}</div>
                  <div style={{ fontSize: 14, marginTop: 2 }}>{what}</div>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <SectionHead label={anchor('aturan', 'Aturan')} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {RULES.map(([t, d]) => (
          <div key={t} style={{ display: 'flex', gap: 10 }}>
            <span style={{ color: '#1E6B3A', flex: 'none', marginTop: 1 }}><Icon name="check" size={16} stroke={2.5} /></span>
            <div><b style={{ fontSize: 14 }}>{t}</b><p className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>{d}</p></div>
          </div>
        ))}
      </div>

      <SectionHead label="Pertanyaan umum" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {EVENT_FAQ.map(([q, a], i) => <Faq key={q} q={q} first={i === 0}>{a}</Faq>)}
      </div>

      <SectionHead label="Lokasi" />
      <div className="card row">
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          <Icon name="ball" size={22} />
        </span>
        <div className="grow">
          <b style={{ fontSize: 15 }}>{event.venue}</b>
          <div className="mut" style={{ fontSize: 12.5 }}>{event.city} · parkir motor dan mobil tersedia</div>
        </div>
        <button type="button" className="chip" onClick={() => setSheet('route')}>Rute</button>
      </div>

      <SectionHead label="Event lain" href="/obl" more="SEMUA ↗" />
      <Carousel label="Event lain" width="72%">
        {others.map((e) => (
          <Go key={e.code} href={`/obl/${e.code}`} className="card" style={{ padding: 0, overflow: 'hidden', width: '100%', display: 'flex', flexDirection: 'column' }}>
            <Photo src={e.img} alt="" height={80}>
              <span className="lbl" style={{ color: '#F7D2C1' }}>{e.code}</span>
            </Photo>
            <div style={{ padding: '10px 14px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <b style={{ fontSize: 14, lineHeight: 1.2 }}>{e.title}</b>
              <span className="mut" style={{ fontSize: 12 }}>{e.dates} · {state.eventOpen[e.code] ? 'Buka' : 'Ditutup'}</span>
            </div>
          </Go>
        ))}
      </Carousel>

      <Sheet open={sheet === 'route'} onClose={() => setSheet(null)} title={`Rute ke ${event.venue}`}
        actions={<>
          <a href={`https://maps.google.com/?q=${encodeURIComponent(`${event.venue} ${event.city}`)}`} target="_blank" rel="noopener noreferrer" className="btn">Buka di Google Maps<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></a>
          <button type="button" className="btn ink-btn center" onClick={() => setSheet(null)}>Tutup</button>
        </>}
      >
        <KV k="Tempat" v={event.venue} />
        <KV k="Kota" v={event.city} />
        <KV k="Tanggal" v={event.dates} />
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>Datang 30 menit sebelum sesi untuk registrasi ulang. Parkir motor dan mobil tersedia di area GOR.</p>
      </Sheet>

      <Sheet open={sheet === 'quota'} onClose={() => setSheet(null)} title="Rincian kuota"
        actions={<>
          {open && !reg && <Go href={`/daftar/${event.code}`} className="btn">Ambil satu kursi<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></Go>}
          {reg && <Go href={`/daftar/selesai/${reg.regNo}`} className="btn">Lihat pendaftaran Raka<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></Go>}
          <button type="button" className="btn ink-btn center" onClick={() => setSheet(null)}>Tutup</button>
        </>}
      >
        <Quota filled={event.filled} quota={event.quota} />
        <KV k="Kuota total" v={event.quota} strong />
        <KV k="Sudah terisi" v={event.filled} strong />
        <KV k="Sisa kursi" v={Math.max(0, event.quota - event.filled)} strong />
        <KV k="Status pendaftaran" v={open ? 'Buka' : 'Ditutup'} />
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>Kursi dihitung saat formulir terkirim. Bila wali menolak izin atau admin OBL menolak, kursi kembali ke kuota.</p>
      </Sheet>
    </Screen>
  );
}
