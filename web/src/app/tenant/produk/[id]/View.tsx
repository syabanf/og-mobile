'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { detail, fmt, rp } from '@/lib/data';
import { catalog, useActions, useStore, type Item } from '@/lib/store';
import { Bar, DAY_MIX, Done, Field, INPUT, PERFORMANCE, PRODUCT_NAME, SectionHead, WEEK, XP_TO_RP, variantsOf, writeStock } from '../../_parts';

/** Tenant-side facts for seed products that are not in lib/data CATALOG. */
const EXTRA: Record<string, { tag: string; name: string; cost: number; desc: string; review?: boolean; voucher?: boolean }> = {
  h: { tag: 'HOOD', name: PRODUCT_NAME.h, cost: 60_000, desc: 'Hoodie katun 320 gsm dengan logo OBL musim perdana. Diajukan 10 Des, menunggu tinjauan OBL.', review: true },
  v20: { tag: '20%', name: PRODUCT_NAME.v20, cost: 15_000, desc: 'Potongan 20% belanja online di vibesportswear.id, maksimal Rp100.000. Berlaku s.d. 31 Jan 2027.', voucher: true },
  ong: { tag: 'ONGKIR', name: PRODUCT_NAME.ong, cost: 5_000, desc: 'Gratis ongkir untuk alamat Jabodetabek, minimal belanja Rp150.000. Berlaku s.d. 28 Feb 2027.', voucher: true }
};
const DESC: Record<string, string> = {
  s: 'Kaos kaki grip anti-selip setinggi betis, dipakai tim OBL di laga resmi. Satu pasang per penukaran.',
  j: 'Jersey latihan dry-fit dua sisi (oranye dan hitam). Ukuran S sampai XL sesuai tabel ukuran Vibe.',
  b: 'Tas sepatu ventilasi dengan tali serut, muat sepatu sampai ukuran 46.'
};
const PHOTOS = [
  { src: '/img/game.jpg', alt: 'Dipakai pemain saat laga OBL', pos: 'center 30%' },
  { src: '/img/gym.jpg', alt: 'Booth Vibe di GOR Cempaka Putih', pos: 'center 60%' },
  { src: '/img/player.jpg', alt: 'Pemain U15 memakai produk Vibe', pos: 'center 20%' }
];
const NAMES = ['Bima S.', 'Yoga S.', 'Haikal F.', 'Nadia P.', 'Fajar N.', 'Dewi L.', 'Rendi S.', 'Arya K.'];

/** Seed reviews and questions; tenant replies are stored in state.items.productReplies. */
const SEED_REVIEWS: Record<string, { key: string; who: string; stars: number; text: string }[]> = {
  s: [{ key: 's-r1', who: 'Yoga S. · U16', stars: 5, text: 'Tidak licin di lantai GOR Cempaka, nyaman dua jam latihan.' }, { key: 's-r2', who: 'Nadia P. · U12', stars: 4, text: 'Bagus, tapi ukuran agak besar untuk kaki kecil.' }],
  j: [{ key: 'j-r1', who: 'Haikal F. · U16', stars: 5, text: 'Bahannya adem dan cepat kering. Ukuran M pas.' }]
};
const SEED_QUESTIONS: Record<string, { key: string; who: string; text: string }[]> = {
  j: [{ key: 'j-q1', who: 'Ibu Sari (wali Raka)', text: 'Apakah ukuran L cocok untuk tinggi 168 cm?' }],
  s: [{ key: 's-q1', who: 'Bima S. · U16', text: 'Bisa ditukar dua pasang sekaligus?' }]
};

type Panel = 'off' | 'restock' | 'edit' | 'delete' | 'day' | 'reply' | null;

