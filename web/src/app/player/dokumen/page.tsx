'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { RAKA, detail } from '@/lib/data';
import { useActions, useStore, type Item } from '@/lib/store';
import { PAST_EVENTS, passportDocs } from '../_data';
import { Photo, SectionHead } from '../_parts';

/** Collection in state.items: Raka's requests asking Ibu Sari to upload a document. */
const REQUESTS = 'playerDocRequests';
const DOC_TYPES = ['Kartu pelajar 2026/2027', 'Rapor semester terakhir', 'Surat keterangan sehat', 'Foto wajah terbaru'];
const FIELD = { width: '100%', minHeight: 44, borderRadius: 12, border: '1px solid rgba(17,17,17,0.15)', padding: '10px 12px', font: 'inherit', fontSize: 14, background: '#fff' } as const;

export default function PlayerDokumen() {
  const { state } = useStore();
  const actions = useActions();
  const docs = passportDocs(state);
  const consents = state.consents.filter((c) => c.child === 'Raka');
  const requests = state.items[REQUESTS] ?? [];
  const [open, setOpen] = useState(false);
  const [doc, setDoc] = useState('');
  const [note, setNote] = useState('');
  const [fresh, setFresh] = useState('');
  const [cancel, setCancel] = useState<Item | null>(null);
  const [cert, setCert] = useState<(typeof PAST_EVENTS)[number] | null>(null);
  const valid = doc !== '';

  const send = () => {
    if (!valid) return;
    setFresh(actions.addItem(REQUESTS, { doc, note: note.trim(), status: 'Menunggu Ibu Sari' }, 'player', `Permintaan unggah ${doc}`));
    setOpen(false);
    setDoc('');
    setNote('');
  };

  return (
    <Screen role="player" tab="/akun">
      <div className="row">
        <BackLink href="/player/paspor" label="Kembali ke paspor" />
        <div className="grow"><span className="lbl">{RAKA.ogId} · Paspor OG</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Dokumen</h1></div>
      </div>

      <div className="ink grid3" style={{ padding: '14px 18px' }}>
        {[{ k: 'valid', v: docs.filter((d) => d.tone === 'ok').length, href: '#identitas' }, { k: 'izin wali', v: consents.length, href: '#izin' }, { k: 'sertifikat', v: PAST_EVENTS.length, href: '#sertifikat' }].map((m) => (
          <Go key={m.k} href={m.href}><div className="num" style={{ fontSize: 24, fontWeight: 600 }}>{m.v}</div><div className="mut" style={{ fontSize: 12 }}>{m.k} ↗</div></Go>
        ))}
      </div>

      <SectionHead label={<span id="identitas">Identitas & izin paspor</span>} more="+ MINTA UNGGAH" onClick={() => setOpen(true)} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {docs.map((d, i) => (
          <Go key={d.name} href={d.href.startsWith('/player/dokumen') ? '/player/paspor' : d.href} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span style={{ width: 30, height: 30, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: d.tone === 'ok' ? '#E3F1E7' : 'rgba(17,17,17,0.06)', color: d.tone === 'ok' ? '#1E6B3A' : '#57524D' }}>
              <Icon name={d.tone === 'ok' ? 'check' : 'shield'} size={16} />
            </span>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div>
              <div className="mut" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.meta}</div>
            </div>
            <Pill tone={d.tone}>{d.status}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead label={`Permintaan ke wali · ${requests.length}`} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {requests.length ? requests.map((r, i) => (
          <SwipeRow key={r.id} right={{ label: 'Batalkan', icon: 'logout', tone: 'danger', onAction: () => setCancel(r) }} style={{ borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, borderRadius: 0, background: '#fff' }}>
          <div className="row" style={{ padding: '11px 0' }}>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{String(r.doc)}</div>
              <div className="mut" style={{ fontSize: 12 }}>{String(r.status)} · {r.createdAt}{r.note ? ' · ' + String(r.note) : ''}</div>
            </div>
            {r.id === fresh && <Pill tone="ink">Baru</Pill>}
            <button type="button" className="chip" style={{ height: 34 }} onClick={() => setCancel(r)}>Batalkan</button>
          </div>
          </SwipeRow>
        )) : (
          <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
            <span className="mut" style={{ fontSize: 13 }}>Dokumen diunggah Ibu Sari dari akun wali. Kirim permintaan bila ada yang perlu diperbarui.</span>
            <button type="button" className="chip on" onClick={() => setOpen(true)}>+ Minta Ibu Sari unggah</button>
          </div>
        )}
      </div>

      {requests.length > 0 && <SwipeHint text="Geser kiri untuk batalkan permintaan" />}

      <SectionHead label={<span id="izin">Izin wali · {consents.length}</span>} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {consents.map((c, i) => (
          <Go key={c.id} href={detail('consent', c.id)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{c.title}</div>
              <div className="mut" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.from} · {c.meta}</div>
            </div>
            <Pill tone={c.status === 'approved' ? 'ok' : c.status === 'declined' ? 'muted' : 'warn'}>{c.status === 'approved' ? 'Disetujui' : c.status === 'declined' ? 'Ditolak' : 'Menunggu'}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead label="Formulir pendaftaran" href="/player/kompetisi" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {state.registrations.length ? state.registrations.map((r, i) => (
          <Go key={r.regNo} href={detail('registration', r.regNo)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <Icon name="doc" size={18} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{r.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{r.regNo} · dikirim {r.submittedAt}</div>
            </div>
            <span aria-hidden="true">↗</span>
          </Go>
        )) : <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada formulir. <Go href="/player/kompetisi" style={{ fontWeight: 600, color: '#111' }}>Daftar kompetisi ↗</Go></p>}
      </div>

      <SectionHead label={<span id="sertifikat">Sertifikat</span>} />
      {PAST_EVENTS.map((p) => (
        <button key={p.id} id={'sertifikat-' + p.id} type="button" className="card" onClick={() => setCert(p)} style={{ padding: 0, overflow: 'hidden', textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer', width: '100%' }}>
          <Photo src={p.img} alt="" height={96} position={p.pos}>
            <span style={{ fontSize: 16, fontWeight: 700, textTransform: 'uppercase' }}>{p.title}</span>
          </Photo>
          <div className="row" style={{ padding: '10px 14px' }}><span className="grow mut" style={{ fontSize: 12 }}>{p.meta}</span><span style={{ fontSize: 12, fontWeight: 600 }}>LIHAT ↗</span></div>
        </button>
      ))}

      <Sheet open={open} onClose={() => setOpen(false)} title="Minta Ibu Sari unggah dokumen"
        actions={<>
          <button type="button" className="btn center" disabled={!valid} onClick={send}>Kirim permintaan</button>
          {!valid && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Pilih dokumen dulu.</span>}
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setOpen(false)}>Batal</button>
        </>}>
        <fieldset style={{ border: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <legend className="lbl" style={{ marginBottom: 6 }}>Dokumen</legend>
          {DOC_TYPES.map((t) => (
            <label key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
              <input type="radio" name="doc" checked={doc === t} onChange={() => setDoc(t)} />{t}
            </label>
          ))}
        </fieldset>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Pesan untuk Ibu Sari (opsional)
          <textarea style={FIELD} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Kartu pelajar baru sudah dibagikan sekolah." />
        </label>
      </Sheet>

      <Sheet open={cancel !== null} onClose={() => setCancel(null)} title="Batalkan permintaan?"
        actions={<>
          <button type="button" className="btn center" onClick={() => { if (cancel) actions.removeItem(REQUESTS, cancel.id, 'player', `Permintaan unggah ${String(cancel.doc)}`); setCancel(null); }}>Ya, batalkan</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setCancel(null)}>Kembali</button>
        </>}>
        <KV k="Dokumen" v={String(cancel?.doc ?? '')} />
        <p className="mut" style={{ fontSize: 13 }}>Ibu Sari tidak lagi melihat permintaan ini di akun wali.</p>
      </Sheet>

      <Sheet open={cert !== null} onClose={() => setCert(null)} title={cert?.title ?? 'Sertifikat'}
        actions={<button type="button" className="chip" style={{ height: 44 }} onClick={() => setCert(null)}>Tutup</button>}>
        <div style={{ border: '2px solid #C94417', borderRadius: 18, padding: 18, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="lbl">Our Basketball League</span>
          <b style={{ fontSize: 18 }}>{RAKA.name}</b>
          <span style={{ fontSize: 13 }}>{cert?.title}</span>
          <span className="mut" style={{ fontSize: 12 }}>{cert?.meta}</span>
          <span className="num mut" style={{ fontSize: 11 }}>No. {RAKA.ogId}-{cert?.id.toUpperCase()}</span>
        </div>
        <KV k="Pemilik" v={RAKA.name} />
        <KV k="Terhubung" v="Paspor OG" />
      </Sheet>
    </Screen>
  );
}
