'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BackLink, FlipCard, Go, Icon, KV, Pill, QR, Screen } from '@/components/ui';
import { fmt } from '@/lib/data';
import { catalog, useStore } from '@/lib/store';
import { BOOTH, VOUCHER_VALID } from '../../../_data';
import { SectionHead } from '../../../_parts';

const STEPS = ['Tunjukkan QR ke petugas booth', 'Petugas memindai kode', 'Barang diserahkan, status jadi Diserahkan'];

export default function View() {
  const { code: raw } = useParams<{ code: string }>();
  const code = decodeURIComponent(raw);
  const { state, ready, notify } = useStore();
  const [copied, setCopied] = useState(false);
  const [qrSide, setQrSide] = useState(false);
  const v = state.redemptions.find((r) => r.code === code);

  if (!ready) return <Screen role="player" tab="/player/wallet"><span className="lbl">Memuat voucher</span></Screen>;
  if (!v) {
    return (
      <Screen role="player" tab="/player/wallet">
        <div className="row">
          <BackLink href="/player/wallet/voucher" label="Kembali ke voucher saya" />
          <div><span className="lbl">Voucher {code}</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Data tidak ditemukan</h1></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ fontSize: 14 }}>Kode ini tidak ada di penukaran Raka. Cek lagi di Voucher saya.</p>
          <Go href="/player/wallet/voucher" className="chip" style={{ alignSelf: 'flex-start' }}>Voucher saya ↗</Go>
        </div>
      </Screen>
    );
  }

  const fresh = v.status === 'Siap diambil' && state.redemptions[0]?.code === v.code;
  const item = catalog(state).find((c) => c.id === v.itemId);
  const copy = async () => {
    try { await navigator.clipboard.writeText(v.code); } catch { /* clipboard blocked: the code stays visible on screen */ }
    setCopied(true);
    notify(`Kode ${v.code} disalin.`);
  };

  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet/voucher" label="Kembali ke voucher saya" />
        <div className="grow"><span className="lbl">Voucher · {item?.tenant ?? 'Mitra OBL'}</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>{v.code}</h1></div>
      </div>

      {fresh && (
        <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center', background: '#E3F1E7' }}>
          <span style={{ width: 44, height: 44, borderRadius: '50%', background: '#1E6B3A', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={24} stroke={3} /></span>
          <div><b style={{ fontSize: 16, color: '#1E6B3A' }}>Penukaran berhasil</b><div style={{ fontSize: 12.5 }}>{fmt(v.cost)} XP terpakai. Saldo sekarang {fmt(state.xp)} XP.</div></div>
        </div>
      )}

      <FlipCard height={340} flipped={qrSide} onFlip={setQrSide} label="Balik voucher"
        front={
          <div className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16 }}>
            <div style={{ opacity: v.status === 'Diserahkan' ? 0.35 : 1 }}><QR value={v.code} size={190} /></div>
            <div className="num" style={{ fontSize: 24, fontWeight: 600, letterSpacing: '0.12em' }}>{v.code}</div>
            <span style={{ fontSize: 11.5, color: '#A8A19A' }}>Ketuk kartu untuk detail barang</span>
            <button type="button" className="chip" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} onClick={copy}>{copied ? 'Kode disalin' : 'Salin kode'}</button>
          </div>
        }
        back={
          <div className="accent sheen" style={{ borderRadius: 24, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em' }}>VOUCHER XP · {item?.tenant?.toUpperCase() ?? 'MITRA OBL'}</span>
            <div style={{ height: 110, borderRadius: 18, background: 'rgba(255,255,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, letterSpacing: '0.12em' }}>{item?.tag ?? 'XP'}</div>
            <b style={{ fontSize: 20, lineHeight: 1.15 }}>{v.name}</b>
            <span style={{ fontSize: 13 }}>−{fmt(v.cost)} XP · berlaku sampai {VOUCHER_VALID}</span>
            <span style={{ marginTop: 'auto', fontSize: 12, fontWeight: 600 }}>Ketuk untuk kembali ke QR</span>
          </div>
        } />

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <KV k="Barang" v={item ? <Go href={'/player/wallet/tukar/' + item.id}>{v.name} ↗</Go> : v.name} />
        <KV k="XP" v={`−${fmt(v.cost)} XP`} />
        <KV k="Status" v={<Pill tone={v.status === 'Siap diambil' ? 'warn' : 'ok'}>{v.status === 'Diserahkan' ? 'Diserahkan di booth' : v.status}</Pill>} />
        <KV k="Berlaku sampai" v={VOUCHER_VALID} />
      </div>

      <SectionHead label="Cara ambil" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {STEPS.map((s, i) => {
          const done = v.status === 'Diserahkan';
          return (
            <div key={s} className="row">
              <span className="num" style={{ width: 28, height: 28, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, background: done ? '#1E6B3A' : 'rgba(17,17,17,0.06)', color: done ? '#fff' : '#111' }}>{i + 1}</span>
              <span style={{ fontSize: 14 }}>{s}</span>
            </div>
          );
        })}
      </div>

      <SectionHead label="Lokasi" />
      <Go href="/player/jadwal#laga-5" className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ width: 36, height: 36, borderRadius: 12, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="box" size={18} /></span>
        <span className="grow" style={{ fontSize: 13.5, lineHeight: 1.4 }}>{v.name.includes('kirim ke rumah') ? 'Dikirim ke alamat Ibu Sari dalam 3 sampai 5 hari kerja.' : BOOTH}</span>
        <span aria-hidden="true">↗</span>
      </Go>

      <div className="grid2">
        <Go href="/player/wallet" className="chip" style={{ height: 46, justifyContent: 'center' }}>Kembali ke Wallet</Go>
        <Go href="/player/wallet/voucher" className="btn center" style={{ height: 46 }}>Voucher saya</Go>
      </div>
    </Screen>
  );
}
