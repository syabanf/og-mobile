'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Go, Icon, KV, Pill, Screen, Sheet, Spark, SwipeHint, SwipeRow, Tilt, FlipCard } from '@/components/ui';
import { fmt } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { Bar, Done, Faq, Field, INPUT, PERFORMANCE, STOCK, SectionHead, addedProducts, productHref, stockOf, variantsOf } from '../_parts';

type Row = { id: string; tag: string; tint: string; name: string; cost: number; meta: string; review?: boolean; added?: boolean };

const SEED: Record<'Produk' | 'Voucher', Row[]> = {
  Produk: [
    { id: 's', tag: 'GRIP', tint: '#F4F2EF', name: 'Kaos kaki grip OBL', cost: 8_000, meta: 'ambil di booth atau kirim' },
    { id: 'j', tag: 'JERSEY', tint: '#FBE3D8', name: 'Jersey latihan OBL', cost: 45_000, meta: 'S, M, L, XL' },
    { id: 'b', tag: 'BAG', tint: '#F4F2EF', name: 'Tas sepatu Vibe', cost: 22_000, meta: 'satu ukuran' },
    { id: 'h', tag: 'HOOD', tint: '#FBE3D8', name: 'Hoodie OBL musim perdana', cost: 60_000, meta: 'Diajukan 10 Des', review: true }
  ],
  Voucher: [
    { id: 'v20', tag: '20%', tint: '#FBE3D8', name: 'Diskon 20% belanja online', cost: 15_000, meta: '18 dari 100 terpakai · s.d. 31 Jan' },
    { id: 'ong', tag: 'ONGKIR', tint: '#F4F2EF', name: 'Gratis ongkir Jabodetabek', cost: 5_000, meta: '42 dari 200 terpakai · s.d. 28 Feb' }
  ]
};

const TAGS = ['GRIP', 'JERSEY', 'BAG', 'HOOD', 'BOTOL', 'BOLA', 'AKSESORI'];
const BLANK = { name: '', tag: 'AKSESORI', cost: '', stock: '', desc: '' };

const FAQ: [string, string][] = [
  ['Kenapa produk baru perlu ditinjau OBL?', 'Tim OBL mengecek foto, ukuran, dan kecocokan untuk pemain usia 12 sampai 16 tahun. Peninjauan selesai dalam 2 hari kerja. Hoodie musim perdana diajukan 10 Des, jadi hasilnya keluar paling lambat 14 Des.'],
  ['Bagaimana harga XP dihitung?', 'Kontrak mitra Vibe memakai rasio 1.000 XP = Rp1.000 untuk payout. Jersey 45.000 XP berarti Rp45.000 masuk ke payout saat barang diserahkan.'],
  ['Apa yang terjadi saat produk dinonaktifkan?', 'Produk hilang dari Wallet pemain saat itu juga. Kode yang sudah dibuat tetap berlaku dan tetap harus diserahkan di booth.']
];

