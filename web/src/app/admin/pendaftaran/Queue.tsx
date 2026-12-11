'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { CountUp, Go, Icon, KV, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { allRegistrations, useStore, type Registration } from '@/lib/store';
import { AdminHeader, FIELD, ReviewSheet, SectionHead, STATUS_FILTERS, StatusPill, SWIPE_ITEM, regHref, type ReviewDecision } from '../_parts';

const CSV_HEAD = ['No. daftar', 'Pemain', 'Kode event', 'Event', 'Status', 'Dikirim', 'Tgl lahir', 'Sekolah', 'Posisi', 'Ukuran jersey', 'Wali', 'HP wali', 'Sumber', 'Catatan admin'];

const cell = (v: string | undefined) => `"${(v ?? '').replace(/"/g, '""')}"`;
const csvName = () => `pendaftaran-obl-${new Date().toISOString().slice(0, 10)}.csv`;

function downloadCsv(rows: Registration[]) {
  const lines = rows.map((r) => [r.regNo, r.player, r.code, r.title, r.status, r.submittedAt, r.form?.birth, r.form?.school, r.form?.position, r.form?.size, r.form?.guardian, r.form?.guardianPhone, r.form?.source, r.note].map(cell).join(','));
  // BOM so Excel opens the file as UTF-8.
  const blob = new Blob(['﻿' + [CSV_HEAD.map(cell).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = csvName();
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const RULES: [string, string][] = [
  ['Izin wali dulu', 'Pendaftaran pemain di bawah 18 tahun baru bisa diputuskan setelah wali menyetujui di app wali.'],
  ['Cek usia', 'Cocokkan tanggal lahir di formulir dengan akta lahir atau kartu pelajar. Batas tahun lahir ada di halaman event.'],
  ['Tulis alasan saat menolak', 'Wali menerima catatanmu apa adanya. Sebut dokumen yang kurang supaya mereka bisa daftar ulang.']
];

export default function Queue() {
  const { state } = useStore();
  const params = useSearchParams();
  const [status, setStatus] = useState(() => Math.max(0, STATUS_FILTERS.findIndex((f) => f.key === params.get('status'))));
  const [event, setEvent] = useState<string | null>(() => params.get('event'));
  const [source, setSource] = useState<string | null>(() => params.get('sumber'));
  const [query, setQuery] = useState('');
  const [csvOpen, setCsvOpen] = useState(false);
  const [lastCsv, setLastCsv] = useState<number | null>(null);
  const [ask, setAsk] = useState<{ reg: Registration; decision: ReviewDecision } | null>(null);
  const [done, setDone] = useState<{ reg: Registration; decision: ReviewDecision } | null>(null);

  const regs = allRegistrations(state);
  const q = query.trim().toLowerCase();
  const rows = regs.filter((r) =>
    STATUS_FILTERS[status].test(r.status) &&
    (!event || r.code === event) &&
    (!source || (r.form?.source ?? 'Tanpa sumber') === source) &&
    (!q || r.player.toLowerCase().includes(q)));
  const reviewCount = regs.filter((r) => r.status === 'Ditinjau OBL').length;
  const filterText = [STATUS_FILTERS[status].label, event ?? 'semua event', source && `sumber ${source}`, q && `nama "${query.trim()}"`].filter(Boolean).join(' · ');

  return (
    <Screen role="admin">
      <AdminHeader />
      <div><span className="lbl">Antrian review</span><h1 className="h1" style={{ marginTop: 2 }}>Pendaftaran</h1></div>

      <Tilt style={{ borderRadius: 22 }}>
      <div className="ink row" style={{ alignItems: 'center' }}>
        <button type="button" className="grow" onClick={() => setStatus(1)} style={{ border: 0, background: 'transparent', color: 'inherit', textAlign: 'left', padding: 0, cursor: 'pointer', fontFamily: 'inherit' }} aria-label={`Tampilkan ${reviewCount} pendaftaran yang perlu review`}>
          <span className="num" style={{ fontSize: 34, fontWeight: 600, display: 'block', lineHeight: 1 }}><CountUp value={reviewCount} /></span>
          <span style={{ fontSize: 13, color: '#D9D3CC' }}>siap diputuskan dari {regs.length} pendaftaran</span>
        </button>
        <button type="button" className="btn center" onClick={() => setCsvOpen(true)} disabled={!rows.length} style={{ height: 42, padding: '0 16px', fontSize: 12 }}>
          <Icon name="download" size={16} /> Unduh CSV
        </button>
      </div>
      </Tilt>
      {!rows.length && <span className="mut" style={{ fontSize: 12, marginTop: -8 }}>Unduh CSV butuh minimal satu baris. Longgarkan filter dulu.</span>}
      {lastCsv !== null && (
        <div className="card row" role="status" style={{ border: '2px solid #1E6B3A' }}>
          <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#1E6B3A', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={16} stroke={3} /></span>
          <span className="grow" style={{ fontSize: 13 }}><b style={{ display: 'block', fontSize: 14 }}>CSV terunduh</b>{lastCsv} baris tersimpan di folder unduhan.</span>
        </div>
      )}

      <div>
        <label htmlFor="cari-daftar" className="lbl" style={{ display: 'block', marginBottom: 6 }}>Cari nama pemain</label>
        <input id="cari-daftar" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: Kevin" autoComplete="off" style={FIELD} />
      </div>

      <div className="hscroll" role="group" aria-label="Filter status">
        {STATUS_FILTERS.map((f, i) => (
          <button key={f.key} type="button" className={'chip' + (status === i ? ' on' : '')} aria-pressed={status === i} onClick={() => setStatus(i)}>{f.label}</button>
        ))}
      </div>
      <div className="hscroll" role="group" aria-label="Filter event">
        <button type="button" className={'chip' + (!event ? ' on' : '')} aria-pressed={!event} onClick={() => setEvent(null)}>Semua event</button>
        {EVENTS.map((e) => (
          <button key={e.code} type="button" className={'chip' + (event === e.code ? ' on' : '')} aria-pressed={event === e.code} onClick={() => setEvent(e.code)}>{e.code}</button>
        ))}
      </div>
      {source && (
        <button type="button" className="chip on" onClick={() => setSource(null)} style={{ alignSelf: 'flex-start' }} aria-label={`Hapus filter sumber ${source}`}>Sumber: {source} ×</button>
      )}

      <SectionHead lbl={`${rows.length} hasil`} />
      {done && (
        <Go href={regHref(done.reg.regNo)} className="card row" style={{ padding: 14, border: `2px solid ${done.decision === 'Diterima' ? '#1E6B3A' : '#8E2F0C'}` }}>
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: done.decision === 'Diterima' ? '#1E6B3A' : '#8E2F0C', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={16} stroke={3} /></span>
          <span className="grow" style={{ fontSize: 13 }}><b style={{ display: 'block', fontSize: 14 }}>{done.reg.player} {done.decision === 'Diterima' ? 'diterima' : 'ditolak'}</b><span className="mut num">{done.reg.regNo} · buka detail</span></span>
          <Icon name="chevron" size={16} />
        </Go>
      )}
      {rows.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rows.map((r) => {
            const decided = r.status === 'Diterima' || r.status.startsWith('Ditolak');
            return (
              <SwipeRow
                key={r.regNo}
                style={SWIPE_ITEM}
                left={decided ? undefined : { label: r.status === 'Ditinjau OBL' ? 'Terima' : 'Terkunci', icon: r.status === 'Ditinjau OBL' ? 'check' : 'lock', tone: r.status === 'Ditinjau OBL' ? 'ok' : 'ink', onAction: () => setAsk({ reg: r, decision: 'Diterima' }) }}
                right={decided ? undefined : { label: r.status === 'Ditinjau OBL' ? 'Tolak' : 'Terkunci', icon: r.status === 'Ditinjau OBL' ? 'back' : 'lock', tone: r.status === 'Ditinjau OBL' ? 'danger' : 'ink', onAction: () => setAsk({ reg: r, decision: 'Ditolak OBL' }) }}
              >
                <Go href={regHref(r.regNo)} className="row" style={{ padding: '12px 14px' }}>
                  <span className="grow">
                    <b style={{ display: 'block', fontSize: 15 }}>{r.player}</b>
                    <span className="mut" style={{ fontSize: 12, display: 'block' }}>{r.title}</span>
                    <span className="mut num" style={{ fontSize: 11.5 }}>{r.regNo} · {r.submittedAt}{r.status === 'Menunggu izin wali' ? ' · terkunci sampai wali setuju' : ''}</span>
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <StatusPill status={r.status} />
                    <Icon name="chevron" size={16} />
                  </span>
                </Go>
              </SwipeRow>
            );
          })}
          <SwipeHint text="Geser kiri untuk Tolak, kanan untuk Terima" />
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mut" style={{ fontSize: 14 }}>Tidak ada pendaftaran untuk {filterText}.</span>
          <button type="button" className="btn ink-btn center" onClick={() => { setStatus(0); setEvent(null); setSource(null); setQuery(''); }}>Tampilkan semua pendaftaran</button>
        </div>
      )}
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>CSV berisi baris yang sedang tampil sesuai filter, termasuk data wali. Simpan file di drive tim OBL, jangan dikirim lewat grup chat.</div>

      <SectionHead lbl="Aturan review" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {RULES.map(([t, d], i) => (
          <div key={t} style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <b style={{ display: 'block', fontSize: 14 }}>{t}</b>
            <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>{d}</span>
          </div>
        ))}
      </div>

      <ReviewSheet reg={ask?.reg ?? null} decision={ask?.decision ?? null} onDone={(reg, decision) => setDone({ reg, decision })} onClose={() => setAsk(null)} />
      <Sheet
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        title="Unduh CSV pendaftaran"
        actions={<>
          <button type="button" className="btn center" onClick={() => { downloadCsv(rows); setLastCsv(rows.length); setCsvOpen(false); }}>Unduh {rows.length} baris</button>
          <button type="button" className="btn ink-btn center" onClick={() => setCsvOpen(false)}>Batal</button>
        </>}
      >
        <KV k="Jumlah baris" v={rows.length} strong />
        <KV k="Filter" v={filterText} />
        <KV k="Nama file" v={csvName()} />
        <div>
          <span className="lbl">{CSV_HEAD.length} kolom</span>
          <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 4 }}>{CSV_HEAD.join(', ')}</p>
        </div>
        <span style={{ fontSize: 12.5, color: '#8E2F0C', lineHeight: 1.4 }}>File berisi nama dan nomor HP wali. Simpan di drive tim OBL saja.</span>
      </Sheet>
    </Screen>
  );
}
