'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { detail, EVENTS } from '@/lib/data';
import { allRegistrations, findRegistration, useStore, type Decision, type DemoState, type Registration } from '@/lib/store';
import { DOCS, FIELD, Facts, ReviewSheet, SectionHead, StatusPill, queueHref, regHref, type ReviewDecision } from '../../_parts';

/** Players who have a public profile at /detail/player/<id>. */
const PROFILE: Record<string, string> = { 'Raka Pratama': 'raka', 'Kevin Halim': 'kevin', 'Bima Santoso': 'bima' };

const STEPS = ['Formulir dikirim', 'Izin wali diminta', 'Izin wali diberikan', 'Ditinjau OBL', 'Keputusan OBL'];
const CONSENT_LOOK: Record<Decision, ['ok' | 'warn' | 'muted', string]> = {
  approved: ['ok', 'Wali setuju'],
  pending: ['warn', 'Menunggu wali'],
  declined: ['muted', 'Wali menolak']
};

/** Raka's consent lives in state.consents; other players' consent follows their registration status. */
function consentOf(state: DemoState, r: Registration): Decision {
  const c = state.consents.find((x) => x.id === 'reg-' + r.code) ?? state.consents.find((x) => x.unlocks === r.code && x.child === 'Raka');
  if (r.player === 'Raka Pratama' && c) return c.status;
  if (r.status === 'Menunggu izin wali') return 'pending';
  if (r.status === 'Ditolak wali') return 'declined';
  return 'approved';
}

function safeDecode(s: string) {
  try { return decodeURIComponent(s); } catch { return s; }
}

