'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet, Spark } from '@/components/ui';
import { detail, fmt, rp } from '@/lib/data';
import { useStore } from '@/lib/store';
import { BASE_REDEEMED, BASE_XP, Bar, DAY_MIX, Done, PAYOUTS, PERFORMANCE, PRODUCT_NAME, SectionHead, WEEK, XP_TO_RP, productHref } from '../_parts';

const COST: Record<string, number> = { s: 8_000, j: 45_000, b: 22_000, v20: 15_000, ong: 5_000 };

export default function View() {
  const { state, notify } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [ask, setAsk] = useState(false);
  const [sent, setSent] = useState(false);
  const handed = state.redemptions.filter((r) => r.status === 'Diserahkan');
  const week = WEEK.map(([d, date, n], i) => ({ d, date, n: i === WEEK.length - 1 ? n + handed.length : n }));
  const day = week.find((w) => w.d === params.get('hari')) ?? week[week.length - 1];
  const peak = Math.max(...week.map((w) => w.n));
  const weekTotal = week.reduce((s, w) => s + w.n, 0);
  const xp = BASE_XP + handed.reduce((s, r) => s + r.cost, 0);
  const mix = [...(DAY_MIX[day.d] ?? [])];
  const isToday = day.d === week[week.length - 1].d;
  const perfPeak = Math.max(...PERFORMANCE.map((p) => p.n));

  return (
    <Screen role="tenant" tab="/tenant">
      <div className="row"><BackLink href="/tenant" /><div className="grow"><span className="lbl">Vibe Sportswear · Desember 2026</span><h1 className="h1" style={{ fontSize: 28 }}>Laporan</h1></div></div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="grid2" style={{ gap: 12 }}>
          <a href="#hari"><div className="num" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1 }}>{BASE_REDEEMED + handed.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>penukaran bulan ini ›</div></a>
          <a href="#produk"><div className="num" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1 }}>{(xp / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>XP diterima ›</div></a>
        </div>
        <a href="#payout" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 12 }}>
          <span><span style={{ fontSize: 12, color: '#BDB7B0' }}>Estimasi payout 31 Des</span><b className="num" style={{ display: 'block', fontSize: 20 }}>{rp(xp * XP_TO_RP)}</b></span>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#F7C9B3', alignSelf: 'center' }}>1.000 XP = Rp1.000</span>
        </a>
      </div>

      <div id="hari" />
      <SectionHead lbl={`Penukaran per hari · ${weekTotal} dalam 7 hari`} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div role="group" aria-label="Pilih hari" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, alignItems: 'end', height: 110 }}>
          {week.map((w) => (
            <button key={w.d} type="button" aria-pressed={w.d === day.d} onClick={() => router.replace(`/tenant/laporan?hari=${w.d}`, { scroll: false })}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end', border: 0, background: 'transparent', padding: 0, fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
              <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{w.n}</span>
              <span className="grow-y" style={{ width: '100%', height: `${(w.n / peak) * 66}px`, borderRadius: 7, background: w.d === day.d ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
              <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{w.d}</span>
            </button>
          ))}
        </div>
        <div className="divider" />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>{day.d}, {day.date}</b><span className="num">{day.n} penukaran</span></div>
        {mix.map(([id, n]) => (
          <Go key={id} href={productHref(id)} className="row" style={{ fontSize: 13.5, gap: 10 }}>
            <span className="grow">{PRODUCT_NAME[id]}</span>
            <span className="num mut">{n}× · {fmt(n * COST[id])} XP</span>
            <Icon name="chevron" size={14} />
          </Go>
        ))}
        {isToday && handed.map((r) => (
          <Go key={r.code} href={detail('redemption', r.code)} className="row" style={{ fontSize: 13.5, gap: 10 }}>
            <span className="grow">{r.name} <Pill tone="ok">Baru</Pill></span>
            <span className="num mut">{fmt(r.cost)} XP</span>
            <Icon name="chevron" size={14} />
          </Go>
        ))}
      </div>

      <div id="produk" />
      <SectionHead lbl="Per produk · Desember" href="/tenant/katalog" action="KATALOG ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {PERFORMANCE.map((p, i) => (
          <Go key={p.id} href={productHref(p.id)} style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 6, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13.5 }}><b>{p.name}</b><span className="num" style={{ fontWeight: 600 }}>{p.n}×</span></span>
            <span className="row" style={{ gap: 10 }}><span className="grow"><Bar value={p.n / perfPeak} /></span><span style={{ width: 56, flex: 'none' }}><Spark values={p.trend} color="#1E6B3A" /></span></span>
            <span className="mut" style={{ fontSize: 12 }}>{fmt(p.xp)} XP · {rp(p.xp * XP_TO_RP)} payout</span>
          </Go>
        ))}
      </div>

      <div id="payout" />
      <SectionHead lbl="Payout" />
      <div className="card" style={{ padding: '4px 16px' }}>
        <div className="row" style={{ padding: '12px 0' }}>
          <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>Desember 2026</b><span className="mut" style={{ fontSize: 12 }}>Dijadwalkan 31 Des · Rekening ••21</span></span>
          <span style={{ textAlign: 'right' }}><b className="num" style={{ display: 'block', fontSize: 13.5 }}>{rp(xp * XP_TO_RP)}</b><Pill tone="warn">Berjalan</Pill></span>
        </div>
        {PAYOUTS.map((p) => (
          <div key={p.ref} className="row" style={{ padding: '12px 0', borderTop: '1px solid rgba(17,17,17,0.08)' }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{p.month}</b><span className="mut" style={{ fontSize: 12 }}><span className="num">{p.ref}</span> · {p.date}</span></span>
            <span style={{ textAlign: 'right' }}><b className="num" style={{ display: 'block', fontSize: 13.5 }}>{rp(p.xp * XP_TO_RP)}</b><Pill tone="ok">{p.status}</Pill></span>
          </div>
        ))}
      </div>

      <SectionHead lbl="Cara ambil barang" />
      <Go href="/tenant/tukar" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>Ambil di booth</b><span className="num">78%</span></span>
        <Bar value={0.78} />
        <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>Kirim ke rumah</b><span className="num">22%</span></span>
        <Bar value={0.22} color="#111111" />
        <span className="mut" style={{ fontSize: 12 }}>Buka antrian penukaran ›</span>
      </Go>

      {sent
        ? <Done title="Laporan terkirim" sub="PDF dan CSV Desember dikirim ke mitra@vibesportswear.id" actions={<button type="button" className="chip" onClick={() => setSent(false)} style={{ height: 40 }}>Tutup</button>} />
        : <button type="button" className="btn center" onClick={() => setAsk(true)}>Kirim laporan ke email</button>}

      <Sheet open={ask} onClose={() => setAsk(false)} title="Kirim laporan Desember?"
        actions={<>
          <button type="button" className="btn center" onClick={() => { setAsk(false); setSent(true); notify('Laporan Desember terkirim.'); }}>Kirim</button>
          <button type="button" className="chip" onClick={() => setAsk(false)} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Penerima" v="mitra@vibesportswear.id" />
        <KV k="Periode" v="01 sampai 11 Des 2026" />
        <KV k="Penukaran" v={`${BASE_REDEEMED + handed.length}`} />
        <KV k="Estimasi payout" v={rp(xp * XP_TO_RP)} strong />
      </Sheet>
    </Screen>
  );
}
