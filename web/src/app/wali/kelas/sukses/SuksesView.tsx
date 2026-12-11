'use client';

import { useSearchParams } from 'next/navigation';
import { CountUp, Go, Icon, KV, Screen } from '@/components/ui';
import { CLASSES, detail, fmt, rp } from '@/lib/data';
import { useStore } from '@/lib/store';
import { PAY_METHODS, Photo, SectionHead, SNAP, SNAP_ITEM } from '../../_parts';

export default function SuksesView() {
  const { state } = useStore();
  const params = useSearchParams();
  const method = PAY_METHODS.find((m) => m.id === params.get('m'));
  const voucher = Number(params.get('v') ?? 0) || 0;
  const bill = state.bills[0];

  if (!bill) {
    return (
      <Screen role="wali" tab="/wali/kelas">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, textTransform: 'uppercase' }}>Belum ada pembayaran</h1>
          <p className="mut" style={{ fontSize: 14 }}>Pilih paket kelas untuk Raka dulu, lalu bayar dari halaman Kelas.</p>
          <Go href="/wali/kelas" className="btn ink-btn center">Ke halaman Kelas</Go>
        </div>
      </Screen>
    );
  }

  const xp = Math.round(bill.amount * 0.03);
  const ref = `INV-${String(state.bills.length).padStart(4, '0')}-${bill.amount.toString(36).toUpperCase()}`;

  return (
    <Screen role="wali" tab="/wali/kelas">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, textAlign: 'center', paddingTop: 12 }}>
        <span style={{ width: 72, height: 72, borderRadius: '50%', background: '#E3F1E7', color: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={36} stroke={2.5} />
        </span>
        <span className="lbl">Pembayaran berhasil</span>
        <h1 style={{ fontSize: 28, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Lunas</h1>
        <p className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>Kursi <Go href={detail('player', 'raka')} style={{ fontWeight: 600 }}>Raka</Go> sudah dikunci. Kuitansi dikirim ke email <Go href="/akun" style={{ fontWeight: 600 }}>Ibu Sari</Go>.</p>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="lbl">Kuitansi</span>
        <KV k="No. tagihan" v={ref} />
        <KV k="Kelas" v={<Go href={detail('class', 'shoot')}>{bill.title} ↗</Go>} />
        <KV k="Paket" v={bill.meta} />
        <KV k="Metode" v={method?.name ?? 'Wallet OBL'} />
        <KV k="Harga" v={rp(bill.amount)} />
        {voucher > 0 && <KV k="Voucher XP" v={`−${rp(voucher)}`} />}
        <div className="divider" style={{ paddingTop: 8 }}><KV k="Total dibayar" v={rp(bill.amount - voucher)} strong /></div>
        <KV k="Status" v={<Go href={detail('bill', 0)}>{bill.status} ↗</Go>} />
      </div>

      <Go href="/wali/perkembangan" className="ink row sheen" style={{ padding: '14px 18px', gap: 14 }}>
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="star" size={22} /></span>
        <span className="grow">
          <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>+<CountUp value={xp} /> XP untuk Raka</span>
          <span className="mut" style={{ display: 'block', fontSize: 13 }}>Saldo XP Raka sekarang {fmt(state.xp)}</span>
        </span>
      </Go>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
        <span className="lbl">Langkah berikut</span>
        <span>1. Raka datang 15 menit sebelum 08.00 di GOR Cempaka Putih.</span>
        <span>2. <Go href={detail('coach', 'dimas')} style={{ fontWeight: 600 }}>Coach Dimas</Go> mengisi absensi; Ibu melihatnya di Agenda.</span>
        <span>3. Setelah sesi pertama, Ibu bisa menulis ulasan kelas.</span>
      </div>

      <SectionHead label="Kelas lain untuk Raka & Nadia" href="/wali/kelas" />
      <div className="hscroll" style={{ gap: 12, ...SNAP }}>
        {CLASSES.filter((c) => c.id !== 'shoot').map((c) => (
          <Go key={c.id} href={detail('class', c.id)} className="card" style={{ flex: 'none', width: 200, padding: 0, overflow: 'hidden', ...SNAP_ITEM }}>
            <Photo src={c.img} alt="" height={80} />
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 12px 12px' }}>
              <b style={{ fontSize: 14 }}>{c.title}</b>
              <span className="mut" style={{ fontSize: 12 }}>{c.level} · {c.schedule}</span>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{c.taken >= c.seats ? 'Penuh · waitlist' : `${c.seats - c.taken} kursi lagi`}</span>
            </span>
          </Go>
        ))}
      </div>

      <Go href="/wali/tagihan" className="btn center">Lihat tagihan</Go>
      <div className="grid2">
        <Go href={detail('bill', 0)} className="chip" style={{ height: 44 }}>Detail kuitansi</Go>
        <Go href="/wali/agenda" className="chip" style={{ height: 44 }}>Lihat agenda</Go>
      </div>
    </Screen>
  );
}