export default function View() {
  const { regNo: raw } = useParams<{ regNo: string }>();
  const regNo = safeDecode(raw);
  const { state } = useStore();
  const [docs, setDocs] = useState<boolean[]>(() => DOCS.map(() => false));
  const [note, setNote] = useState('');
  const [contact, setContact] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pending, setPending] = useState<ReviewDecision | null>(null);
  const r = findRegistration(state, regNo);

  if (!r) {
    return (
      <Screen role="admin" tab="/admin/pendaftaran">
        <div className="row"><BackLink href="/admin/pendaftaran" /><div className="grow"><span className="lbl">Pendaftaran</span><h1 className="h1" style={{ fontSize: 26 }}>Data tidak ditemukan</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>Tidak ada pendaftaran dengan nomor <b className="num">{regNo}</b>. Nomor bisa salah ketik, atau data demo sudah direset dari Akun.</span>
          <Go href="/admin/pendaftaran" className="btn ink-btn center">Kembali ke antrian</Go>
        </div>
      </Screen>
    );
  }

  const ev = EVENTS.find((e) => e.code === r.code);
  const consent = consentOf(state, r);
  const consentId = r.player === 'Raka Pratama' ? (state.consents.find((x) => x.id === 'reg-' + r.code) ?? state.consents.find((x) => x.unlocks === r.code))?.id : undefined;
  const [consentTone, consentText] = CONSENT_LOOK[consent];
  const decided = r.status === 'Diterima' || r.status === 'Ditolak OBL';
  const docsDone = docs.every(Boolean);
  const accepted = r.status === 'Diterima';
  const nextReview = allRegistrations(state).find((x) => x.status === 'Ditinjau OBL' && x.regNo !== r.regNo);
  const f = r.form;

  return (
    <Screen role="admin" tab="/admin/pendaftaran">
      <div className="row"><BackLink href="/admin/pendaftaran" /><div className="grow"><span className="lbl">{r.regNo}</span><h1 className="h1" style={{ fontSize: 26 }}>{r.player}</h1></div></div>

      <div className="ink" style={{ padding: 0, overflow: 'hidden' }}>
        {ev && (
          // eslint-disable-next-line @next/next/no-img-element -- local mockup photo
          <img src={ev.img} alt={`Suasana ${ev.venue}`} style={{ width: '100%', height: 140, objectFit: 'cover', display: 'block' }} />
        )}
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">{r.code}</span><StatusPill status={r.status} /></div>
          <b style={{ fontSize: 18, lineHeight: 1.2 }}>{r.title}</b>
          <span style={{ fontSize: 13, color: '#D9D3CC' }}>{ev ? `${ev.venue} · ${ev.dates} · ${ev.ages}` : r.meta}</span>
          <span style={{ fontSize: 12, color: '#BDB7B0' }}>Dikirim {r.submittedAt}</span>
          <Go href={`/obl/${encodeURIComponent(r.code)}`} style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#F29A74', paddingTop: 4 }}>LIHAT HALAMAN EVENT ↗</Go>
        </div>
      </div>

      <SectionHead lbl="Data pemain" href={PROFILE[r.player] ? detail('player', PROFILE[r.player]) : undefined} action="PROFIL ↗" />
      {f ? (
        <Facts items={[['Nama', f.child], ['Tanggal lahir', f.birth], ['Sekolah', f.school], ['Posisi', f.position], ['Ukuran jersey', f.size], ['Tahu OBL dari', f.source, queueHref({ sumber: f.source })]]} />
      ) : (
        <div className="card mut" style={{ fontSize: 14 }}>Didaftarkan lewat tombol cepat di Kompetisi, tanpa formulir lengkap. Minta wali melengkapi data sebelum menerima.</div>
      )}

      <SectionHead lbl="Wali & izin" />
      <button type="button" className="card" onClick={() => setContact(true)} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14, textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer', width: '100%' }}>
        <div className="row">
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{f?.guardian ?? 'Wali belum diisi'}</b><span className="mut num" style={{ fontSize: 12 }}>{f?.guardianPhone ?? 'Nomor HP belum ada'}</span></span>
          <Pill tone={consentTone}>{consentText}</Pill>
          <Icon name="chevron" size={16} />
        </div>
        <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>
          {consent === 'approved' && 'Wali sudah menyetujui lewat app wali. Pendaftaran boleh diputuskan.'}
          {consent === 'pending' && 'Permintaan izin sudah terkirim ke app wali. Belum ada jawaban.'}
          {consent === 'declined' && 'Wali menolak izin. Pendaftaran berhenti dan tidak perlu direview.'}
        </span>
      </button>
      <Sheet open={contact} onClose={() => setContact(false)} title={`Wali ${r.player}`} actions={<>
        {consentId && <Go href={detail('consent', consentId)} className="btn center">Buka permintaan izin</Go>}
        {f?.guardianPhone && <button type="button" className={'btn center' + (consentId ? ' ink-btn' : '')} onClick={() => { void navigator.clipboard?.writeText(f.guardianPhone); setCopied(true); }}>{copied ? 'Nomor tersalin' : 'Salin nomor HP'}</button>}
        <button type="button" className="btn ink-btn center" onClick={() => setContact(false)}>Tutup</button>
      </>}>
        <KV k="Nama" v={f?.guardian ?? 'Belum diisi'} />
        <KV k="HP" v={f?.guardianPhone ?? 'Belum ada'} strong />
        <KV k="Izin" v={<Pill tone={consentTone}>{consentText}</Pill>} />
        <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>Hubungi wali hanya untuk urusan pendaftaran. Nomor yang terlihat disamarkan sesuai aturan privasi OBL.</span>
      </Sheet>

      <SectionHead lbl="Cek dokumen" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {DOCS.map((d, i) => (
          <label key={d} className="row" style={{ padding: '12px 0', cursor: 'pointer', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <input type="checkbox" checked={docs[i]} onChange={(e) => setDocs(docs.map((v, j) => (j === i ? e.target.checked : v)))} style={{ width: 20, height: 20, accentColor: '#1E6B3A', flex: 'none' }} />
            <span className="grow" style={{ fontSize: 14 }}>{d}</span>
          </label>
        ))}
        <div className="mut" style={{ fontSize: 12, padding: '0 0 12px' }}>{docs.filter(Boolean).length}/{DOCS.length} dokumen dicek. Centang ini hanya catatan kerja di perangkatmu.</div>
      </div>

      <SectionHead lbl="Riwayat" />
      <ol className="card" style={{ listStyle: 'none', margin: 0, padding: '6px 16px' }}>
        {STEPS.map((s, i) => {
          const done = i < r.step;
          return (
            <li key={s} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <span style={{ width: 26, height: 26, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? '#1E6B3A' : 'rgba(17,17,17,0.08)', color: done ? '#ffffff' : '#57524D', fontSize: 12, fontWeight: 600 }}>
                {done ? <Icon name="check" size={13} stroke={3} /> : i + 1}
              </span>
              <span className="grow" style={{ fontSize: 14, fontWeight: done ? 600 : 400 }}>{i === 4 && decided ? `Keputusan OBL: ${r.status}` : s}</span>
            </li>
          );
        })}
      </ol>

      <SectionHead lbl="Keputusan" />
      {decided ? (
        <div className="card" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', textAlign: 'center', border: `2px solid ${accepted ? '#1E6B3A' : '#8E2F0C'}` }}>
          <span style={{ width: 56, height: 56, borderRadius: '50%', background: accepted ? '#1E6B3A' : '#8E2F0C', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={accepted ? 'check' : 'doc'} size={26} stroke={3} /></span>
          <b style={{ fontSize: 18 }}>{accepted ? 'Pendaftaran diterima' : 'Pendaftaran ditolak'}</b>
          <span className="mut num" style={{ fontSize: 12 }}>{r.regNo} · {r.code}</span>
          <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>{r.note ? `Catatan: ${r.note}` : 'Tanpa catatan.'}</span>
          <span className="mut" style={{ fontSize: 12 }}>{accepted ? `${r.player} dan ${f?.guardian ?? 'wali'} mendapat konfirmasi di app.` : `${f?.guardian ?? 'Wali'} menerima alasan penolakan di app.`}</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', marginTop: 4 }}>
            {nextReview && <Go href={regHref(nextReview.regNo)} className="btn center">Review berikutnya: {nextReview.player}</Go>}
            <Go href={queueHref({ status: 'review' })} className="btn ink-btn center">Kembali ke antrian</Go>
          </div>
        </div>
      ) : r.status === 'Ditolak wali' ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>Wali menolak izin, jadi tidak ada yang perlu diputuskan. Pemain bisa daftar ulang bila wali berubah pikiran.</span>
          <Go href={queueHref({ status: 'review' })} className="btn ink-btn center">Lihat yang perlu review</Go>
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {r.status === 'Menunggu izin wali' && (
            <div className="row" style={{ alignItems: 'flex-start', fontSize: 13, lineHeight: 1.4, color: '#8E2F0C' }}>
              <Icon name="lock" size={18} />
              <span className="grow">Menunggu izin wali. Tombol terkunci sampai {f?.guardian ?? 'wali'} menyetujui, karena pemain di bawah 18 tahun tidak boleh diterima tanpa izin wali.</span>
            </div>
          )}
          <div>
            <label htmlFor="catatan" className="lbl" style={{ display: 'block', marginBottom: 6 }}>Catatan untuk wali</label>
            <textarea id="catatan" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Contoh: kartu pelajar buram, mohon unggah ulang." style={{ ...FIELD, height: 'auto', padding: 12, resize: 'vertical', lineHeight: 1.4 }} />
          </div>
          {r.status === 'Ditinjau OBL' && (
            <ul className="mut" style={{ fontSize: 12, margin: 0, paddingLeft: 18, lineHeight: 1.5 }}>
              {!note.trim() && <li>Tolak butuh catatan alasan.</li>}
              {!docsDone && <li>Terima butuh semua dokumen dicentang ({docs.filter(Boolean).length}/{DOCS.length}).</li>}
            </ul>
          )}
          <div className="grid2">
            <button type="button" className="btn ink-btn center" disabled={r.status !== 'Ditinjau OBL' || !note.trim()} onClick={() => setPending('Ditolak OBL')}>Tolak</button>
            <button type="button" className="btn ok center" disabled={r.status !== 'Ditinjau OBL' || !docsDone} onClick={() => setPending('Diterima')}>Terima</button>
          </div>
        </div>
      )}

      <ReviewSheet reg={r} decision={pending} initialNote={note} initialDocs={docs} onClose={() => setPending(null)} />
    </Screen>
  );
}
