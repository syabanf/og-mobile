'use client';

import { useState } from 'react';
import { FlipCard, Go, Icon, KV, Pill, Screen, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { allRegistrations, useActions, useStore, type Item } from '@/lib/store';
import { AdminHeader, Bar, ConfirmSheet, EVENT_FIELDS, EventToggle, Facts, ItemFormSheet, NewPill, SectionHead, StatusPill, SWIPE_ITEM, eventHref, queueHref, regHref } from '../_parts';

export default function AdminEvent() {
  const { state } = useStore();
  const actions = useActions();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [removing, setRemoving] = useState<Item | null>(null);
  const regs = allRegistrations(state);
  const drafts = state.items.adminEvents ?? [];
  const openCount = EVENTS.filter((e) => state.eventOpen[e.code]).length;
  const players = regs.slice(0, 3);

  return (
    <Screen role="admin">
      <AdminHeader />
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="grow"><span className="lbl">{openCount} dari {EVENTS.length} dibuka</span><h1 className="h1" style={{ marginTop: 2 }}>Event &amp; musim</h1></div>
        <button type="button" className="btn ink-btn center" onClick={() => setAdding(true)} style={{ height: 40, padding: '0 14px', fontSize: 12 }}>+ Event baru</button>
      </div>

      {drafts.length > 0 && <>
        <SectionHead lbl={`Draf event · ${drafts.length}`} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {drafts.map((d) => (
            <SwipeRow key={d.id} style={SWIPE_ITEM} left={{ label: 'Ubah', icon: 'doc', tone: 'ink', onAction: () => setEditing(d) }} right={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => setRemoving(d) }}>
              <Go href={eventHref(d.id)} className="row" style={{ padding: '12px 14px' }}>
                <span className="grow">
                  <b style={{ display: 'block', fontSize: 15 }}>{String(d.title)}</b>
                  <span className="mut" style={{ fontSize: 12 }}>{String(d.venue)} · {String(d.dates)} · kuota {String(d.quota)}</span>
                </span>
                <NewPill />
                <Icon name="chevron" size={16} />
              </Go>
            </SwipeRow>
          ))}
          <SwipeHint text="Geser kiri untuk Hapus, kanan untuk Ubah" />
        </div>
      </>}

      <SectionHead lbl="Event musim ini" />
      {EVENTS.map((e) => {
        const inApp = regs.filter((r) => r.code === e.code).length;
        const filled = e.filled + inApp;
        const open = state.eventOpen[e.code] ?? false;
        return (
          <article key={e.code} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <FlipCard
              height={196}
              label={`Balik kartu ${e.title}`}
              front={
                <div className="ink" style={{ padding: 0, position: 'relative' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local mockup photo */}
                  <img src={e.img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }} />
                  <div style={{ position: 'absolute', inset: 0, padding: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: 'linear-gradient(180deg, rgba(17,15,13,0.1), rgba(17,15,13,0.85))' }}>
                    <div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">{e.code}</span><Pill tone={open ? 'ok' : 'muted'}>{open ? 'Dibuka' : 'Ditutup'}</Pill></div>
                    <div style={{ paddingRight: 36 }}>
                      <b style={{ display: 'block', fontSize: 18, lineHeight: 1.2 }}>{e.title}</b>
                      <span style={{ fontSize: 12.5, color: '#D9D3CC' }}>{e.venue} · {e.format}</span>
                    </div>
                  </div>
                </div>
              }
              back={
                <div className="ink" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <span className="lbl">{e.city} · {e.format}</span>
                  <KV k="Tanggal" v={e.dates} />
                  <KV k="Biaya" v={e.fee ? `Rp${e.fee.toLocaleString('id-ID')}` : 'Gratis'} />
                  <KV k="Usia" v={e.ages.replace('Lahir ', '')} />
                  <Bar value={filled / e.quota} color={filled >= e.quota ? '#8E2F0C' : '#C94417'} />
                  <div className="row" style={{ justifyContent: 'space-between', paddingRight: 36 }}>
                    <span className="num" style={{ fontSize: 12.5 }}><b>{filled}</b>/{e.quota} kursi</span>
                    <Go href={eventHref(e.code)} style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#F29A74' }}>DETAIL ↗</Go>
                  </div>
                </div>
              }
            />
            <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Go href={queueHref({ event: e.code })} className="row" style={{ fontSize: 13 }}>
                <span className="grow mut">{inApp} pendaftaran lewat app · {filled}/{e.quota} kursi</span><Icon name="chevron" size={16} />
              </Go>
              <div className="divider" />
              <div className="row">
                <span className="grow" style={{ fontSize: 14 }}><b>Pendaftaran {open ? 'dibuka' : 'ditutup'}</b><span className="mut" style={{ display: 'block', fontSize: 12 }}>{open ? 'Tombol Daftar tampil di app pemain.' : 'Pemain hanya bisa melihat info event.'}</span></span>
                <EventToggle code={e.code} title={e.title} open={open} onConfirm={(v) => actions.setEventOpen(e.code, v)} />
              </div>
              <div className="row" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em' }}>
                <Go href={eventHref(e.code)} className="grow" style={{ color: '#111111' }}>DETAIL EVENT ↗</Go>
                <Go href={`/obl/${encodeURIComponent(e.code)}`} style={{ color: '#A3350F' }}>HALAMAN PUBLIK ↗</Go>
              </div>
            </div>
          </article>
        );
      })}

      <SectionHead lbl="Musim" />
      <Tilt style={{ borderRadius: 22 }}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 18 }}>Musim Perdana 2026/27</b><Pill tone="ok">Aktif</Pill></div>
        <span style={{ fontSize: 13, color: '#D9D3CC', lineHeight: 1.4 }}>Empat event di Jakarta, Bandung dan Surabaya. Trial dan camp Desember 2026, liga Januari sampai April 2027. Skuad dikunci setelah cek skill 05 Jan 2027.</span>
      </div>
      </Tilt>
      <Facts items={[['Trial Jakarta', '01–15 Des 2026', eventHref('TRIAL-JKT-2026')], ['Camp Bandung', '20–22 Des 2026', eventHref('CAMP-BDG-2026')], ['Liga U16 Jakarta', 'Jan–Mar 2027', eventHref('OBL-U16-JKT')], ['Liga U12 Surabaya', 'Feb–Apr 2027', eventHref('OBL-U12-SBY')]]} />

      <SectionHead lbl="Pemain terdaftar" href="/admin/pemain" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {players.map((r, i) => (
          <Go key={r.regNo} href={regHref(r.regNo)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.player}</b><span className="mut" style={{ fontSize: 12 }}>{r.code}</span></span>
            <StatusPill status={r.status} />
          </Go>
        ))}
      </div>

      <ItemFormSheet
        open={adding}
        title="Event baru"
        fields={EVENT_FIELDS}
        submitLabel="Simpan sebagai draf"
        onSubmit={(v) => actions.addItem('adminEvents', { ...v, quota: Number(v.quota) }, 'admin', `Draf event ${v.title}`)}
        onClose={() => setAdding(false)}
      />
      <ItemFormSheet
        open={editing !== null}
        title="Ubah draf event"
        fields={EVENT_FIELDS}
        initial={editing ? Object.fromEntries(EVENT_FIELDS.map((f) => [f.key, String(editing[f.key] ?? '')])) : undefined}
        submitLabel="Simpan perubahan"
        onSubmit={(v) => editing && actions.updateItem('adminEvents', editing.id, { ...v, quota: Number(v.quota) }, 'admin', `Draf event ${v.title}`)}
        onDelete={() => editing && actions.removeItem('adminEvents', editing.id, 'admin', `Draf event ${String(editing.title)}`)}
        onClose={() => setEditing(null)}
      />
      <ConfirmSheet open={removing !== null} title="Hapus draf event?" confirmLabel="Ya, hapus" tone="danger" onConfirm={() => removing && actions.removeItem('adminEvents', removing.id, 'admin', `Draf event ${String(removing.title)}`)} onClose={() => setRemoving(null)}>
        <KV k="Draf" v={String(removing?.title ?? '')} />
        <KV k="Tanggal" v={String(removing?.dates ?? '')} />
        <span className="mut" style={{ fontSize: 13 }}>Draf hilang dari daftar dan tidak bisa dikembalikan.</span>
      </ConfirmSheet>
    </Screen>
  );
}
