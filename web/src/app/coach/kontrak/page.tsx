'use client';

import { useState } from 'react';
import { Avatar, BackLink, FlipCard, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { COACHES, PEOPLE, detail, rp } from '@/lib/data';
import { useActions, useStore, type ContractStatus } from '@/lib/store';
import { Bar, Chevron, Done, Initials, SESSIONS, SectionHead, WEEKS, rowLine } from '../_parts';

const TONE: Record<ContractStatus, 'ok' | 'warn' | 'muted' | 'ink'> = {
  Aktif: 'ok', 'Segera berakhir': 'warn', 'Menunggu tanda tangan': 'ink', Berakhir: 'muted', Diputus: 'muted'
};

/* Demo "today" is Jum 11 Des 2026. Period numbers below are for Dimas's 01 Jul 2025 to 30 Jun 2027 contract. */
const MONTHS_TOTAL = 24;
const OWNER = 'Andi Wijaya';
const MONTHS_DONE = 17.3;
const DAYS_LEFT = 201;

const DOCS = [
  { id: 'kontrak', title: 'Kontrak kerja coach 2025–2027', meta: 'PDF · 6 halaman · ditandatangani 24 Jun 2025', points: ['Head coach U15 Garuda Muda BC', 'Minimal 12 sesi latihan per bulan', 'Fee bulanan dibayar tanggal 28', 'Pemutusan sepihak wajib pemberitahuan 30 hari'] },
  { id: 'tugas', title: 'Lampiran uraian tugas', meta: 'PDF · 2 halaman', points: ['Absensi tiap sesi di aplikasi OBL', 'Feedback pemain maksimal 48 jam setelah laga', 'Asesmen bulanan untuk seluruh skuad', 'Laporan cedera ke wali di hari yang sama'] },
  { id: 'adendum', title: 'Adendum fee Jan 2026', meta: 'PDF · 1 halaman · berlaku 01 Jan 2026', points: ['Fee naik dari Rp5.800.000 ke Rp6.500.000', 'Dasar: evaluasi kinerja Desember 2025', 'Pasal lain tetap berlaku'] },
  { id: 'lisensi', title: 'Lisensi B Perbasi', meta: 'Berlaku sampai Mar 2028', points: ['Nomor lisensi diverifikasi Admin OBL', 'Wajib diperpanjang sebelum habis agar tetap bisa melatih liga OBL'] }
];

export default function CoachKontrak() {
  const { state } = useStore();
  const actions = useActions();
  const c = state.contracts.find((x) => x.coach === 'dimas');
  const [doc, setDoc] = useState<(typeof DOCS)[number] | null>(null);
  const [owner, setOwner] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [sign, setSign] = useState(false);
  const [agree, setAgree] = useState(false);

  if (!c) {
    return (
      <Screen role="coach" tab="/coach">
        <div className="row"><BackLink href="/coach" /><div className="grow"><span className="lbl">Garuda Muda BC</span><h1 className="h1" style={{ fontSize: 26 }}>Kontrak</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b>Data tidak ditemukan</b>
          <span className="mut" style={{ fontSize: 13 }}>Belum ada kontrak untuk Coach Dimas. Hubungi pemilik klub lewat menu Akun.</span>
          <Go href="/akun" className="btn center" style={{ height: 40, fontSize: 13 }}>Buka Akun</Go>
        </div>
      </Screen>
    );
  }

  const decDone = WEEKS.filter((w) => w.label.endsWith('Des')).length + (state.rollSaved ? 1 : 0);
  const decPlanned = 2 + SESSIONS.length + (state.clinicOffered ? 1 : 0);
  const decTotal = decDone + decPlanned;
  const gap = c.sessionsPerMonth - decTotal;

  return (
    <Screen role="coach" tab="/coach">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow"><span className="lbl">Garuda Muda BC · {c.role}</span><h1 className="h1" style={{ fontSize: 26 }}>Kontrak</h1></div>
        <Pill tone={TONE[c.status]}>{c.status}</Pill>
      </div>

      <FlipCard
        height={232}
        label="Balik kartu kontrak"
        front={
          <div className="ink sheen" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="row">
              <Avatar src={PEOPLE.dimas.photo} alt="" size={48} />
              <div className="grow">
                <div style={{ fontSize: 18, fontWeight: 700 }}>{PEOPLE.dimas.name}</div>
                <div className="mut" style={{ fontSize: 12 }}>{COACHES.dimas.license} · tim {c.teams.join(', ') || 'belum ada'}</div>
              </div>
            </div>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}>
              <span>{c.start}</span>
              <span className="mut">sisa {DAYS_LEFT} hari</span>
              <span>{c.end}</span>
            </div>
            <button type="button" onClick={() => setDoc(DOCS[0])} aria-label="Buka isi kontrak" style={{ border: 0, padding: 0, background: 'none', cursor: 'pointer' }}><Bar value={(MONTHS_DONE / MONTHS_TOTAL) * 100} /></button>
            <div className="mut" style={{ fontSize: 12 }}>Bulan ke-18 dari {MONTHS_TOTAL}. {c.signedAt ? `Ditandatangani ${c.signedAt}.` : 'Belum ditandatangani.'} Perpanjangan dibahas paling lambat 31 Mar 2027.</div>
          </div>
        }
        back={
          <div className="card" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 8, padding: '16px 18px' }}>
            <span className="lbl">Pokok kontrak</span>
            <KV k="Fee bulanan" v={rp(c.fee)} strong />
            <KV k="Minimal sesi" v={`${c.sessionsPerMonth} per bulan`} />
            <KV k="Tim" v={c.teams.join(', ') || 'Belum ada'} />
            <KV k="Pemutusan" v="Pemberitahuan 30 hari" />
            <KV k="Perpanjangan" v="Dibahas sebelum 31 Mar 2027" />
            <button type="button" onClick={() => setDoc(DOCS[0])} style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', fontSize: 13, fontWeight: 700, color: '#A3350F', cursor: 'pointer' }}>Baca isi kontrak ↗</button>
          </div>
        }
      />

      {c.status === 'Menunggu tanda tangan' && (
        <button type="button" className="btn" onClick={() => setSign(true)}>Tinjau & tanda tangani<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></button>
      )}
      {c.history[0]?.text === 'Coach menandatangani kontrak.' && (
        <Done title="Kontrak ditandatangani" body={`Garuda Muda BC menerima tanda tangan ${c.signedAt}. Salinan PDF ada di Dokumen.`} />
      )}

      <div className="grid2">
        <Go href="/coach/pendapatan" className="card" style={{ padding: 14, borderRadius: 18 }}>
          <span className="lbl">Fee bulanan</span>
          <div className="num" style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{rp(c.fee)}</div>
          <div className="mut" style={{ fontSize: 12 }}>+ bagian kelas ↗</div>
        </Go>
        <Go href="/coach/jadwal" className="card" style={{ padding: 14, borderRadius: 18 }}>
          <span className="lbl">Sesi Des</span>
          <div className="num" style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{decDone} <span className="mut" style={{ fontSize: 14 }}>/ {c.sessionsPerMonth}</span></div>
          <div className="mut" style={{ fontSize: 12 }}>{decPlanned} terjadwal ↗</div>
        </Go>
      </div>

      <SectionHead title="Kewajiban sesi Desember" href="/coach/kehadiran" more="KEHADIRAN ↗" />
      <Go href="/coach/jadwal" className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${c.sessionsPerMonth}, minmax(0, 1fr))`, gap: 4 }} aria-hidden="true">
          {Array.from({ length: c.sessionsPerMonth }, (_, i) => (
            <span key={i} className="grow-x" style={{ animationDelay: `${i * 40}ms`, height: 10, borderRadius: 4, background: i < decDone ? '#1E6B3A' : i < decTotal ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
          ))}
        </div>
        <div style={{ fontSize: 13 }}>
          {decDone} selesai, {decPlanned} terjadwal. {gap > 0 ? `Kurang ${gap} sesi dari minimal kontrak. Tambah sesi lewat Training.` : 'Minimal kontrak terpenuhi.'}
        </div>
        <div className="row mut" style={{ gap: 12, fontSize: 11, fontWeight: 600 }}>
          <span>■ hijau selesai</span><span>■ oranye terjadwal</span><span>■ abu kosong</span>
        </div>
      </Go>

      <SectionHead title="Dokumen" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {DOCS.map((d, i) => (
          <button key={d.id} type="button" onClick={() => setDoc(d)} className="row" style={{ width: '100%', padding: '11px 0', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit', ...rowLine(i, DOCS.length) }}>
            <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="doc" size={18} /></span>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{d.title}</span>
              <span className="mut" style={{ fontSize: 12 }}>{d.meta}</span>
            </span>
            <Chevron />
          </button>
        ))}
      </div>

      <SectionHead title="Riwayat kontrak" />
      <div className="card" style={{ padding: '14px 16px' }}>
        {c.history.map((h, i) => (
          <div key={h.at + h.text} className="row" style={{ alignItems: 'stretch', gap: 12 }}>
            <span aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 12 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', flex: 'none', marginTop: 3, background: i === 0 ? '#C94417' : '#111111' }} />
              {i < c.history.length - 1 && <span style={{ flex: 1, width: 2, background: 'rgba(17,17,17,0.1)', margin: '4px 0' }} />}
            </span>
            <div className="grow" style={{ paddingBottom: i < c.history.length - 1 ? 14 : 0 }}>
              <div className="num mut" style={{ fontSize: 12, fontWeight: 600 }}>{h.at}</div>
              <div style={{ fontSize: 14 }}>{h.text}</div>
            </div>
          </div>
        ))}
      </div>

      <SectionHead title="Pihak klub" />
      <div className="card row" style={{ padding: '12px 16px' }}>
        <Go href={detail('person', 'andi')} className="row grow">
          <Initials name={OWNER} size={44} />
          <div className="grow">
            <div style={{ fontSize: 15, fontWeight: 600 }}>{OWNER} ↗</div>
            <div className="mut" style={{ fontSize: 12 }}>Pemilik Garuda Muda BC</div>
          </div>
        </Go>
        <button type="button" className="chip" onClick={() => setOwner(true)} style={{ height: 36, fontSize: 12 }}>{chatOpen ? 'Chat aktif' : 'Hubungi'}</button>
      </div>
      <Go href={detail('coach', 'dimas')} className="card row" style={{ padding: '12px 16px', fontSize: 13 }}>
        <span className="grow">Lihat profil publik Coach Dimas</span>
        <Chevron />
      </Go>

      {doc && (
        <Sheet
          open
          onClose={() => setDoc(null)}
          title={doc.title}
          actions={<button type="button" className="chip" onClick={() => setDoc(null)} style={{ height: 44 }}>Tutup</button>}
        >
          <span className="mut" style={{ fontSize: 12 }}>{doc.meta}</span>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, lineHeight: 1.4 }}>
            {doc.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <span className="mut" style={{ fontSize: 12 }}>Dokumen asli disimpan klub. Minta salinan cetak lewat pemilik klub.</span>
        </Sheet>
      )}

      <Sheet
        open={owner}
        onClose={() => setOwner(false)}
        title="Hubungi pemilik klub"
        actions={<>
          <button type="button" className="btn center" onClick={() => { setChatOpen(true); setOwner(false); }}>{chatOpen ? 'Lanjutkan chat' : 'Mulai chat'}</button>
          <button type="button" className="chip" onClick={() => setOwner(false)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <KV k="Nama" v={<Go href={detail('person', 'andi')}>{OWNER} ↗</Go>} />
        <KV k="Peran" v="Pemilik Garuda Muda BC" />
        <KV k="Saluran" v="Chat aplikasi OBL" />
        <KV k="Topik umum" v="Fee, jadwal, perpanjangan" />
        <span className="mut" style={{ fontSize: 12 }}>Perubahan kontrak hanya sah lewat adendum tertulis yang ditandatangani kedua pihak.</span>
      </Sheet>
      {chatOpen && !owner && (
        <Done title="Chat dengan pemilik klub dibuka" body={`${OWNER} biasanya membalas di hari kerja. Riwayat chat tersimpan di OBL.`} />
      )}

      <Sheet
        open={sign}
        onClose={() => setSign(false)}
        title="Tanda tangani kontrak?"
        actions={<>
          <button type="button" className="btn center" disabled={!agree} onClick={() => { actions.signContract('dimas'); setSign(false); }}>Tanda tangani</button>
          {!agree && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Centang persetujuan dulu.</span>}
          <button type="button" className="chip" onClick={() => setSign(false)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <KV k="Peran" v={c.role} />
        <KV k="Periode" v={`${c.start} sampai ${c.end}`} />
        <KV k="Fee bulanan" v={rp(c.fee)} strong />
        <KV k="Minimal sesi" v={`${c.sessionsPerMonth} per bulan`} />
        <label className="row" style={{ gap: 10, fontSize: 13, cursor: 'pointer' }}>
          <input type="checkbox" checked={agree} onChange={() => setAgree((a) => !a)} style={{ width: 20, height: 20, accentColor: '#C94417' }} />
          Saya sudah membaca kontrak dan lampirannya.
        </label>
      </Sheet>
    </Screen>
  );
}
