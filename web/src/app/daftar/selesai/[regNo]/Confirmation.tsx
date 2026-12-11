'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Go, Icon, KV, Pill, Screen, Sheet, Tilt } from '@/components/ui';
import { detail } from '@/lib/data';
import { findRegistration, useActions, useStore, type RegStatus } from '@/lib/store';
import { SectionHead } from '../../../player/_parts';
import { NotFound, PageHead, RegTrack, STATUS_TONE, findEvent, useShellRole } from '../../../obl/_parts';

const NEXT: Record<RegStatus, [string, string][]> = {
  'Menunggu izin wali': [
    ['Wali menyetujui', 'Permintaan izin sudah ada di akun OG wali, menu Izin.'],
    ['Admin OBL meninjau', 'Cek usia dan dokumen, paling lama 3 hari kerja.'],
    ['Konfirmasi masuk', 'Pemain dan wali mendapat notifikasi di aplikasi OG.']
  ],
  'Ditinjau OBL': [
    ['Admin OBL meninjau', 'Cek usia dan dokumen, paling lama 3 hari kerja.'],
    ['Konfirmasi masuk', 'Pemain dan wali mendapat notifikasi di aplikasi OG.'],
    ['Datang ke event', 'Bawa QR Paspor OG, kartu pelajar dan sepatu basket.']
  ],
  Diterima: [
    ['Datang ke event', 'Bawa QR Paspor OG, kartu pelajar dan sepatu basket.'],
    ['Cek skill', 'Hasil cek skill masuk ke Paspor OG pemain.']
  ],
  'Ditolak wali': [['Bicarakan dengan wali', 'Wali bisa mengubah keputusan lewat menu Izin, atau daftar lagi musim depan.']],
  'Ditolak OBL': [['Baca alasan admin', 'Perbaiki data sesuai catatan admin, lalu hubungi OBL lewat Akun.']]
};

