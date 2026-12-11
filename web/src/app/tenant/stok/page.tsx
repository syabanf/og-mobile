'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { detail } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { Bar, Done, Field, INPUT, STOCK, SectionHead, addedProducts, productHref, stockOf, variantsOf, writeStock } from '../_parts';

type Row = { id: string; name: string; left: number; target: number; sizes: string; href: string; added: boolean };

/** Units the Camp Bandung booth needs on 20 Des. */
const BOOTH = [
  { id: 's', name: 'Kaos kaki grip OBL', need: 40 },
  { id: 'j', name: 'Jersey latihan OBL', need: 15 }
];

const tone = (left: number, target: number) => (left === 0 ? '#8E2F0C' : left / target < 0.4 ? '#C94417' : '#1E6B3A');

export default function TenantStok() {
  const { state } = useStore();
  const actions = useActions();
  const [pick, setPick] = useState<Row | null>(null);
  const [qty, setQty] = useState('');
  const [variant, setVariant] = useState('');
  const [done, setDone] = useState<{ name: string; from: number; to: number } | null>(null);

  const rows: Row[] = [
    ...addedProducts(state).map((p) => ({ id: p.id, name: p.name, left: p.stock, target: Math.max(20, p.stock), sizes: 'Produk baru', href: productHref(p.id), added: true })),
    ...STOCK.map((s) => ({ id: s.id, name: s.name, left: stockOf(state, s.id, s.left), target: s.target, sizes: variantsOf(state, s.id).map((v) => `${v.label} ${v.left}`).join(' · '), href: productHref(s.id), added: false }))
  ];
  const total = rows.reduce((s, r) => s + r.left, 0);
  const low = rows.filter((r) => r.left / r.target < 0.4);
  const n = Number(qty);
  const qtyError = qty !== '' && (!Number.isInteger(n) || n < 1 || n > 500) && 'Isi jumlah 1 sampai 500 unit.';
  const history = state.activity.filter((a) => a.role === 'tenant' && a.text.startsWith('Stok')).slice(0, 5);

  const restock = () => {
    if (!pick || qtyError || qty === '') return;
    const v = variantsOf(state, pick.id).find((x) => x.label === variant) ?? { label: 'Satu ukuran', left: pick.left };
    writeStock(state, actions, pick.id, v.label, v.left + n, `Stok ${pick.name} ${v.label} (+${n}, total ${pick.left + n})`);
    setDone({ name: pick.name, from: pick.left, to: pick.left + n });
    setPick(null);
  };

  return (
    <Screen role="tenant" tab="/tenant/katalog">
      <div className="row"><BackLink href="/tenant/katalog" /><div className="grow"><span className="lbl">Gudang Vibe · Jakarta</span><h1 className="h1" style={{ fontSize: 28 }}>Stok</h1></div></div>

      <div className="ink grid3" style={{ padding: '16px 18px' }}>
        <a href="#daftar"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{total}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>unit di gudang ›</div></a>
        <a href="#daftar"><div className="num" style={{ fontSize: 26, fontWeight: 600, color: low.length ? '#F29A74' : undefined }}>{low.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>di bawah 40% ›</div></a>
        <a href="#booth"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{BOOTH.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>siapkan booth ›</div></a>
      </div>

      {done && (
        <Done title="Stok diperbarui" sub={`${done.name}: ${done.from} → ${done.to} unit. Pemain langsung melihat stok baru di Wallet.`}
          actions={<button type="button" className="chip" onClick={() => setDone(null)} style={{ height: 40 }}>Tutup</button>} />
      )}

      <div id="daftar" />
      <SectionHead lbl="Per produk" href="/tenant/katalog" action="KATALOG ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {rows.map((r, i) => (
          <div key={r.id} style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 6, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <div className="row" style={{ gap: 10 }}>
              <Go href={r.href} className="grow" style={{ minWidth: 0 }}>
                <b style={{ display: 'block', fontSize: 14 }}>{r.name} {r.added && <Pill tone="warn">Baru</Pill>}</b>
                <span className="mut" style={{ fontSize: 12 }}>{r.sizes || `Target stok ${r.target}`}</span>
              </Go>
              <span className="num" style={{ fontSize: 15, fontWeight: 600, color: tone(r.left, r.target) }}>{r.left}</span>
              <button type="button" className="chip" onClick={() => { setQty(''); setVariant(variantsOf(state, r.id)[0]?.label ?? ''); setPick(r); }} style={{ height: 32, padding: '0 12px', fontSize: 12 }}>Isi ulang</button>
            </div>
            <Bar value={r.left / r.target} color={tone(r.left, r.target)} />
          </div>
        ))}
      </div>

      <div id="booth" />
      <SectionHead lbl="Kebutuhan booth Camp Bandung · 20 Des" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {BOOTH.map((b, i) => {
          const left = stockOf(state, b.id, STOCK.find((s) => s.id === b.id)!.left);
          const ok = left >= b.need;
          return (
            <Go key={b.id} href={productHref(b.id)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{b.name}</b><span className="mut" style={{ fontSize: 12 }}>Perlu {b.need} · ada {left}</span></span>
              <Pill tone={ok ? 'ok' : 'warn'}>{ok ? 'Cukup' : `Kurang ${b.need - left}`}</Pill>
            </Go>
          );
        })}
        <Go href={detail('event', 'CAMP-BDG-2026')} className="row" style={{ padding: '12px 0', borderTop: '1px solid rgba(17,17,17,0.08)' }}>
          <span className="grow mut" style={{ fontSize: 13 }}>Detail event Youth Skills Camp Bandung</span>
          <Icon name="chevron" size={16} />
        </Go>
      </div>

      <SectionHead lbl="Riwayat isi ulang" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {history.map((h, i) => (
          <div key={h.at + h.text} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ fontSize: 13.5 }}>{h.text}</span>
            <span className="mut num" style={{ fontSize: 11.5 }}>{h.at}</span>
          </div>
        ))}
        {history.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada isi ulang di sesi ini. Ketuk Isi ulang pada produk yang stoknya menipis.</div>}
      </div>

      <Sheet open={!!pick} onClose={() => setPick(null)} title={pick ? `Isi ulang ${pick.name}` : 'Isi ulang'}
        actions={<>
          <button type="button" className="btn center" disabled={!!qtyError || qty === ''} onClick={restock}>Tambah stok</button>
          <button type="button" className="chip" onClick={() => setPick(null)} style={{ height: 46 }}>Batal</button>
        </>}>
        {pick && <>
          <KV k="Stok sekarang" v={`${pick.left} unit`} />
          {variantsOf(state, pick.id).length > 1 && (
            <Field id="variant" label="Ukuran">
              <select id="variant" style={INPUT} value={variant} onChange={(e) => setVariant(e.target.value)}>
                {variantsOf(state, pick.id).map((v) => <option key={v.label} value={v.label}>{v.label} · sisa {v.left}</option>)}
              </select>
            </Field>
          )}
          <Field id="qty" label="Jumlah unit masuk" error={qtyError}>
            <input id="qty" style={INPUT} inputMode="numeric" value={qty} placeholder="40" onChange={(e) => setQty(e.target.value)} />
          </Field>
          {qty !== '' && !qtyError && <KV k="Stok setelahnya" v={`${pick.left + n} unit`} strong />}
        </>}
      </Sheet>
    </Screen>
  );
}
