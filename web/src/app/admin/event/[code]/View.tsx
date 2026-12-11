'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, Pill, Screen } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { allRegistrations, useActions, useStore } from '@/lib/store';
import { Bar, Carousel, eventHref, EVENT_FIELDS, EventToggle, Facts, ItemFormSheet, NewPill, SectionHead, StatusPill, queueHref, regHref } from '../../_parts';

function safeDecode(s: string) {
  try { return decodeURIComponent(s); } catch { return s; }
}

export default function View() {
  const { code: raw } = useParams<{ code: string }>();
  const code = safeDecode(raw);
  const { state } = useStore();
  const actions = useActions();
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  const ev = EVENTS.find((e) => e.code === code);
  const draft = (state.items.adminEvents ?? []).find((d) => d.id === code);

  if (draft) {
    const values = Object.fromEntries(EVENT_FIELDS.map((f) => [f.key, String(draft[f.key] ?? '')]));
    return (
      <Screen role="admin" tab="/admin/event">
        <div className="row"><BackLink href="/admin/event" /><div className="grow"><span className="lbl">Draf event</span><h1 className="h1" style={{ fontSize: 26 }}>{values.title}</h1></div></div>
        <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">Belum terbit</span><NewPill /></div>
          <span style={{ fontSize: 14, color: '#D9D3CC', lineHeight: 1.4 }}>Draf ini hanya terlihat oleh admin. Tim OBL menyiapkan foto, aturan usia dan format sebelum event tampil di app pemain.</span>
          <span style={{ fontSize: 12, color: '#BDB7B0' }}>Dibuat {draft.createdAt}</span>
        </div>
        <SectionHead lbl="Data event" />
        <Facts items={[['Kota', values.city], ['Tempat', values.venue], ['Tanggal', values.dates], ['Kuota', `${values.quota} pemain`]]} />
        <SectionHead lbl="Langkah sebelum terbit" />
        <ol className="card" style={{ margin: 0, padding: '12px 16px 12px 34px', fontSize: 13.5, lineHeight: 1.6 }}>
          <li>Pastikan GOR sudah dipesan untuk tanggal itu.</li>
          <li>Tentukan batas tahun lahir dan format laga.</li>
          <li>Kirim foto venue ke tim desain untuk kartu event.</li>
        </ol>
        <button type="button" className="btn ink-btn center" onClick={() => setEditing(true)}>Ubah atau hapus draf</button>
        <SectionHead lbl="Event lain musim ini" href="/admin/event" />
        <Carousel label="Event lain musim ini" width="70%">
          {EVENTS.map((e) => (
            <Go key={e.code} href={eventHref(e.code)} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
              <span className="lbl">{e.city}</span>
              <b style={{ fontSize: 14, lineHeight: 1.25 }}>{e.title}</b>
              <span className="mut" style={{ fontSize: 12 }}>{e.dates} · kuota {e.quota}</span>
            </Go>
          ))}
        </Carousel>
        <ItemFormSheet
          open={editing}
          title="Ubah draf event"
          fields={EVENT_FIELDS}
          initial={values}
          submitLabel="Simpan perubahan"
          onSubmit={(v) => actions.updateItem('adminEvents', draft.id, { ...v, quota: Number(v.quota) }, 'admin', `Draf event ${v.title}`)}
          onDelete={() => { actions.removeItem('adminEvents', draft.id, 'admin', `Draf event ${values.title}`); router.push('/admin/event'); }}
          onClose={() => setEditing(false)}
        />
      </Screen>
    );
  }

  if (!ev) {
    return (
      <Screen role="admin" tab="/admin/event">
        <div className="row"><BackLink href="/admin/event" /><div className="grow"><span className="lbl">Event</span><h1 className="h1" style={{ fontSize: 26 }}>Data tidak ditemukan</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>Tidak ada event atau draf dengan kode <b className="num">{code}</b>. Draf yang sudah dihapus tidak bisa dibuka lagi.</span>
          <Go href="/admin/event" className="btn ink-btn center">Kembali ke daftar event</Go>
        </div>
      </Screen>
    );
  }

  const regs = allRegistrations(state).filter((r) => r.code === ev.code);
  const filled = ev.filled + regs.length;
  const open = state.eventOpen[ev.code] ?? false;
  const review = regs.filter((r) => r.status === 'Ditinjau OBL').length;

  return (
    <Screen role="admin" tab="/admin/event">
      <div className="row"><BackLink href="/admin/event" /><div className="grow"><span className="lbl">{ev.code}</span><h1 className="h1" style={{ fontSize: 24 }}>{ev.title}</h1></div></div>

      <div className="ink" style={{ padding: 0, overflow: 'hidden' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local mockup photo */}
        <img src={ev.img} alt={`Suasana ${ev.venue}`} style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block' }} />
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">{ev.format}</span><Pill tone={open ? 'ok' : 'muted'}>{open ? 'Dibuka' : 'Ditutup'}</Pill></div>
          <span style={{ fontSize: 13.5, color: '#D9D3CC', lineHeight: 1.45 }}>{ev.about}</span>
          <div className="row">
            <span className="grow" style={{ fontSize: 14 }}><b>Pendaftaran {open ? 'dibuka' : 'ditutup'}</b></span>
            <EventToggle code={ev.code} title={ev.title} open={open} onConfirm={(v) => actions.setEventOpen(ev.code, v)} />
          </div>
        </div>
      </div>

      <SectionHead lbl="Kuota" />
      <Go href={queueHref({ event: ev.code })} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><span className="num" style={{ fontSize: 26, fontWeight: 600 }}>{filled}/{ev.quota}</span><Icon name="chevron" size={16} /></div>
        <Bar value={filled / ev.quota} />
        <span className="mut" style={{ fontSize: 12.5 }}>{ev.filled} dari formulir kertas dan klub, {regs.length} lewat app, {review} perlu review.</span>
      </Go>

      <SectionHead lbl="Info event" />
      <Facts items={[['Kota', ev.city], ['Tempat', ev.venue], ['Tanggal', ev.dates], ['Usia', ev.ages], ['Biaya', ev.fee ? `Rp${ev.fee.toLocaleString('id-ID')}` : 'Gratis']]} />

      <SectionHead lbl={`Pendaftar lewat app · ${regs.length}`} href={regs.length ? queueHref({ event: ev.code }) : undefined} />
      {regs.length ? (
        <div className="card" style={{ padding: '4px 16px' }}>
          {regs.map((r, i) => (
            <Go key={r.regNo} href={regHref(r.regNo)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.player}</b><span className="mut num" style={{ fontSize: 12 }}>{r.regNo} · {r.submittedAt}</span></span>
              <StatusPill status={r.status} />
            </Go>
          ))}
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mut" style={{ fontSize: 14 }}>Belum ada pendaftaran lewat app untuk event ini.{open ? '' : ' Buka pendaftaran supaya tombol Daftar tampil di app pemain.'}</span>
          <Go href="/admin/konten" className="btn ink-btn center">Umumkan lewat pengumuman</Go>
        </div>
      )}

      <Go href={`/obl/${encodeURIComponent(ev.code)}`} className="btn">Lihat halaman publik<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></Go>
    </Screen>
  );
}
