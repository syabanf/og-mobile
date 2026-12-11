'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { detail, rp } from '@/lib/data';
import { allRegistrations, useStore } from '@/lib/store';
import { ARREARS, Done, FEE, Initials, SQUAD, SectionHead, TRANSFER_HISTORY, UNAVAILABLE, playerHref } from '../../_parts';

export default function View() {
  const { no } = useParams<{ no: string }>();
  const { state, notify } = useStore();
  const [ask, setAsk] = useState(false);
  const [sent, setSent] = useState(false);
  const row = SQUAD.find((p) => String(p[0]) === no);

  if (!row) {
    return (
      <Screen role="klub" tab="/klub/skuad">
        <div className="row"><BackLink href="/klub/skuad" /><div className="grow"><span className="lbl">Skuad</span><h1 className="h1" style={{ fontSize: 26 }}>Data tidak ditemukan</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>Tidak ada pemain bernomor <b className="num">{no}</b> di skuad Garuda Muda BC.</span>
          <Go href="/klub/skuad" className="btn ink-btn center">Kembali ke skuad</Go>
        </div>
      </Screen>
    );
  }

  const [num, name, pos, age, passed] = row;
  const away = UNAVAILABLE.find((u) => u.name === name);
  const arrears = ARREARS.find((a) => a.name === name);
  const moves = TRANSFER_HISTORY.filter((h) => h.name === name);
  const regs = allRegistrations(state).filter((r) => r.player === name);
  const locked = state.club.rosterLocked;

  const remind = () => {
    setAsk(false);
    setSent(true);
    notify(`Pengingat iuran dikirim ke wali ${name}.`);
  };

  return (
    <Screen role="klub" tab="/klub/skuad">
      <div className="row"><BackLink href="/klub/skuad" /><div className="grow"><span className="lbl">#{num} · {pos}</span><h1 className="h1" style={{ fontSize: 26 }}>{name}</h1></div></div>

      <div className="ink row" style={{ gap: 14 }}>
        <Initials name={name} size={64} />
        <div className="grow grid3" style={{ gap: 8 }}>
          <div><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{num}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>nomor</div></div>
          <div><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{age}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>tahun</div></div>
          <div><div style={{ fontSize: 15, fontWeight: 700, paddingTop: 4 }}>{pos}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>posisi</div></div>
        </div>
      </div>

      <Go href={playerHref(name)} className="card row" style={{ padding: '12px 14px' }}>
        <Icon name="card" size={20} />
        <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Profil OBL {name.split(' ')[0]}</b><span className="mut" style={{ fontSize: 12.5 }}>Statistik, badge dan riwayat laga</span></span>
        <Icon name="chevron" size={18} />
      </Go>

      <SectionHead lbl="Status roster" href="/klub/skuad" action="SKUAD ↗" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <KV k="Cek skill OBL" v={<Pill tone={passed ? 'ok' : 'warn'}>{passed ? 'Lolos' : 'Cek ulang 13 Des'}</Pill>} />
        <KV k="Izin wali" v={<Pill tone="ok">Aktif</Pill>} />
        <KV k="Roster OBL" v={locked ? (passed ? 'Terkirim ke OBL' : 'Tidak masuk roster') : 'Dikunci 15 Des'} />
        <KV k="Ketersediaan" v={away ? away.until : 'Siap main'} />
        {away && <span className="mut" style={{ fontSize: 12.5 }}>{away.why}.</span>}
      </div>

      <SectionHead lbl="Iuran klub" href="/klub/keuangan" action="KEUANGAN ↗" />
      {sent ? (
        <Done title="Pengingat terkirim" sub={`Wali ${name} menerima pesan tagihan ${rp((arrears?.months ?? 1) * FEE)}`} actions={<Go href="/klub/keuangan" className="chip" style={{ height: 40 }}>Lihat semua tunggakan</Go>} />
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <KV k="Desember" v={<Pill tone={arrears ? 'warn' : 'ok'}>{arrears ? 'Belum bayar' : 'Lunas'}</Pill>} />
          {arrears && <KV k="Tunggakan" v={`${arrears.months} bulan · ${rp(arrears.months * FEE)}`} strong />}
          {arrears
            ? <button type="button" className="btn center" onClick={() => setAsk(true)} style={{ height: 44, fontSize: 13 }}>Ingatkan wali</button>
            : <span className="mut" style={{ fontSize: 12.5 }}>Iuran {rp(FEE)} per bulan sudah dibayar sampai Desember.</span>}
        </div>
      )}

      <SectionHead lbl="Pendaftaran OBL" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {regs.map((r, i) => (
          <Go key={r.regNo} href={detail('registration', r.regNo)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{r.title}</b><span className="mut num" style={{ fontSize: 12 }}>{r.regNo} · {r.submittedAt}</span></span>
            <Pill tone={r.status === 'Diterima' ? 'ok' : 'warn'}>{r.status}</Pill>
          </Go>
        ))}
        {regs.length === 0 && (
          <Go href="/klub/liga" className="row" style={{ padding: '12px 0' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>Belum ada pendaftaran event OBL. Daftarkan tim lewat tab Pendaftaran di Liga.</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </div>

      <SectionHead lbl="Riwayat transfer" href="/klub/transfer" action="TRANSFER ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {moves.map((h) => (
          <Go key={h.date} href="/klub/transfer" className="row" style={{ padding: '12px 0' }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{h.dir} · {h.date}</b><span className="mut" style={{ fontSize: 12 }}>{h.route}</span></span>
            <Pill tone="ok">{h.status}</Pill>
          </Go>
        ))}
        {moves.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Bermain untuk Garuda Muda BC sejak awal musim.</div>}
      </div>

      <Sheet open={ask} onClose={() => setAsk(false)} title="Kirim pengingat iuran?"
        actions={<>
          <button type="button" className="btn center" onClick={remind}>Kirim pengingat</button>
          <button type="button" className="chip" onClick={() => setAsk(false)} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Pemain" v={name} />
        <KV k="Penerima" v={`Wali ${name.split(' ')[0]}`} />
        <KV k="Tagihan" v={rp((arrears?.months ?? 1) * FEE)} strong />
        <span className="mut" style={{ fontSize: 12.5 }}>Wali menerima pesan di aplikasi OG dengan tombol bayar.</span>
      </Sheet>
    </Screen>
  );
}