export default function TenantKatalog() {
  const { state, update } = useStore();
  const actions = useActions();
  const router = useRouter();
  const [tab, setTab] = useState<keyof typeof SEED>('Produk');
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string; name: string } | null>(null);
  const [offAsk, setOffAsk] = useState<Row | null>(null);
  const [done, setDone] = useState<{ title: string; sub: string; href?: string } | null>(null);
  const off = state.catalogOff;

  const added = addedProducts(state);
  const stockSeed = (id: string) => STOCK.find((s) => s.id === id);
  const products: Row[] = [
    ...added.map((p) => ({ id: p.id, tag: p.tag, tint: '#E3F1E7', name: p.name, cost: p.cost, meta: `Stok ${p.stock} · ${p.desc || 'tanpa deskripsi'}`, added: true })),
    ...SEED.Produk.map((r) => {
      const s = stockSeed(r.id);
      if (!s) return r;
      const left = stockOf(state, r.id, s.left);
      return { ...r, meta: left === 0 ? 'Stok habis' : `Stok ${left} · ${r.meta}` };
    })
  ];
  const rows = tab === 'Produk' ? products : SEED.Voucher;
  const listed = [...products, ...SEED.Voucher].filter((r) => !r.review);
  const live = listed.filter((r) => !off[r.id]).length;
  const peak = Math.max(...PERFORMANCE.map((p) => p.n));
  const redeemed = PERFORMANCE.reduce((sum, p) => sum + p.n, 0) + state.redemptions.filter((r) => r.status === 'Diserahkan').length;

  const cost = form ? Number(form.cost.replace(/\D/g, '')) : 0;
  const stock = form ? Number(form.stock) : 0;
  const errors = form && {
    name: form.name.trim().length < 3 && 'Tulis nama produk, minimal 3 huruf.',
    cost: (cost < 1_000 || cost > 500_000) && 'Harga antara 1.000 dan 500.000 XP.',
    stock: (!Number.isInteger(stock) || stock < 0 || stock > 5_000 || form.stock === '') && 'Stok 0 sampai 5.000 unit.'
  };
  const valid = !!form && !errors?.name && !errors?.cost && !errors?.stock;

  const closeForm = () => { setForm(null); setEditId(null); };
  const save = () => {
    if (!form || !valid) return;
    const fields = { name: form.name.trim(), tag: form.tag, cost, stock, desc: form.desc.trim(), meta: `Stok ${stock} · ${form.desc.trim() || 'ambil di booth'}`, tenant: 'Vibe Sportswear' };
    if (editId) {
      actions.updateItem('products', editId, fields, 'tenant', `Produk ${fields.name}`);
      setDone({ title: 'Produk diperbarui', sub: `${fields.name} · ${fmt(cost)} XP · stok ${stock}`, href: productHref(editId) });
    } else {
      const id = actions.addItem('products', fields, 'tenant', `Produk ${fields.name}`);
      setTab('Produk');
      setDone({ title: 'Produk ditambahkan', sub: `${fields.name} tampil di Wallet pemain dengan harga ${fmt(cost)} XP.`, href: productHref(id) });
    }
    closeForm();
  };
  const openEdit = (id: string) => {
    const p = added.find((x) => x.id === id);
    if (!p) return;
    setEditId(id);
    setForm({ name: p.name, tag: p.tag, cost: String(p.cost), stock: String(p.stock), desc: p.desc });
  };
  const setOff = (id: string, value: boolean) => update((d) => { d.catalogOff[id] = value; });

  return (
    <Screen role="tenant">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><span className="lbl">Vibe Sportswear</span><h1 className="h1" style={{ marginTop: 2, fontSize: 34 }}>Katalog</h1></div>
        <button type="button" className="btn center" onClick={() => { setEditId(null); setForm(BLANK); }} style={{ height: 44, padding: '0 16px', fontSize: 13 }}>+ Tambah</button>
      </div>

      {done && (
        <Done title={done.title} sub={done.sub} actions={<>
          {done.href && <Go href={done.href} className="btn center" style={{ height: 40, fontSize: 13 }}>Lihat seperti pemain</Go>}
          <button type="button" className="chip" onClick={() => setDone(null)} style={{ height: 40 }}>Tutup</button>
        </>} />
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        {(Object.keys(SEED) as (keyof typeof SEED)[]).map((t) => (
          <button key={t} type="button" className={'chip' + (t === tab ? ' on' : '')} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {rows.map((r) => {
        const body = (
          <>
            <span style={{ width: 56, height: 56, borderRadius: 14, background: r.tint, fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{r.tag}</span>
            <span className="grow" style={{ minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{r.name} {r.added && <Pill tone="warn">Baru</Pill>}</span>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#A3350F' }}>{fmt(r.cost)} XP</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{r.meta}</span>
            </span>
          </>
        );
        const left = r.added
          ? { label: 'Hapus', icon: 'logout', tone: 'danger' as const, onAction: () => setDrop({ id: r.id, name: r.name }) }
          : r.review ? undefined
          : off[r.id] ? { label: 'Aktifkan', icon: 'check', tone: 'ok' as const, onAction: () => setOff(r.id, false) }
          : { label: 'Nonaktifkan', icon: 'lock', tone: 'ink' as const, onAction: () => setOffAsk(r) };
        const right = { label: 'Ubah', icon: 'doc', tone: 'warn' as const, onAction: () => (r.added ? openEdit(r.id) : router.push(productHref(r.id))) };
        return (
          <SwipeRow key={r.id} left={left} right={right} className="card" style={{ padding: 0 }}>
          <div className="row" style={{ padding: '12px 14px', opacity: off[r.id] ? 0.6 : 1 }}>
            <Go href={productHref(r.id)} className="row grow" style={{ gap: 12, minWidth: 0 }}>{body}</Go>
            {r.review ? (
              <Go href="/tenant/notifikasi"><Pill tone="warn">Ditinjau OBL</Pill></Go>
            ) : (
              <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 11, fontWeight: 600, cursor: 'pointer', flex: 'none' }}>
                <input
                  type="checkbox"
                  checked={!off[r.id]}
                  onChange={() => (off[r.id] ? setOff(r.id, false) : setOffAsk(r))}
                  aria-label={`Tampilkan ${r.name} di marketplace`}
                  style={{ width: 22, height: 22, margin: 0, accentColor: '#C94417' }}
                />
                {off[r.id] ? 'Nonaktif' : 'Aktif'}
              </label>
            )}
          </div>
          </SwipeRow>
        );
      })}
      <SwipeHint text="Geser kanan untuk nonaktifkan atau hapus, geser kiri untuk ubah" />

      <Tilt className="ink grid3" style={{ padding: '16px 18px' }}>
        <button type="button" onClick={() => setTab('Produk')} style={{ border: 0, background: 'transparent', color: 'inherit', textAlign: 'left', padding: 0, fontFamily: 'inherit', cursor: 'pointer' }}>
          <div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{live}/{listed.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>aktif di Wallet ›</div>
        </button>
        <Go href="/tenant/notifikasi"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>1</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>ditinjau OBL ›</div></Go>
        <Go href="/tenant/laporan"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{redeemed}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>tukar bulan ini ›</div></Go>
      </Tilt>

      <SectionHead lbl="Performa per produk · Desember" href="/tenant/laporan#produk" action="LAPORAN ↗" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {PERFORMANCE.map((p) => {
          const left = stockOf(state, p.id, STOCK.find((x) => x.id === p.id)?.left ?? 0);
          return (
            <div key={p.id} style={{ flex: 'none', width: 220, scrollSnapAlign: 'start', opacity: off[p.id] ? 0.55 : 1 }}>
              <FlipCard height={150} label={`Balik kartu ${p.name}`}
                front={
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16 }}>
                    <b style={{ fontSize: 14, lineHeight: 1.25 }}>{p.name}</b>
                    <span className="num" style={{ fontSize: 26, fontWeight: 600, color: '#A3350F' }}>{p.n}×</span>
                    <Bar value={p.n / peak} />
                    <span style={{ width: '70%' }}><Spark values={p.trend} color="#1E6B3A" /></span>
                  </div>
                }
                back={
                  <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 16 }}>
                    <span style={{ fontSize: 12, color: '#BDB7B0' }}>Stok dan penjualan</span>
                    <span className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}><span>Stok</span><b className="num">{p.id === 'v20' ? 'Kuota' : left}</b></span>
                    <span className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}><span>XP diterima</span><b className="num">{fmt(p.xp)}</b></span>
                    <Go href={productHref(p.id)} style={{ fontSize: 12.5, fontWeight: 600, color: '#F7C9B3', marginTop: 'auto' }}>Kelola produk ›</Go>
                  </div>
                }
              />
            </div>
          );
        })}
      </div>

      <SectionHead lbl="Stok gudang" href="/tenant/stok" action="ATUR STOK ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {STOCK.map((r, i) => {
          const left = stockOf(state, r.id, r.left);
          const ratio = left / r.target;
          const color = left === 0 ? '#8E2F0C' : ratio < 0.4 ? '#C94417' : '#1E6B3A';
          return (
            <Go key={r.id} href="/tenant/stok" style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 6, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <span className="row" style={{ gap: 10 }}>
                <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.name}</b><span className="mut" style={{ fontSize: 12 }}>{variantsOf(state, r.id).length > 1 ? variantsOf(state, r.id).map((v) => `${v.label} ${v.left}`).join(' · ') : `Target stok ${r.target}`}</span></span>
                <span className="num" style={{ fontSize: 15, fontWeight: 600, color }}>{left}</span>
                <Icon name="chevron" size={16} />
              </span>
              <Bar value={ratio} color={color} />
            </Go>
          );
        })}
      </div>

      <SectionHead lbl="Pertanyaan mitra" />
      <Faq items={FAQ} />
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>Harga dalam XP mengikuti rasio yang disepakati di kontrak mitra. Produk yang kamu tambahkan langsung tampil di Wallet pemain; tim OBL bisa menurunkannya bila tidak sesuai aturan usia.</div>

      <Sheet open={!!offAsk} onClose={() => setOffAsk(null)} title={offAsk ? `Nonaktifkan ${offAsk.name}?` : 'Nonaktifkan'}
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { if (offAsk) { setOff(offAsk.id, true); setDone({ title: 'Produk dinonaktifkan', sub: `${offAsk.name} tidak tampil lagi di Wallet pemain.` }); } setOffAsk(null); }}>Nonaktifkan</button>
          <button type="button" className="chip" onClick={() => setOffAsk(null)} style={{ height: 46 }}>Batal</button>
        </>}>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}>Pemain tidak akan melihat produk ini di Wallet sampai kamu mengaktifkannya lagi.</span>
        <KV k="Kode yang sudah dibuat" v="Tetap berlaku" />
        <KV k="Harga" v={offAsk ? `${fmt(offAsk.cost)} XP` : ''} />
      </Sheet>

      <Sheet open={!!form} onClose={closeForm} title={editId ? 'Ubah produk' : 'Tambah produk'}
        actions={<>
          <button type="button" className="btn center" disabled={!valid} onClick={save}>{editId ? 'Simpan perubahan' : 'Tambah ke katalog'}</button>
          {editId && <button type="button" className="chip" onClick={() => { const p = added.find((x) => x.id === editId); if (p) setDrop({ id: p.id, name: p.name }); closeForm(); }} style={{ height: 46, color: '#8E2F0C' }}>Hapus produk</button>}
          <button type="button" className="chip" onClick={closeForm} style={{ height: 46 }}>Batal</button>
        </>}>
        {form && <>
          <Field id="p-name" label="Nama produk" error={form.name !== '' && errors?.name}>
            <input id="p-name" style={INPUT} value={form.name} placeholder="Contoh: Botol minum OBL 750 ml" onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field id="p-tag" label="Kategori">
            <select id="p-tag" style={INPUT} value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}>
              {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <div className="grid2" style={{ gap: 10 }}>
            <Field id="p-cost" label="Harga (XP)" error={form.cost !== '' && errors?.cost}>
              <input id="p-cost" style={INPUT} inputMode="numeric" value={form.cost} placeholder="12000" onChange={(e) => setForm({ ...form, cost: e.target.value })} />
            </Field>
            <Field id="p-stock" label="Stok" error={form.stock !== '' && errors?.stock}>
              <input id="p-stock" style={INPUT} inputMode="numeric" value={form.stock} placeholder="50" onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </Field>
          </div>
          <Field id="p-desc" label="Deskripsi (boleh kosong)">
            <textarea id="p-desc" rows={3} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} style={{ ...INPUT, height: 'auto', padding: 12, resize: 'vertical' }} />
          </Field>
          {cost > 0 && !errors?.cost && <KV k="Payout per penukaran" v={`Rp${fmt(cost)}`} />}
        </>}
      </Sheet>

      <Sheet open={!!drop} onClose={() => setDrop(null)} title="Hapus produk ini?"
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { if (drop) { actions.removeItem('products', drop.id, 'tenant', `Produk ${drop.name}`); setDone({ title: 'Produk dihapus', sub: `${drop.name} hilang dari katalog dan Wallet pemain.` }); } setDrop(null); }}>Ya, hapus</button>
          <button type="button" className="chip" onClick={() => setDrop(null)} style={{ height: 46 }}>Kembali</button>
        </>}>
        {drop && <><KV k="Produk" v={drop.name} /><span className="mut" style={{ fontSize: 12.5 }}>Produk tidak bisa dikembalikan. Kode penukaran yang sudah dibuat tetap berlaku.</span></>}
      </Sheet>
    </Screen>
  );
}