export default function View() {
  const { id: raw } = useParams<{ id: string }>();
  const id = decodeURIComponent(raw);
  const { state, update } = useStore();
  const actions = useActions();
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const [range, setRange] = useState<7 | 30>(7);
  const [dayIdx, setDayIdx] = useState(0);
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState('');
  const [form, setForm] = useState({ name: '', cost: '', desc: '' });
  const [reply, setReply] = useState<{ key: string; item?: Item; text: string; who: string; body: string } | null>(null);
  const [done, setDone] = useState<{ title: string; sub: string } | null>(null);
  const [slide, setSlide] = useState(0);

  const base = catalog(state).find((c) => c.id === id);
  const added = (state.items.products ?? []).find((p) => p.id === id);
  const extra = EXTRA[id];
  const edit = (state.items.productEdits ?? []).find((e) => e.productId === id);

  if (!base && !extra) {
    return (
      <Screen role="tenant" tab="/tenant/katalog">
        <div className="row"><BackLink href="/tenant/katalog" /><div className="grow"><span className="lbl">Produk</span><h1 className="h1" style={{ fontSize: 26 }}>Data tidak ditemukan</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>Produk <b className="num">{id}</b> tidak ada di katalog. Mungkin sudah dihapus.</span>
          <Go href="/tenant/katalog" className="btn ink-btn center">Kembali ke katalog</Go>
        </div>
      </Screen>
    );
  }

  const tag = base?.tag ?? extra!.tag;
  const name = String(edit?.name ?? base?.name ?? extra!.name);
  const cost = Number(edit?.cost ?? base?.cost ?? extra!.cost);
  const desc = String(edit?.desc ?? (added ? added.desc : undefined) ?? DESC[id] ?? extra?.desc ?? base?.meta ?? '');
  const tenant = base?.tenant ?? 'Vibe Sportswear';
  const own = tenant === 'Vibe Sportswear';
  const off = !!state.catalogOff[id];
  const variants = variantsOf(state, id);
  const total = variants.reduce((s, v) => s + v.left, 0);
  const perf = PERFORMANCE.find((p) => p.id === id);
  const redemptions = state.redemptions.filter((r) => r.itemId === id);

  // Daily sales: 7 days from the report mix, 30 days spread from the weekly trend.
  const week = WEEK.map(([d, date], i) => {
    const n = (DAY_MIX[d] ?? []).find(([pid]) => pid === id)?.[1] ?? 0;
    return { label: d, date, n: n + (i === WEEK.length - 1 ? redemptions.filter((r) => r.status === 'Diserahkan').length : 0) };
  });
  const month = Array.from({ length: 30 }, (_, i) => {
    const t = perf?.trend ?? [0, 0, 0, 0, 0];
    const n = i >= 23 ? week[i - 23].n : Math.max(0, Math.round((t[Math.floor(i / 6)] ?? 0) / 4 + ((i * 7) % 3) - 1));
    return { label: String(i + 12 > 30 ? i - 18 : i + 12), date: i >= 23 ? week[i - 23].date : `${String(i + 12 > 30 ? i - 18 : i + 12).padStart(2, '0')} ${i + 12 > 30 ? 'Des' : 'Nov'}`, n };
  });
  const series = range === 7 ? week : month;
  const peak = Math.max(1, ...series.map((d) => d.n));
  const sold = series.reduce((s, d) => s + d.n, 0);
  const day = series[Math.min(dayIdx, series.length - 1)];

  const reviews = [
    ...(state.items.productReviews ?? []).filter((r) => r.productId === id).map((r) => ({ key: r.id, item: r, who: String(r.who ?? 'Pemain'), stars: Number(r.stars ?? 5), text: String(r.text ?? '') })),
    ...(SEED_REVIEWS[id] ?? []).map((r) => ({ ...r, item: undefined }))
  ];
  const questions = [
    ...(state.items.productQuestions ?? []).filter((q) => q.productId === id).map((q) => ({ key: q.id, item: q, who: String(q.who ?? 'Pemain'), text: String(q.text ?? '') })),
    ...(SEED_QUESTIONS[id] ?? []).map((q) => ({ ...q, item: undefined }))
  ];
  const replyOf = (key: string, item?: Item) => (item?.reply ? String(item.reply) : ((r) => (r ? String(r) : undefined))((state.items.productReplies ?? []).find((r) => r.ref === key)?.reply));
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length : 0;

  const close = () => setPanel(null);
  const n = Number(qty);
  const qtyError = qty !== '' && (!Number.isInteger(n) || n < 1 || n > 500) && 'Isi jumlah 1 sampai 500 unit.';
  const editCost = Number(form.cost.replace(/\D/g, ''));
  const editErrors = { name: form.name.trim().length < 3 && 'Nama minimal 3 huruf.', cost: (editCost < 1_000 || editCost > 500_000) && 'Harga 1.000 sampai 500.000 XP.' };
  const replyError = !!reply && reply.text.trim().length < 5 && 'Balasan minimal 5 huruf.';

  const openRestock = (label?: string) => { setVariant(label ?? variants[0]?.label ?? ''); setQty(''); setPanel('restock'); };
  const doRestock = () => {
    const v = variants.find((x) => x.label === variant) ?? variants[0];
    if (!v || qtyError || qty === '') return;
    writeStock(state, actions, id, v.label, v.left + n, `Stok ${name} ${v.label} (+${n}, total ${total + n})`);
    setDone({ title: 'Stok diperbarui', sub: `${name} ${v.label}: ${v.left} → ${v.left + n} unit` });
    close();
  };
  const doEdit = () => {
    if (editErrors.name || editErrors.cost) return;
    const fields = { name: form.name.trim(), cost: editCost, desc: form.desc.trim() };
    if (added) actions.updateItem('products', id, { ...fields, meta: `Stok ${total} · ${fields.desc || 'ambil di booth'}` }, 'tenant', `Produk ${fields.name}`);
    else if (edit) actions.updateItem('productEdits', edit.id, fields, 'tenant', `Produk ${fields.name}`);
    else actions.addItem('productEdits', { productId: id, ...fields }, 'tenant', `Perubahan produk ${fields.name}`);
    setDone({ title: 'Produk diperbarui', sub: `${fields.name} · ${fmt(editCost)} XP` });
    close();
  };
  const doReply = () => {
    if (!reply || replyError) return;
    if (reply.item) {
      const col = (state.items.productReviews ?? []).some((r) => r.id === reply.key) ? 'productReviews' : 'productQuestions';
      actions.updateItem(col, reply.key, { reply: reply.text.trim() }, 'tenant', `Balasan untuk ${reply.who}`);
    } else {
      const prev = (state.items.productReplies ?? []).find((r) => r.ref === reply.key);
      if (prev) actions.updateItem('productReplies', prev.id, { reply: reply.text.trim() }, 'tenant', `Balasan untuk ${reply.who}`);
      else actions.addItem('productReplies', { ref: reply.key, productId: id, reply: reply.text.trim() }, 'tenant', `Balasan untuk ${reply.who}`);
    }
    setReply(null);
    close();
  };
  const toggle = () => {
    if (off) { update((d) => { d.catalogOff[id] = false; }); setDone({ title: 'Produk aktif lagi', sub: `${name} tampil di Wallet pemain.` }); }
    else setPanel('off');
  };

  return (
    <Screen role="tenant" tab="/tenant/katalog">
      <div className="row">
        <BackLink href="/tenant/katalog" />
        <div className="grow" style={{ minWidth: 0 }}><span className="lbl">{tag} · {tenant}</span><h1 className="h1" style={{ fontSize: 24, overflowWrap: 'anywhere' }}>{name}</h1></div>
        {own && <button type="button" className="chip" onClick={() => { setForm({ name, cost: String(cost), desc }); setPanel('edit'); }} style={{ height: 40 }}>Ubah</button>}
      </div>

      <div data-noswipe className="hscroll" style={{ scrollSnapType: 'x mandatory' }}
        onScroll={(e) => { const el = e.currentTarget; setSlide(Math.round(el.scrollLeft / Math.max(1, el.clientWidth - 40))); }}>
        <div style={{ flex: 'none', width: 'calc(100% - 40px)', height: 190, borderRadius: 22, background: '#FBE3D8', color: '#8E2F0C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700, letterSpacing: '0.08em', scrollSnapAlign: 'start' }}>{tag}</div>
        {PHOTOS.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.src} src={p.src} alt={p.alt} style={{ flex: 'none', width: 'calc(100% - 40px)', height: 190, borderRadius: 22, objectFit: 'cover', objectPosition: p.pos, scrollSnapAlign: 'start' }} />
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 6, marginTop: -6 }} aria-label={`Foto ${slide + 1} dari ${PHOTOS.length + 1}`}>
        {[0, ...PHOTOS.map((_, i) => i + 1)].map((i) => <span key={i} style={{ width: i === slide ? 18 : 6, height: 6, borderRadius: 3, background: i === slide ? '#C94417' : 'rgba(17,17,17,0.2)', transition: 'width .2s' }} />)}
      </div>

      {done && <Done title={done.title} sub={done.sub} actions={<button type="button" className="chip" onClick={() => setDone(null)} style={{ height: 40 }}>Tutup</button>} />}

      <div className="grid2" style={{ gap: 10 }}>
        <button type="button" className="card" onClick={own && !extra?.review ? toggle : undefined} disabled={!own || !!extra?.review}
          style={{ padding: 14, textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: own ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Status</span>
          <Pill tone={extra?.review ? 'warn' : off ? 'muted' : 'ok'}>{extra?.review ? 'Ditinjau OBL' : off ? 'Nonaktif' : 'Aktif di Wallet'}</Pill>
          <span className="mut" style={{ fontSize: 11.5 }}>{!own ? 'Dikelola OBL' : extra?.review ? 'Menunggu tinjauan' : off ? 'Ketuk untuk aktifkan' : 'Ketuk untuk nonaktifkan'}</span>
        </button>
        <a href="#penjualan" className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Harga</span>
          <b className="num" style={{ fontSize: 20 }}>{fmt(cost)} XP</b>
          <span className="mut" style={{ fontSize: 11.5 }}>Payout {rp(cost * XP_TO_RP)} ›</span>
        </a>
        <a href="#stok" className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Stok</span>
          <b className="num" style={{ fontSize: 20, color: total === 0 && variants.length ? '#8E2F0C' : undefined }}>{extra?.voucher ? 'Kuota' : variants.length ? total : '–'}</b>
          <span className="mut" style={{ fontSize: 11.5 }}>{variants.length ? `${variants.length} varian ›` : 'Voucher digital ›'}</span>
        </a>
        <a href="#ulasan" className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Ulasan</span>
          <b className="num" style={{ fontSize: 20 }}>{avg ? avg.toLocaleString('id-ID', { maximumFractionDigits: 1 }) : '–'}</b>
          <span className="mut" style={{ fontSize: 11.5 }}>{reviews.length} ulasan · {questions.length} tanya ›</span>
        </a>
      </div>

      <div className="card" style={{ fontSize: 13.5, lineHeight: 1.45 }}>{desc || 'Belum ada deskripsi.'}</div>

      <div id="stok" />
      <SectionHead lbl="Stok per varian" href="/tenant/stok" action="SEMUA STOK ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {variants.map((v, i) => (
          <div key={v.label} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <b style={{ width: 92, fontSize: 14, flex: 'none' }}>{v.label}</b>
            <span className="grow"><Bar value={v.left / Math.max(10, ...variants.map((x) => x.left))} color={v.left === 0 ? '#8E2F0C' : v.left < 5 ? '#C94417' : '#1E6B3A'} /></span>
            <span className="num" style={{ width: 32, textAlign: 'right', fontWeight: 600 }}>{v.left}</span>
            {own && <button type="button" className="chip" onClick={() => openRestock(v.label)} style={{ height: 32, padding: '0 10px', fontSize: 12 }}>Isi ulang</button>}
          </div>
        ))}
        {variants.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>{extra?.voucher ? 'Voucher digital tidak memakai stok gudang. Kuota diatur di kontrak mitra.' : 'Produk ini tidak memakai stok gudang Vibe.'}</div>}
      </div>

      <div id="penjualan" />
      <SectionHead lbl={`Penukaran ${range} hari · ${sold}`} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="seg" role="tablist" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          {([7, 30] as const).map((r) => <button key={r} type="button" role="tab" aria-selected={r === range} className={r === range ? 'on' : undefined} onClick={() => setRange(r)}>{r} hari</button>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`, gap: range === 7 ? 8 : 2, alignItems: 'end', height: 100 }}>
          {series.map((d, i) => (
            <button key={d.date + i} type="button" aria-label={`${d.date}: ${d.n} penukaran`} onClick={() => { setDayIdx(i); setPanel('day'); }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, height: '100%', justifyContent: 'flex-end', border: 0, background: 'transparent', padding: 0, cursor: 'pointer', fontFamily: 'inherit', color: 'inherit' }}>
              {range === 7 && <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{d.n}</span>}
              <span className="grow-y" style={{ width: '100%', height: `${Math.max(3, (d.n / peak) * 64)}px`, borderRadius: range === 7 ? 7 : 3, background: i === series.length - 1 ? '#C94417' : 'rgba(17,17,17,0.14)' }} />
              {range === 7 && <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{d.label}</span>}
            </button>
          ))}
        </div>
        <span className="mut" style={{ fontSize: 12 }}>Ketuk batang untuk melihat siapa saja yang menukar hari itu.{perf ? ` Desember: ${perf.n}× · ${fmt(perf.xp)} XP.` : ''}</span>
      </div>

      <SectionHead lbl={`Kode penukaran sesi ini · ${redemptions.length}`} href="/tenant/tukar" action="TUKAR ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {redemptions.map((r, i) => (
          <Go key={r.code} href={detail('redemption', r.code)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow"><b className="num" style={{ display: 'block', fontSize: 14 }}>{r.code}</b><span className="mut" style={{ fontSize: 12 }}>Raka P. · {fmt(r.cost)} XP</span></span>
            <Pill tone={r.status === 'Diserahkan' ? 'ok' : 'warn'}>{r.status}</Pill>
          </Go>
        ))}
        {redemptions.length === 0 && (
          <Go href="/tenant/tukar" className="row" style={{ padding: '12px 0' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>Belum ada kode untuk produk ini di sesi demo. Kode muncul saat pemain menukar dari Wallet.</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </div>

      <div id="ulasan" />
      <SectionHead lbl={`Ulasan · ${reviews.length}`} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {reviews.map((r, i) => {
          const rep = replyOf(r.key, r.item);
          return (
            <SwipeRow key={r.key} right={own ? { label: 'Balas', icon: 'megaphone', tone: 'ink', onAction: () => { setReply({ key: r.key, item: r.item, text: rep ?? '', who: r.who, body: r.text }); setPanel('reply'); } } : undefined}
              style={{ background: '#ffffff', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 13.5 }}>{r.who}</b><span style={{ color: '#C94417', fontSize: 13 }} aria-label={`${r.stars} bintang`}>{'★'.repeat(r.stars)}</span></span>
                <span style={{ fontSize: 13.5, lineHeight: 1.4 }}>{r.text}</span>
                {rep && <span className="mut" style={{ fontSize: 12.5, borderLeft: '3px solid #C94417', paddingLeft: 8 }}>Vibe: {rep}</span>}
                {own && <button type="button" className="chip" onClick={() => { setReply({ key: r.key, item: r.item, text: rep ?? '', who: r.who, body: r.text }); setPanel('reply'); }} style={{ height: 30, alignSelf: 'flex-start', fontSize: 12, padding: '0 12px' }}>{rep ? 'Ubah balasan' : 'Balas'}</button>}
              </div>
            </SwipeRow>
          );
        })}
        {reviews.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada ulasan. Pemain bisa memberi ulasan setelah barang diserahkan di booth.</div>}
      </div>
      {reviews.length > 0 && own && <SwipeHint text="Geser ulasan ke kiri untuk membalas" />}

      <SectionHead lbl={`Pertanyaan · ${questions.length}`} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {questions.map((q, i) => {
          const rep = replyOf(q.key, q.item);
          return (
            <div key={q.key} style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 4, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <b style={{ fontSize: 13.5 }}>{q.who}</b>
              <span style={{ fontSize: 13.5, lineHeight: 1.4 }}>{q.text}</span>
              {rep ? <span className="mut" style={{ fontSize: 12.5, borderLeft: '3px solid #C94417', paddingLeft: 8 }}>Vibe: {rep}</span> : <Pill tone="warn">Belum dijawab</Pill>}
              {own && <button type="button" className="chip" onClick={() => { setReply({ key: q.key, item: q.item, text: rep ?? '', who: q.who, body: q.text }); setPanel('reply'); }} style={{ height: 30, alignSelf: 'flex-start', fontSize: 12, padding: '0 12px' }}>{rep ? 'Ubah jawaban' : 'Jawab'}</button>}
            </div>
          );
        })}
        {questions.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada pertanyaan dari pemain atau wali.</div>}
      </div>

      <div className="grid2" style={{ gap: 10 }}>
        <Go href={`/player/wallet/tukar/${encodeURIComponent(id)}`} className="btn center ink-btn" style={{ fontSize: 13 }}>Lihat sebagai pemain</Go>
        {added
          ? <button type="button" className="chip" onClick={() => setPanel('delete')} style={{ height: 52, color: '#8E2F0C' }}>Hapus produk</button>
          : <Go href="/tenant/laporan#produk" className="chip" style={{ height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Laporan produk</Go>}
      </div>

      <Sheet open={panel === 'off'} onClose={close} title={`Nonaktifkan ${name}?`}
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { update((d) => { d.catalogOff[id] = true; }); setDone({ title: 'Produk dinonaktifkan', sub: `${name} tidak tampil lagi di Wallet pemain.` }); close(); }}>Nonaktifkan</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}>Pemain tidak akan melihat produk ini di Wallet sampai kamu mengaktifkannya lagi.</span>
        <KV k="Kode yang sudah dibuat" v="Tetap berlaku" />
      </Sheet>

      <Sheet open={panel === 'restock'} onClose={close} title={`Isi ulang ${name}`}
        actions={<>
          <button type="button" className="btn center" disabled={!!qtyError || qty === ''} onClick={doRestock}>Tambah stok</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        {variants.length > 1 && (
          <Field id="pv" label="Varian">
            <select id="pv" style={INPUT} value={variant} onChange={(e) => setVariant(e.target.value)}>
              {variants.map((v) => <option key={v.label} value={v.label}>{v.label} · sisa {v.left}</option>)}
            </select>
          </Field>
        )}
        <Field id="pq" label="Jumlah unit masuk" error={qtyError}>
          <input id="pq" style={INPUT} inputMode="numeric" value={qty} placeholder="20" onChange={(e) => setQty(e.target.value)} />
        </Field>
        {qty !== '' && !qtyError && <KV k="Stok total setelahnya" v={`${total + n} unit`} strong />}
      </Sheet>

      <Sheet open={panel === 'edit'} onClose={close} title="Ubah produk"
        actions={<>
          <button type="button" className="btn center" disabled={!!editErrors.name || !!editErrors.cost} onClick={doEdit}>Simpan perubahan</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <Field id="pe-name" label="Nama produk" error={editErrors.name}>
          <input id="pe-name" style={INPUT} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field id="pe-cost" label="Harga (XP)" error={editErrors.cost}>
          <input id="pe-cost" style={INPUT} inputMode="numeric" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
        </Field>
        <Field id="pe-desc" label="Deskripsi">
          <textarea id="pe-desc" rows={3} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} style={{ ...INPUT, height: 'auto', padding: 12, resize: 'vertical' }} />
        </Field>
        {!added && <span className="mut" style={{ fontSize: 12.5 }}>Perubahan produk bawaan disimpan sebagai revisi dan tampil di halaman ini.</span>}
      </Sheet>

      <Sheet open={panel === 'delete'} onClose={close} title="Hapus produk ini?"
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { router.push('/tenant/katalog'); actions.removeItem('products', id, 'tenant', `Produk ${name}`); }}>Ya, hapus dan kembali</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Produk" v={name} />
        <KV k="Stok terhapus" v={`${total} unit`} />
        <span className="mut" style={{ fontSize: 12.5 }}>Produk hilang dari katalog dan Wallet pemain. Kode yang sudah dibuat tetap berlaku.</span>
      </Sheet>

      <Sheet open={panel === 'day'} onClose={close} title={`${day.date} · ${day.n} penukaran`}
        actions={<button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>}>
        {Array.from({ length: day.n }, (_, i) => (
          <KV key={i} k={NAMES[(i + dayIdx) % NAMES.length]} v={`${fmt(cost)} XP · ${i % 3 === 2 ? 'kirim' : 'booth'}`} />
        ))}
        {day.n === 0 && <span className="mut" style={{ fontSize: 13 }}>Tidak ada penukaran produk ini di tanggal tersebut.</span>}
        <KV k="Total" v={`${fmt(day.n * cost)} XP`} strong />
      </Sheet>

      <Sheet open={panel === 'reply'} onClose={() => { setReply(null); close(); }} title={reply ? `Balas ${reply.who}` : 'Balas'}
        actions={<>
          <button type="button" className="btn center" disabled={!!replyError} onClick={doReply}>Kirim balasan</button>
          <button type="button" className="chip" onClick={() => { setReply(null); close(); }} style={{ height: 46 }}>Batal</button>
        </>}>
        {reply && <>
          <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>“{reply.body}”</span>
          <Field id="reply" label="Balasan Vibe" error={reply.text !== '' && replyError}>
            <textarea id="reply" rows={3} value={reply.text} onChange={(e) => setReply({ ...reply, text: e.target.value })} style={{ ...INPUT, height: 'auto', padding: 12, resize: 'vertical' }} />
          </Field>
        </>}
      </Sheet>
    </Screen>
  );
}
