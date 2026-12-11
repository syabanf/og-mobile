'use client';

import { useState } from 'react';
import { Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { detail, fmt } from '@/lib/data';
import { useActions, useStore, type Redemption } from '@/lib/store';
import { Done, Faq, SectionHead, Steps, productHref } from '../_parts';

const QUEUE = [
  { name: 'Jersey latihan · L', meta: 'Bima S. · kirim ke Jakarta Timur', status: 'Kirim', tone: 'warn', href: productHref('j') },
  { name: 'Diskon 20% online', meta: 'Dewi L. · kode dikirim otomatis', status: 'Selesai', tone: 'ok', href: '/tenant/laporan#produk' },
  { name: 'Kaos kaki grip · 2 pasang', meta: 'Fajar N. · ambil di booth Bandung', status: 'Booth', tone: 'muted', href: productHref('s') }
] as const;

/** Items already handed over at the booth earlier today. */
const HANDED_TODAY = [
  { time: '10.05', name: 'Kaos kaki grip OBL', who: 'Yoga S. · U16', cost: 8_000, href: productHref('s') },
  { time: '09.20', name: 'Jersey latihan · M', who: 'Haikal F. · U16', cost: 45_000, href: productHref('j') },
  { time: '08.45', name: 'Kaos kaki grip OBL', who: 'Nadia P. · U12', cost: 8_000, href: productHref('s') }
];

const GUIDE: [string, string][] = [
  ['Cek kode di atas', 'Scan QR atau ketik kode dari Wallet pemain. Kode berlaku 30 hari sejak dibuat.'],
  ['Cocokkan identitas', 'Minta pemain membuka Paspor OBL. Nama dan foto harus sama dengan data di kartu kode valid.'],
  ['Serahkan barang', 'Untuk jersey, pastikan ukuran sesuai pesanan. Barang yang sudah diserahkan tidak bisa ditukar ukuran.'],
  ['Konfirmasi serah barang', 'Tekan tombol konfirmasi. XP masuk ke payout Vibe dan pemain menerima notifikasi.']
];

const FAQ: [string, string][] = [
  ['Pemain tidak membawa HP', 'Wali boleh menunjukkan kode dari app wali. Jangan serahkan barang hanya berdasarkan kode yang ditulis di kertas.'],
  ['Kode valid tapi stok habis', 'Jangan konfirmasi. Pilih kirim ke rumah di portal mitra, atau minta pemain membatalkan kode supaya XP kembali dalam 1×24 jam.'],
  ['Kode sudah diserahkan sebelumnya', 'Kartu akan menampilkan Sudah diserahkan. Tolak penukaran dan laporkan ke admin OBL bila pemain mengaku belum menerima barang.']
];

export default function TenantTukar() {
  const { state } = useStore();
  const actions = useActions();
  const [confirm, setConfirm] = useState(false);
  const [receipt, setReceipt] = useState<(Redemption & { at: string }) | null>(null);
  const [admin, setAdmin] = useState<'ask' | 'called' | null>(null);
  const newest = state.redemptions.find((r) => r.status === 'Siap diambil');
  // null until the tenant types, so the field picks up the newest code once the store hydrates.
  const [typed, setTyped] = useState<string | null>(null);
  const [checked, setChecked] = useState<string | null>(null);
  const code = typed ?? newest?.code ?? '';
  const found = checked ? state.redemptions.find((r) => r.code === checked) : undefined;
  const handed = found?.status === 'Diserahkan';
  const next = () => { setReceipt(null); setChecked(null); setTyped(''); document.getElementById('kode')?.focus(); };
  const scan = () => {
    const c = state.redemptions.find((r) => r.status === 'Siap diambil')?.code;
    if (!c) { setTyped(''); setChecked('TIDAK-ADA'); return; }
    setTyped(c);
    setChecked(c);
  };
  const handOver = () => {
    if (!found) return;
    actions.handOver(found.code);
    const d = new Date();
    setReceipt({ ...found, status: 'Diserahkan', at: `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}` });
    setConfirm(false);
  };

  const handedNow = state.redemptions.filter((r) => r.status === 'Diserahkan');
  const today = [
    ...handedNow.map((r) => ({ time: 'Baru', name: r.name, who: `Raka P. · U15 · ${r.code}`, cost: r.cost, href: detail('redemption', r.code) })),
    ...HANDED_TODAY
  ];
  const todayXp = today.reduce((sum, r) => sum + r.cost, 0);

  const rows = [
    ...state.redemptions.map((r) => ({ name: r.name, meta: `Raka P. · ${r.code} · ambil di booth`, status: r.status === 'Diserahkan' ? 'Selesai' : 'Booth', tone: r.status === 'Diserahkan' ? 'ok' : 'muted', href: detail('redemption', r.code), code: r.status === 'Siap diambil' ? r.code : undefined } as const)),
    ...QUEUE.map((q) => ({ ...q, code: undefined }))
  ];

  return (
    <Screen role="tenant">
      <div><span className="lbl">Booth &amp; pesanan</span><h1 className="h1" style={{ marginTop: 2, fontSize: 34 }}>Penukaran XP</h1></div>

      <form
        className="ink"
        style={{ borderRadius: 24, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}
        onSubmit={(e) => { e.preventDefault(); setTyped(code); setChecked(code.trim().toUpperCase()); }}
      >
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <button type="button" onClick={scan} aria-label="Scan QR dari app pemain" style={{ width: 72, height: 72, borderRadius: 16, border: '2px dashed #E5582B', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', color: '#E5582B', cursor: 'pointer' }}><Icon name="qr" size={34} /></button>
          <div style={{ fontSize: 14, lineHeight: 1.35, color: '#D9D3CC' }}>Ketuk ikon QR untuk memindai layar pemain, atau ketik kode penukaran.</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <label htmlFor="kode" style={{ position: 'absolute', left: -9999 }}>Kode penukaran</label>
          <input
            id="kode"
            value={code}
            onChange={(e) => { setTyped(e.target.value); setChecked(null); }}
            placeholder="OG-7F3K2"
            autoCapitalize="characters"
            autoComplete="off"
            style={{ flex: 1, minWidth: 0, height: 48, borderRadius: 14, border: 0, padding: '0 14px', fontFamily: 'inherit', fontSize: 17, fontWeight: 600, letterSpacing: '0.08em', background: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
          />
          <button type="submit" className="btn center" style={{ padding: '0 18px' }}>Cek</button>
        </div>
      </form>

      {receipt && (
        <Done title="Barang diserahkan" sub={`${receipt.name} untuk Raka P. · XP masuk ke payout Vibe`}
          actions={<>
            <button type="button" className="btn center" onClick={next} style={{ height: 42, fontSize: 13 }}>Scan kode berikutnya</button>
            <Go href={detail('redemption', receipt.code)} className="chip" style={{ height: 42 }}>Detail penukaran</Go>
          </>}>
          <KV k="Kode" v={receipt.code} strong />
          <KV k="Barang" v={receipt.name} />
          <KV k="Pemain" v="Raka Pratama · U15" />
          <KV k="Nilai" v={`${fmt(receipt.cost)} XP`} />
          <KV k="Waktu" v={`Hari ini ${receipt.at} · booth Jakarta`} />
        </Done>
      )}

      {!receipt && checked && !found && (
        <div className="card" role="alert" style={{ display: 'flex', flexDirection: 'column', gap: 6, border: '2px solid #8E2F0C' }}>
          <span className="lbl">Kode tidak ditemukan</span>
          <div className="mut" style={{ fontSize: 13 }}>{checked === 'TIDAK-ADA' ? 'Belum ada kode yang siap diambil. Pemain membuat kode dari Wallet di aplikasinya.' : <>Tidak ada penukaran dengan kode <b>{checked}</b>. Minta pemain membuka ulang kode di Wallet.</>}</div>
        </div>
      )}

      {!receipt && found && (
        <div className="card" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 10, border: '2px solid #C94417' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="lbl">Kode valid</span><span className="mut num" style={{ fontSize: 12 }}>{found.code}</span></div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>{found.name} · {fmt(found.cost)} XP</div>
          <Go href={detail('player', 'raka')} className="mut" style={{ fontSize: 13 }}>Raka P. · U15 · ambil di booth ›</Go>
          <button
            type="button"
            className="btn center"
            disabled={handed}
            onClick={() => setConfirm(true)}
            style={{ background: handed ? '#1E6B3A' : '#111111', cursor: handed ? 'default' : 'pointer' }}
          >
            {handed ? 'Sudah diserahkan' : 'Serahkan barang'}
          </button>
          {handed && <span className="mut" style={{ fontSize: 12.5 }}>Kode ini sudah dipakai. Tolak penukaran ulang.</span>}
        </div>
      )}

      <span className="lbl" style={{ marginTop: 2 }}>Menunggu proses</span>
      <div className="card" style={{ padding: '4px 16px' }}>
        {rows.map((r, i) => (
          <SwipeRow key={r.meta} right={r.code ? { label: 'Serahkan', icon: 'check', tone: 'ok', onAction: () => { setReceipt(null); setTyped(r.code!); setChecked(r.code!); setConfirm(true); } } : undefined}
            style={{ background: '#ffffff', borderBottom: i < rows.length - 1 ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <Go href={r.href} className="row" style={{ padding: '10px 0' }}>
              <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{r.name}</b><span className="mut" style={{ fontSize: 12 }}>{r.meta}</span></span>
              <Pill tone={r.tone}>{r.code ? 'Siap · geser' : r.status}</Pill>
            </Go>
          </SwipeRow>
        ))}
      </div>
      {rows.some((r) => r.code) && <SwipeHint text="Geser kode yang siap ke kiri untuk menyerahkan barang" />}

      <SectionHead lbl="Diserahkan hari ini" href="/tenant/laporan" action="LAPORAN ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        <Go href="/tenant/laporan?hari=Jum" style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontSize: 13 }}>
          <b>{today.length} barang · booth Jakarta ›</b>
          <span className="num" style={{ fontWeight: 600, color: '#A3350F' }}>{fmt(todayXp)} XP</span>
        </Go>
        {today.map((r) => (
          <Go key={r.time + r.who} href={r.href} className="row" style={{ padding: '10px 0', borderTop: '1px solid rgba(17,17,17,0.08)' }}>
            <span className="num mut" style={{ width: 42, fontSize: 12, fontWeight: 600, flex: 'none' }}>{r.time}</span>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.name}</b><span className="mut" style={{ fontSize: 12 }}>{r.who}</span></span>
            <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#E3F1E7', color: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={12} stroke={3} /></span>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Panduan verifikasi" />
      <Steps items={GUIDE} />

      <SectionHead lbl="Kalau ada kendala" />
      <Faq items={FAQ} />
      <div className="ink row" style={{ padding: '14px 16px' }}>
        <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Admin OBL siaga di booth</b><span style={{ fontSize: 12, color: '#BDB7B0' }}>Setiap laga dan camp, 07.00 sampai 18.00</span></span>
        <button type="button" className="btn center" onClick={() => setAdmin('ask')} style={{ height: 40, padding: '0 16px', fontSize: 12 }}>{admin === 'called' ? 'Dipanggil' : 'Panggil'}</button>
      </div>
      {admin === 'called' && (
        <Done title="Admin OBL dalam perjalanan" sub="Rizky (admin booth) menuju booth Vibe, perkiraan 5 menit." actions={<button type="button" className="chip" onClick={() => setAdmin(null)} style={{ height: 40 }}>Tutup</button>} />
      )}
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>XP pemain dipotong saat kode dibuat. Pesanan yang batal mengembalikan XP ke wallet pemain dalam 1×24 jam.</div>
      <Sheet open={confirm && !!found} onClose={() => setConfirm(false)} title="Serahkan barang?"
        actions={<>
          <button type="button" className="btn center" onClick={handOver}>Serahkan barang</button>
          <button type="button" className="chip" onClick={() => setConfirm(false)} style={{ height: 46 }}>Batal</button>
        </>}>
        {found && <>
          <KV k="Kode" v={found.code} strong />
          <KV k="Barang" v={found.name} />
          <KV k="Pemain" v="Raka Pratama · U15" />
          <KV k="Nilai" v={`${fmt(found.cost)} XP`} />
          <span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>Cocokkan nama dan foto di Paspor OBL pemain. Setelah diserahkan, kode tidak bisa dipakai lagi dan XP masuk ke payout Vibe.</span>
        </>}
      </Sheet>

      <Sheet open={admin === 'ask'} onClose={() => setAdmin(null)} title="Panggil admin OBL ke booth?"
        actions={<>
          <button type="button" className="btn center" onClick={() => setAdmin('called')}>Panggil lewat aplikasi</button>
          <a href="tel:081100112233" className="btn center ink-btn">Telepon 0811 0011 2233</a>
          <button type="button" className="chip" onClick={() => setAdmin(null)} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Admin siaga" v="Rizky · admin booth" />
        <KV k="Lokasi" v="Booth Vibe, GOR Cempaka Putih" />
        <span className="mut" style={{ fontSize: 12.5 }}>Pakai untuk kode bermasalah, stok habis, atau pemain tanpa identitas.</span>
      </Sheet>
    </Screen>
  );
}
