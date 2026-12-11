'use client';

import { CountUp, Go, Icon, Pill, Screen } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Photo, SectionHead } from '../player/_parts';
import { PageHead, Quota, STATUS_TONE, feeLabel, useShellRole } from '../obl/_parts';

const HOW: [string, string, string, string][] = [
  ['Akun OG', 'Masuk dengan akun OG pemain. Nama, HP dan email terisi otomatis.', 'user', '/akun'],
  ['Data anak', 'Tanggal lahir, sekolah, posisi dan ukuran jersey untuk cek usia.', 'card', '/player/paspor'],
  ['Izin wali', 'OBL mengirim permintaan izin ke akun OG wali. Wali setuju dari HP-nya.', 'shield', '/wali/izin'],
  ['Review OBL', 'Admin OBL memeriksa dokumen paling lama 3 hari kerja.', 'check', '/obl#aturan']
];

export default function DaftarPilihEvent() {
  const { state } = useStore();
  const role = useShellRole();
  const open = EVENTS.filter((e) => state.eventOpen[e.code]);
  const closed = EVENTS.filter((e) => !state.eventOpen[e.code]);

  return (
    <Screen role={role}>
      <PageHead label="Pendaftaran OBL" title="Pilih event" sub="Semua event gratis. Pemain di bawah 18 tahun butuh izin wali." />

      <div className="grid2">
        <a href="#buka" className="ink" style={{ padding: '12px 14px', display: 'block' }}>
          <div className="num" style={{ fontSize: 24, fontWeight: 600 }}><CountUp value={open.length} /></div>
          <div className="mut" style={{ fontSize: 12 }}>event buka pendaftaran ↓</div>
        </a>
        <a href="#punya" className="card" style={{ padding: '12px 14px', display: 'block' }}>
          <div className="num" style={{ fontSize: 24, fontWeight: 600 }}><CountUp value={state.registrations.length} /></div>
          <div className="mut" style={{ fontSize: 12 }}>pendaftaran Raka ↓</div>
        </a>
      </div>

      <SectionHead label={<span id="buka" style={{ scrollMarginTop: 24 }}>Event yang buka</span>} />
      {open.length === 0 && (
        <Go href="/obl" className="card row" style={{ fontSize: 13.5 }}>
          <span className="grow mut">Belum ada event yang membuka pendaftaran. Cek pengumuman dan jadwal di halaman OBL.</span>
          <Icon name="chevron" size={18} />
        </Go>
      )}
      {open.map((e) => {
        const reg = state.registrations.find((r) => r.code === e.code);
        return (
          <Go key={e.code} href={reg ? `/daftar/selesai/${reg.regNo}` : `/daftar/${e.code}`} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <Photo src={e.img} alt="" height={84}>
              <span className="lbl" style={{ color: '#F7D2C1' }}>{e.code}</span>
            </Photo>
            <div style={{ padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                <b style={{ fontSize: 16.5, lineHeight: 1.15 }}>{e.title}</b>
                {reg ? <Pill tone={STATUS_TONE[reg.status]}>Sudah terdaftar</Pill> : <Pill tone="warn">{feeLabel(e.fee)}</Pill>}
              </div>
              <div className="mut" style={{ fontSize: 13 }}>{e.dates} · {e.venue} · {e.ages}</div>
              <Quota filled={e.filled} quota={e.quota} />
              <div className="row" style={{ justifyContent: 'space-between', fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                <span>{reg ? `Lihat status ${reg.regNo}` : 'Mulai daftar'}</span>
                <Icon name="chevron" size={18} />
              </div>
            </div>
          </Go>
        );
      })}

      <SectionHead label={<span id="punya" style={{ scrollMarginTop: 24 }}>Pendaftaran Raka</span>} />
      {state.registrations.length === 0 ? (
        <a href="#buka" className="card row" style={{ fontSize: 13.5 }}>
          <span className="grow mut">Raka belum mendaftar event apa pun. Pilih event yang buka di atas.</span>
          <Icon name="chevron" size={18} />
        </a>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {state.registrations.map((r) => (
            <Go key={r.regNo} href={`/daftar/selesai/${r.regNo}`} className="card row" style={{ padding: '12px 14px' }}>
              <div className="grow">
                <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{r.title}</div>
                <div className="mut num" style={{ fontSize: 12 }}>{r.regNo} · dikirim {r.submittedAt}</div>
              </div>
              <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill>
            </Go>
          ))}
        </div>
      )}

      <SectionHead label="Cara daftar, 4 langkah" />
      <ol className="grid2" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {HOW.map(([t, d, icon, href], i) => (
          <li key={t} style={{ display: 'flex' }}>
            <Go href={href} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
              <span style={{ width: 32, height: 32, borderRadius: 10, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <Icon name={icon} size={16} />
              </span>
              <b style={{ fontSize: 14 }}>{i + 1}. {t}</b>
              <p className="mut" style={{ fontSize: 12, lineHeight: 1.35 }}>{d}</p>
            </Go>
          </li>
        ))}
      </ol>

      {closed.length > 0 && (
        <>
          <SectionHead label="Belum buka" />
          {closed.map((e) => (
            <Go key={e.code} href={`/obl/${e.code}`} className="card row" style={{ padding: '12px 16px' }}>
              <div className="grow">
                <b style={{ fontSize: 14.5 }}>{e.title}</b>
                <div className="mut" style={{ fontSize: 12.5 }}>{e.dates} · pendaftaran ditutup</div>
              </div>
              <Icon name="chevron" size={18} />
            </Go>
          ))}
        </>
      )}
    </Screen>
  );
}
