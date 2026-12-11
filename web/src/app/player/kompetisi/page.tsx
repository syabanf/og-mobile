'use client';

import { useState } from 'react';
import { Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { detail } from '@/lib/data';
import { useActions, useStore, type Registration } from '@/lib/store';
import { PAST_EVENTS } from '../_data';
import { Faq, Photo, SectionHead } from '../_parts';

const COMPETITIONS = [
  { code: 'TRIAL-JKT-2026', title: 'OBL U15 Open Trial Jakarta 2026', meta: 'Jakarta · 01–15 Des 2026 · GOR Cempaka Putih', format: 'Trial · U15', tag: 'Trial', open: true },
  { code: 'CAMP-BDG-2026', title: 'OBL Youth Skills Camp Bandung 2026', meta: 'Bandung · 20–22 Des 2026', format: 'Camp · U12–U16', tag: 'Trial', open: true },
  { code: 'OBL-U16-JKT', title: 'Musim Perdana U16 Putra Jakarta', meta: 'Jakarta · Jan–Mar 2027 · cek skill 05 Jan', format: '5v5 FIBA · U16', tag: 'U16', open: true },
  { code: 'OBL-U12-SBY', title: 'Musim Perdana U12 Putri Surabaya', meta: 'Surabaya · Feb–Apr 2027', format: '5v5 FIBA · U12', tag: 'U12', open: false }
];

const FILTERS = ['Semua', 'Trial', 'U12', 'U16'];

/** Collection in state.items: Raka's questions to Admin OBL. */
const QUESTIONS = 'playerQuestions';

/** Pill label and colors for a registration status, or for a competition nobody registered for yet. */
const LOOK: Record<Registration['status'] | 'Buka' | 'Segera', [string, string, string]> = {
  'Menunggu izin wali': ['Menunggu wali', '#FBE3D8', '#8E2F0C'],
  'Ditinjau OBL': ['Terdaftar', '#111111', '#ffffff'],
  Diterima: ['Diterima', '#E3F1E7', '#1E6B3A'],
  'Ditolak wali': ['Ditolak wali', 'rgba(17,17,17,0.06)', '#57524D'],
  'Ditolak OBL': ['Ditolak OBL', 'rgba(17,17,17,0.06)', '#57524D'],
  Buka: ['Buka', '#FBE3D8', '#8E2F0C'],
  Segera: ['Segera', '#F4F2EF', '#57524D']
};

const STEPS = [
  ['Pilih liga', 'Cek umur dan jadwal'],
  ['Daftar', 'Rp0, data dari Paspor'],
  ['Izin wali', 'Ibu Sari setuju di aplikasi'],
  ['Ditinjau OBL', 'Maksimal 3 hari kerja'],
  ['Diterima', 'Datang cek skill bawa QR']
];

export default function PlayerKompetisi() {
  const { state } = useStore();
  const actions = useActions();
  const [filter, setFilter] = useState('Semua');
  const [ask, setAsk] = useState(false);
  const [question, setQuestion] = useState('');
  const questions = state.items[QUESTIONS] ?? [];
  const sendQuestion = () => {
    actions.addItem(QUESTIONS, { text: question.trim(), status: 'Menunggu balasan' }, 'player', 'Pertanyaan ke Admin OBL');
    setQuestion('');
    setAsk(false);
  };
  const latest = state.registrations[0];

  return (
    <Screen role="player">
      <div>
        <span className="lbl">Our Basketball League</span>
        <h1 style={{ marginTop: 2, fontSize: 34, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Pilih liga, lalu daftar.</h1>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {FILTERS.map((f) => (
          <button key={f} type="button" className={'chip' + (f === filter ? ' on' : '')} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <div className="ink" style={{ borderRadius: 20, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ fontSize: 26, fontWeight: 700 }}>Rp0</div>
        <div style={{ fontSize: 13, color: '#D9D3CC', lineHeight: 1.3 }}>Biaya daftar semua kompetisi OBL. Pemain di bawah 18 tahun butuh izin wali.</div>
      </div>

      {COMPETITIONS.filter((c) => filter === 'Semua' || c.tag === filter).map((c) => {
        const reg = state.registrations.find((r) => r.code === c.code);
        const open = state.eventOpen[c.code] ?? c.open;
        const [label, bg, fg] = LOOK[reg ? reg.status : open ? 'Buka' : 'Segera'];
        return (
          <div key={c.code} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px' }}>
            <Go href={`/obl/${c.code}`} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="lbl">{c.code}</span>
                <span className="pill" style={{ background: bg, color: fg }}>{label}</span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.15 }}>{c.title} <span aria-hidden="true" style={{ color: '#C94417' }}>↗</span></div>
              <div className="mut" style={{ fontSize: 13 }}>{c.meta}</div>
            </Go>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, minHeight: 40 }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{c.format}</span>
              {reg ? (
                <Go href={detail('registration', reg.regNo)} style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', padding: '10px 0' }}>Lihat status ↗</Go>
              ) : open ? (
                <Go href={`/daftar/${c.code}`} className="btn" style={{ height: 40, fontSize: 12, padding: '0 6px 0 16px' }}>
                  Daftar<span className="arr" style={{ width: 28, height: 28 }}><Icon name="arrow" size={13} stroke={2.5} /></span>
                </Go>
              ) : null}
            </div>
            {reg?.status === 'Ditolak OBL' && (
              <div className="mut" style={{ fontSize: 12 }}>Alasan OBL: {reg.note ?? 'belum ada catatan dari admin.'}</div>
            )}
            {reg?.status === 'Menunggu izin wali' && (
              <div className="mut" style={{ fontSize: 12 }}>Permintaan izin terkirim ke Ibu Sari. Status naik setelah wali setuju.</div>
            )}
          </div>
        );
      })}
      <SectionHead label="Cara daftar" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {latest && <Go href={detail('registration', latest.regNo)} className="mut" style={{ fontSize: 12.5 }}>Pendaftaran terakhir kamu, <b style={{ color: '#111' }}>{latest.title}</b>, ada di langkah {latest.step}. Lihat detail ↗</Go>}
        {STEPS.map(([t, d], i) => {
          const n = i + 1;
          const done = latest ? n <= latest.step : false;
          return (
            <Go key={t} href={latest ? detail('registration', latest.regNo) : '/player/kompetisi'} className="row">
              <span className="num" style={{ width: 30, height: 30, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: done ? '#C94417' : 'rgba(17,17,17,0.06)', color: done ? '#fff' : '#57524D' }}>{n}</span>
              <div className="grow"><div style={{ fontSize: 14, fontWeight: 600 }}>{t}</div><div className="mut" style={{ fontSize: 12 }}>{d}</div></div>
              {latest && n === latest.step && <span className="pill" style={{ background: '#111', color: '#fff' }}>Kamu di sini</span>}
            </Go>
          );
        })}
      </div>

      <SectionHead label="Sudah kamu ikuti" more="SERTIFIKAT ↗" href="/player/dokumen#sertifikat" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {PAST_EVENTS.map((p) => (
          <Go key={p.id} href={`/player/dokumen#sertifikat-${p.id}`} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 220, padding: 0, overflow: 'hidden' }}>
            <Photo src={p.img} alt="" height={108} position={p.pos}>
              <span className="pill" style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.18)', color: '#fff' }}>Selesai</span>
            </Photo>
            <div style={{ padding: '10px 14px 14px' }}>
              <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{p.title}</div>
              <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>{p.meta}</div>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead label="Pertanyaan umum" />
      <div className="card" style={{ padding: '4px 16px' }}>
        <Faq first q="Kenapa butuh izin wali?">Semua pemain di bawah 18 tahun wajib mendapat izin wali. Permintaan otomatis terkirim ke Ibu Sari saat kamu menekan Daftar.</Faq>
        <Faq q="Boleh ikut dua kompetisi sekaligus?">Boleh, selama jadwalnya tidak bentrok. Trial Jakarta selesai 15 Des, jadi Skills Camp Bandung 20–22 Des masih bisa diikuti.</Faq>
        <Faq q="Apa yang dibawa saat cek skill?">QR Paspor, sepatu basket, botol minum, dan baju ganti. Datang 30 menit sebelum jadwal.</Faq>
        <Faq q="Kapan hasil seleksi keluar?">OBL mengumumkan hasil paling lambat 3 hari kerja setelah cek skill, lewat notifikasi di Beranda.</Faq>
      </div>

      <div className="ink" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px' }}>
        <div className="grow"><div style={{ fontSize: 14, fontWeight: 600 }}>Masih bingung?</div><div className="mut" style={{ fontSize: 12 }}>Admin OBL membalas Senin–Sabtu, 09.00–17.00.</div></div>
        <button type="button" className="chip" style={{ flex: 'none' }} onClick={() => setAsk(true)}>Tanya admin</button>
      </div>

      {questions.length > 0 && (
        <>
          <SectionHead label={`Pertanyaanmu · ${questions.length}`} />
          <div className="card" style={{ padding: '4px 16px' }}>
            {questions.map((q, i) => (
              <div key={q.id} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{String(q.text)}</div>
                  <div className="mut" style={{ fontSize: 12 }}>Dikirim {q.createdAt}</div>
                </div>
                <Pill tone="warn">{String(q.status)}</Pill>
              </div>
            ))}
          </div>
        </>
      )}

      <Sheet open={ask} onClose={() => setAsk(false)} title="Tanya Admin OBL"
        actions={<>
          <button type="button" className="btn center" disabled={question.trim().length < 10} onClick={sendQuestion}>Kirim pertanyaan</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setAsk(false)}>Batal</button>
        </>}>
        <KV k="Jam balas" v="Sen–Sab, 09.00–17.00" />
        <KV k="WhatsApp admin" v="0811-9000-625" />
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Pertanyaan
          <textarea rows={4} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Apakah boleh ikut Skills Camp Bandung setelah trial?"
            style={{ width: '100%', borderRadius: 12, border: '1px solid rgba(17,17,17,0.15)', padding: '10px 12px', font: 'inherit', fontSize: 14, background: '#fff' }} />
          {question.length > 0 && question.trim().length < 10 && <span style={{ fontSize: 12, color: '#A3350F' }}>Tulis minimal 10 huruf supaya admin paham.</span>}
        </label>
      </Sheet>
    </Screen>
  );
}