export default function Confirmation() {
  const { regNo } = useParams<{ regNo: string }>();
  const { state, ready, notify } = useStore();
  const role = useShellRole();
  const [asking, setAsking] = useState(false);
  const actions = useActions();
  const reg = findRegistration(state, decodeURIComponent(regNo));

  // New sign-up numbers live in localStorage; wait for the store to load before saying "not found".
  if (!reg && !ready) return <Screen role={role}><div style={{ height: 200 }} aria-busy="true" /></Screen>;
  if (!reg) {
    return <Screen role={role}><NotFound back="/daftar" backLabel="Kembali ke pendaftaran" what="Nomor pendaftaran" /></Screen>;
  }

  const event = findEvent(reg.code);
  const waiting = reg.status === 'Menunggu izin wali';
  const regHref = detail('registration', reg.regNo);
  const nextHref: Record<string, string> = {
    'Wali menyetujui': '/wali/izin',
    'Konfirmasi masuk': '/player',
    'Datang ke event': `/obl/${reg.code}`,
    'Cek skill': '/player/paspor',
    'Bicarakan dengan wali': '/wali/izin'
  };
  const reminder = state.items.reminders?.find((r) => r.regNo === reg.regNo);
  const guardian = reg.form?.guardian ?? 'wali';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reg.regNo);
      notify(`Nomor ${reg.regNo} disalin.`);
    } catch {
      notify(`Salin manual: ${reg.regNo}`);
    }
  };

  const share = async () => {
    const text = `${reg.player} terdaftar di ${reg.title}. Nomor pendaftaran ${reg.regNo}.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Pendaftaran OBL', text });
      } catch {
        /* the person closed the share sheet */
      }
    } else {
      await copy();
    }
  };

  return (
    <Screen role={role}>
      <PageHead label="Pendaftaran OBL" title="Pendaftaran terkirim" sub={`${reg.player} · ${reg.title}`} />

      <Tilt className="ink sheen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, padding: '24px 18px' }}>
        <span style={{ width: 72, height: 72, borderRadius: '50%', background: '#1E6B3A', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={36} stroke={2.6} />
        </span>
        <span className="lbl">Nomor pendaftaran</span>
        <div className="num" style={{ fontSize: 34, fontWeight: 600, letterSpacing: '0.04em' }}>{reg.regNo}</div>
        <Pill tone={STATUS_TONE[reg.status] === 'ink' ? 'warn' : STATUS_TONE[reg.status]}>{reg.status}</Pill>
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>Simpan nomor ini. Admin OBL memakainya saat kamu bertanya soal pendaftaran.</p>
        <div className="grid2" style={{ width: '100%', marginTop: 4 }}>
          <button type="button" className="chip" style={{ height: 44 }} onClick={copy}>Salin nomor</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={share}>Bagikan</button>
        </div>
      </Tilt>

      <SectionHead label="Event" />
      <Go href={`/obl/${reg.code}`} className="card row">
        <div className="grow">
          <span className="lbl">{reg.code}</span>
          <div style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.2, marginTop: 2 }}>{reg.title}</div>
          <div className="mut" style={{ fontSize: 12.5, marginTop: 2 }}>{event ? `${event.dates} · ${event.venue}` : reg.meta} · dikirim {reg.submittedAt}</div>
        </div>
        <Icon name="chevron" size={18} />
      </Go>

      <SectionHead label="Status pendaftaran" href={regHref} more="RINCIAN ↗" />
      <Go href={regHref} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }} label={`Rincian pendaftaran ${reg.regNo}`}>
        <RegTrack step={reg.step} status={reg.status} />
        {reg.note && <p className="mut" style={{ fontSize: 13, borderTop: '1px solid rgba(17,17,17,0.08)', paddingTop: 10 }}>Catatan admin OBL: {reg.note}</p>}
      </Go>

      <SectionHead label="Selanjutnya" />
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {NEXT[reg.status].map(([t, d], i) => (
          <li key={t}>
            <Go href={nextHref[t] ?? regHref} className="card row" style={{ alignItems: 'flex-start', padding: '12px 14px' }}>
              <span className="num" style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flex: 'none' }}>{i + 1}</span>
              <div className="grow"><b style={{ fontSize: 14 }}>{t}</b><p className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>{d}</p></div>
              <Icon name="chevron" size={16} />
            </Go>
          </li>
        ))}
      </ol>

      {reg.form && (
        <>
          <SectionHead label="Data yang dikirim" href={regHref} more="RINCIAN ↗" />
          <Go href={regHref} className="card" style={{ display: 'block', padding: 14 }} label="Rincian data pendaftaran">
          <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {([['Pemain', `${reg.form.child} · ${reg.form.birth}`], ['Sekolah', reg.form.school], ['Posisi & jersey', `${reg.form.position} · ${reg.form.size}`], ['Wali', `${reg.form.guardian}${reg.form.relation ? ` (${reg.form.relation})` : ''} · ${reg.form.guardianPhone}`], ['Tahu OBL dari', reg.form.source]] as [string, string][]).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <dt className="mut" style={{ fontSize: 13, flex: 'none' }}>{k}</dt>
                <dd style={{ margin: 0, fontSize: 13, fontWeight: 600, textAlign: 'right', overflowWrap: 'anywhere' }}>{v}</dd>
              </div>
            ))}
          </dl>
          </Go>
        </>
      )}

      <Link href="/player" className="btn">Lihat status di Beranda<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></Link>
      {reminder ? (
        <div className="card row" role="status">
          <span style={{ color: '#1E6B3A', flex: 'none' }}><Icon name="check" size={20} stroke={2.6} /></span>
          <p style={{ fontSize: 13.5, lineHeight: 1.4 }}>Pengingat terkirim ke akun OG {guardian} pada {reminder.createdAt}. Status naik ke Ditinjau OBL setelah wali setuju.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button type="button" className="btn ink-btn center" onClick={() => setAsking(true)} disabled={!waiting} aria-describedby="remind-why">Minta wali cek izin</button>
          {!waiting && <p id="remind-why" className="mut" style={{ fontSize: 12, textAlign: 'center' }}>{guardian} sudah memberi keputusan izin, pengingat tidak perlu.</p>}
        </div>
      )}

      <Sheet
        open={asking}
        onClose={() => setAsking(false)}
        title="Kirim pengingat ke wali?"
        actions={<>
          <button type="button" className="btn" onClick={() => {
            setAsking(false);
            actions.addItem('reminders', { title: `Izin wali untuk ${reg.title}`, meta: `${reg.regNo} · ke ${guardian}`, regNo: reg.regNo, to: guardian }, 'player', `Pengingat izin ke ${guardian}`);
          }}>Kirim pengingat<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></button>
          <button type="button" className="btn ink-btn center" onClick={() => setAsking(false)}>Batal</button>
        </>}
      >
        <KV k="Penerima" v={`${guardian}${reg.form?.relation ? ` (${reg.form.relation})` : ''}`} />
        {reg.form?.guardianPhone && <KV k="HP wali" v={reg.form.guardianPhone} />}
        <KV k="Pendaftaran" v={reg.regNo} />
        <div className="divider" />
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>
          Notifikasi di akun OG wali: &ldquo;{reg.player} menunggu izin kamu untuk {reg.title}. Buka menu Izin untuk setuju atau menolak.&rdquo;
        </p>
      </Sheet>
    </Screen>
  );
}
