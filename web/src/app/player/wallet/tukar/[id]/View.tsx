'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, type UIEvent } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { fmt } from '@/lib/data';
import { catalog, useActions, useStore } from '@/lib/store';
import { BOOTH, QUESTIONS_P, REVIEWS, SHIP_XP, VOUCHER_VALID, WISHLIST, productInfo, tenantOf, type Review } from '../../../_data';
import { Initials, SectionHead } from '../../../_parts';

type Pickup = 'booth' | 'kirim';
const FIELD = { width: '100%', borderRadius: 12, border: '1px solid rgba(17,17,17,0.15)', padding: '10px 12px', font: 'inherit', fontSize: 14, background: '#fff' } as const;
const DOT = (on: boolean) => ({ width: on ? 18 : 6, height: 6, borderRadius: 3, background: on ? '#fff' : 'rgba(255,255,255,0.5)', transition: 'width .2s' });

function Stars({ value, size = 13 }: { value: number; size?: number }) {
  return (
    <span aria-label={`${value.toLocaleString('id-ID')} dari 5 bintang`} style={{ color: '#E3B341', fontSize: size, letterSpacing: 1 }}>
      {'★★★★★'.slice(0, Math.round(value))}<span style={{ color: 'rgba(17,17,17,0.15)' }}>{'★★★★★'.slice(Math.round(value))}</span>
    </span>
  );
}

function NotFound({ id }: { id: string }) {
  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet" label="Kembali ke wallet" />
        <div><span className="lbl">Tukar XP</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Data tidak ditemukan</h1></div>
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ fontSize: 14 }}>Barang dengan kode “{id}” tidak ada di katalog.</p>
        <Go href="/player/wallet#katalog" className="chip" style={{ alignSelf: 'flex-start' }}>Lihat katalog ↗</Go>
      </div>
    </Screen>
  );
}

export default function View() {
  const { id } = useParams<{ id: string }>();
  const { state, ready } = useStore();
  const actions = useActions();
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [more, setMore] = useState(false);
  const [guide, setGuide] = useState(false);
  const [open, setOpen] = useState(false);
  const [pickup, setPickup] = useState<Pickup>('booth');
  const [agree, setAgree] = useState(false);
  const [writeReview, setWriteReview] = useState(false);
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [asking, setAsking] = useState(false);
  const [question, setQuestion] = useState('');

  const all = catalog(state);
  const item = all.find((c) => c.id === id);
  if (!ready) return <Screen role="player" tab="/player/wallet"><span className="lbl">Memuat barang</span></Screen>;
  if (!item) return <NotFound id={id} />;

  const added = state.items.products?.find((p) => p.id === id);
  const info = productInfo(item, added?.stock !== undefined ? Number(added.stock) : undefined);
  const tenant = tenantOf(item.tenant);
  const off = !!state.catalogOff[item.id];
  const sizeSel = size ?? info.sizes.find((s) => s.stock > 0)?.v ?? null;
  const colorSel = color ?? info.colors[0]?.name ?? null;
  const metaStock = Number(item.meta.match(/Stok (\d+)/)?.[1] ?? NaN);
  const stock = off ? 0 : info.sizes.length ? info.sizes.find((s) => s.v === sizeSel)?.stock ?? 0 : added?.stock !== undefined ? Number(added.stock) : Number.isNaN(metaStock) ? 99 : metaStock;
  const affordable = Math.floor(state.xp / item.cost);
  const maxQty = Math.max(1, Math.min(stock, affordable, 5));
  const q = Math.min(qty, maxQty);
  const ship = pickup === 'kirim' ? SHIP_XP : 0;
  const total = item.cost * q + ship;
  const short = item.cost * q - state.xp;
  const variant = [sizeSel, colorSel].filter(Boolean).join(' · ');
  const wish = (state.items[WISHLIST] ?? []).find((w) => w.productId === item.id);
  const myReviews: Review[] = (state.items[REVIEWS] ?? []).filter((r) => r.productId === item.id).map((r) => ({ who: 'Raka Pratama', stars: Number(r.stars), text: String(r.text), date: r.createdAt, variant: r.variant ? String(r.variant) : undefined }));
  const reviews = [...myReviews, ...info.reviews];
  const rating = reviews.length ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length : 0;
  const myQs = (state.items[QUESTIONS_P] ?? []).filter((x) => x.productId === item.id);
  const redeemed = state.redemptions.some((r) => r.itemId === item.id);
  const reviewed = myReviews.length > 0;
  const related = all.filter((c) => c.id !== item.id && !state.catalogOff[c.id]);
  const sameStore = related.filter((c) => c.tenant === item.tenant);
  const slides = [{ src: '', pos: '' }, ...info.imgs];
  const pending = state.redemptions.find((r) => r.itemId === item.id && r.status === 'Siap diambil');

  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    setSlide(Math.round(el.scrollLeft / el.clientWidth));
  };
  const toggleWish = () => {
    if (wish) actions.removeItem(WISHLIST, wish.id, 'player', `${item.name} dari wishlist`);
    else actions.addItem(WISHLIST, { productId: item.id, name: item.name }, 'player', `${item.name} ke wishlist`);
  };
  const confirm = () => {
    const name = [item.name, variant, `${q}x`, pickup === 'kirim' ? 'kirim ke rumah' : ''].filter(Boolean).join(' · ');
    const code = actions.redeem(item.id, name, total);
    if (!code) return;
    setOpen(false);
    router.push('/player/wallet/voucher/' + code);
  };
  const closeSheet = () => { setOpen(false); setAgree(false); };
  const slideView = (i: number, h: number) => {
    const sl = slides[i];
    return i === 0 ? (
      <div style={{ height: h, background: 'linear-gradient(135deg, #E5582B, #C94417)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.14em' }}>{item.tag}</span>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em' }}>{item.tenant.toUpperCase()}</span>
      </div>
    ) : (
      // eslint-disable-next-line @next/next/no-img-element -- local product photo crop
      <img src={sl.src} alt={`${item.name}, foto ${i + 1}`} style={{ width: '100%', height: h, objectFit: 'cover', objectPosition: sl.pos, display: 'block' }} />
    );
  };

  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet" label="Kembali ke wallet" />
        <div className="grow" style={{ minWidth: 0 }}><span className="lbl">{item.tag} · {item.tenant}</span><h1 style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.05, textTransform: 'uppercase' }}>{item.name}</h1></div>
      </div>

      <div style={{ position: 'relative', borderRadius: 22, overflow: 'hidden' }}>
        <div data-noswipe="" onScroll={onScroll} style={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}>
          {slides.map((_, i) => (
            <button key={i} type="button" aria-label={`Lihat foto ${i + 1} layar penuh`} onClick={() => setViewer(i)} style={{ flex: '0 0 100%', scrollSnapAlign: 'start', border: 0, padding: 0, cursor: 'zoom-in', background: '#111' }}>
              {slideView(i, 260)}
            </button>
          ))}
        </div>
        <div className="row" style={{ position: 'absolute', left: 0, right: 0, bottom: 10, justifyContent: 'center', gap: 4, pointerEvents: 'none' }}>
          {slides.map((_, i) => <span key={i} style={DOT(i === slide)} />)}
        </div>
        <span className="num" style={{ position: 'absolute', right: 10, top: 10, background: 'rgba(17,17,17,0.6)', color: '#fff', borderRadius: 999, padding: '3px 9px', fontSize: 11.5 }}>{slide + 1}/{slides.length}</span>
        {off && <span className="pill" style={{ position: 'absolute', left: 10, top: 10, background: '#111', color: '#fff' }}>Sedang tidak tersedia</span>}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="row" style={{ alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <span className="num" style={{ fontSize: 28, fontWeight: 700, color: '#A3350F' }}>{fmt(item.cost)} XP</span>
          <span className="mut" style={{ fontSize: 13 }}>≈ Rp{fmt(item.cost)}</span>
        </div>
        <Go href="#ulasan" className="row" style={{ gap: 8, fontSize: 13, flexWrap: 'wrap' }}>
          <Stars value={rating} /><b>{rating ? rating.toLocaleString('id-ID', { maximumFractionDigits: 1 }) : 'Baru'}</b>
          <span className="mut">· {reviews.length} ulasan · {fmt(info.sold + state.redemptions.filter((r) => r.itemId === item.id).length)} ditukar ↗</span>
        </Go>
      </div>

      <Go href={'/player/wallet/toko/' + tenant.slug} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px' }}>
        <Initials name={tenant.initials.length > 2 ? tenant.initials : tenant.name} size={40} bg={tenant.color} />
        <span className="grow" style={{ minWidth: 0 }}>
          <b style={{ fontSize: 14, display: 'block' }}>{tenant.name}</b>
          <span className="mut" style={{ fontSize: 12 }}>{tenant.rating ? `★ ${tenant.rating.toLocaleString('id-ID')} · ${tenant.reviews} ulasan` : 'Mitra baru'} · {sameStore.length + 1} produk</span>
        </span>
        <span className="chip" style={{ height: 34 }}>Lihat toko</span>
      </Go>

      {(info.sizes.length > 0 || info.colors.length > 0) && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {info.sizes.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <span className="lbl">Ukuran · {sizeSel ?? 'pilih'}</span>
                {info.sizeGuide && <button type="button" onClick={() => setGuide(true)} style={{ background: 'none', border: 0, fontSize: 12, fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>Panduan ukuran</button>}
              </div>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                {info.sizes.map((sz) => (
                  <button key={sz.v} type="button" className={'chip' + (sz.v === sizeSel ? ' on' : '')} aria-pressed={sz.v === sizeSel} disabled={sz.stock === 0} onClick={() => { setSize(sz.v); setQty(1); }}
                    style={{ flexDirection: 'column', height: 'auto', padding: '6px 14px', gap: 0, opacity: sz.stock === 0 ? 0.4 : 1, textDecoration: sz.stock === 0 ? 'line-through' : 'none' }}>
                    <span style={{ fontWeight: 600 }}>{sz.v}</span>
                    <span style={{ fontSize: 10.5 }}>{sz.stock === 0 ? 'Habis' : sz.stock <= 5 ? `Sisa ${sz.stock}` : `${sz.stock} stok`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {info.colors.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="lbl">Warna · {colorSel}</span>
              <div className="row" style={{ gap: 10 }}>
                {info.colors.map((c) => (
                  <button key={c.name} type="button" aria-label={c.name} aria-pressed={c.name === colorSel} onClick={() => setColor(c.name)}
                    style={{ width: 34, height: 34, borderRadius: '50%', background: c.hex, border: '2px solid #fff', boxShadow: c.name === colorSel ? '0 0 0 2px #111' : '0 0 0 1px rgba(17,17,17,0.2)', cursor: 'pointer' }} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="card row" style={{ justifyContent: 'space-between', gap: 10 }}>
        <span><span className="lbl" style={{ display: 'block' }}>Jumlah</span><span className="mut" style={{ fontSize: 12 }}>{stock === 0 ? 'Stok habis' : `Maks ${maxQty} · stok ${stock >= 99 ? 'tanpa batas' : stock}`}</span></span>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="chip icon-btn" style={{ width: 36, height: 36 }} aria-label="Kurangi jumlah" disabled={q <= 1} onClick={() => setQty(q - 1)}>−</button>
          <span key={q} className="num pop" style={{ width: 28, textAlign: 'center', fontWeight: 700, fontSize: 16 }}>{q}</span>
          <button type="button" className="chip icon-btn" style={{ width: 36, height: 36 }} aria-label="Tambah jumlah" disabled={q >= maxQty} onClick={() => setQty(q + 1)}>+</button>
        </div>
        <span className="num" style={{ fontWeight: 700, color: '#A3350F', minWidth: 72, textAlign: 'right' }}>{fmt(item.cost * q)} XP</span>
      </div>

      <SectionHead label="Deskripsi" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <p style={{ fontSize: 13.5, lineHeight: 1.5, ...(more ? {} : { display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }) }}>{info.desc}</p>
        <button type="button" onClick={() => setMore(!more)} style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, fontSize: 12, fontWeight: 600, color: '#A3350F', cursor: 'pointer' }}>{more ? 'Tutup' : 'Baca selengkapnya'}</button>
      </div>

      <SectionHead label="Spesifikasi" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {info.specs.map(([k, v]) => <KV key={k} k={k} v={v} />)}
        {info.sizeGuide && <button type="button" className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => setGuide(true)}>Lihat panduan ukuran</button>}
      </div>

      <SectionHead label="Cara ambil & kirim" />
      <div className="grid2">
        <a href="https://maps.google.com/?q=GOR+Cempaka+Putih+Jakarta" target="_blank" rel="noreferrer" className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Icon name="box" size={18} /><b style={{ fontSize: 13.5 }}>Ambil di booth</b>
          <span className="mut" style={{ fontSize: 12, lineHeight: 1.35 }}>{BOOTH}</span>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: '#A3350F' }}>BUKA PETA ↗</span>
        </a>
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Icon name="arrow" size={18} /><b style={{ fontSize: 13.5 }}>Kirim ke rumah</b>
          <span className="mut" style={{ fontSize: 12, lineHeight: 1.35 }}>+{fmt(SHIP_XP)} XP ongkir. Tiba 3 sampai 5 hari kerja di alamat Ibu Sari.</span>
        </div>
      </div>

      <SectionHead label="Masa berlaku & syarat" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, lineHeight: 1.45 }}>
        <KV k="Berlaku" v={`30 hari, sampai ${VOUCHER_VALID}`} />
        <p>XP yang sudah ditukar tidak bisa dikembalikan. Voucher yang tidak diambil sampai batas waktu hangus.</p>
        <p>Raka atau Ibu Sari boleh mengambil dengan QR dari aplikasi. Barang cacat bisa ditukar di booth paling lambat 7 hari.</p>
      </div>

      <SectionHead label={<span id="ulasan">Ulasan pemain · {reviews.length}</span>} />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row" style={{ gap: 16, alignItems: 'center' }}>
          <div style={{ textAlign: 'center', flex: 'none' }}>
            <div className="num" style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}>{rating ? rating.toLocaleString('id-ID', { maximumFractionDigits: 1 }) : '-'}</div>
            <Stars value={rating} size={12} />
          </div>
          <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {[5, 4, 3, 2, 1].map((n) => {
              const c = reviews.filter((r) => r.stars === n).length;
              return (
                <div key={n} className="row" style={{ gap: 6, fontSize: 11.5 }}>
                  <span className="num" style={{ width: 10 }}>{n}</span>
                  <div className="grow" style={{ height: 6, borderRadius: 3, background: 'rgba(17,17,17,0.08)' }}><div className="grow-x" style={{ width: `${reviews.length ? (c / reviews.length) * 100 : 0}%`, height: 6, borderRadius: 3, background: '#E3B341' }} /></div>
                  <span className="num mut" style={{ width: 14, textAlign: 'right' }}>{c}</span>
                </div>
              );
            })}
          </div>
        </div>
        {reviews.map((r, i) => (
          <div key={r.who + r.date + i} style={{ display: 'flex', gap: 10, borderTop: '1px solid rgba(17,17,17,0.08)', paddingTop: 10 }}>
            <Initials name={r.who} size={32} bg={r.who === 'Raka Pratama' ? '#C94417' : '#57524D'} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="row" style={{ justifyContent: 'space-between', gap: 6 }}><b style={{ fontSize: 13 }}>{r.who}{r.who === 'Raka Pratama' ? ' (kamu)' : ''}</b><span className="mut" style={{ fontSize: 11 }}>{r.date}</span></div>
              <Stars value={r.stars} size={12} />
              {r.variant && <div className="mut" style={{ fontSize: 11.5 }}>Varian: {r.variant}</div>}
              <p style={{ fontSize: 13, lineHeight: 1.4, marginTop: 2 }}>{r.text}</p>
            </div>
          </div>
        ))}
        {redeemed && !reviewed && <button type="button" className="btn center" style={{ height: 42 }} onClick={() => setWriteReview(true)}>Tulis ulasan</button>}
        {!redeemed && <span className="mut" style={{ fontSize: 12 }}>Ulasan bisa ditulis setelah kamu menukar barang ini.</span>}
      </div>

      <SectionHead label={`Tanya jawab · ${info.qa.length + myQs.length}`} more="+ TANYA" onClick={() => setAsking(true)} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {[...myQs.map((x) => ({ q: String(x.text), who: 'Raka', a: '', date: x.createdAt })), ...info.qa].map((x, i) => (
          <div key={x.q + i} style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b style={{ fontSize: 13.5 }}>T: {x.q}</b>
            <span className="mut" style={{ fontSize: 11.5 }}>{x.who} · {x.date}</span>
            {x.a ? <p style={{ fontSize: 13, lineHeight: 1.4 }}><b style={{ color: '#A3350F' }}>{tenant.name}:</b> {x.a}</p> : <Pill tone="warn">Menunggu jawaban {tenant.name}</Pill>}
          </div>
        ))}
      </div>

      {sameStore.length > 0 && (
        <>
          <SectionHead label={`Dari ${item.tenant}`} more="TOKO ↗" href={'/player/wallet/toko/' + tenant.slug} />
          <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
            {sameStore.map((p) => <ProductMini key={p.id} p={p} />)}
          </div>
        </>
      )}
      <SectionHead label="Produk terkait" more="KATALOG ↗" href="/player/wallet#katalog" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {related.map((p) => <ProductMini key={p.id} p={p} />)}
      </div>

      <div className="card" style={{ position: 'sticky', bottom: 96, zIndex: 5, display: 'flex', alignItems: 'center', gap: 10, padding: 10, boxShadow: '0 10px 30px rgba(17,17,17,0.18)' }}>
        <button type="button" className={'chip icon-btn' + (wish ? ' on' : '')} aria-pressed={!!wish} aria-label={wish ? 'Hapus dari wishlist' : 'Tambah ke wishlist'} onClick={toggleWish} style={{ width: 46, height: 46, color: wish ? '#fff' : '#C94417', background: wish ? '#C94417' : undefined, borderColor: wish ? '#C94417' : undefined }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill={wish ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.5 12 21 12 21z" /></svg>
        </button>
        <span className="grow" style={{ minWidth: 0, fontSize: 12, lineHeight: 1.3 }}>
          <b style={{ display: 'block', fontSize: 13 }}>{q}x{variant ? ` · ${variant}` : ''}</b>
          {pending ? <span className="mut">Voucher aktif {pending.code}</span> : off ? <span style={{ color: '#A3350F' }}>Sedang tidak tersedia</span> : stock === 0 ? <span style={{ color: '#A3350F' }}>Stok varian habis</span> : short > 0 ? <Go href="/player/xp#cara" style={{ color: '#A3350F', fontWeight: 600 }}>Kurang {fmt(short)} XP · cara dapat ↗</Go> : <span className="mut">Saldo {fmt(state.xp)} XP</span>}
        </span>
        {pending ? (
          <Go href={'/player/wallet/voucher/' + pending.code} className="btn center" style={{ height: 46, fontSize: 13, padding: '0 14px' }}>Lihat voucher</Go>
        ) : (
          <button type="button" className="btn center" style={{ height: 46, fontSize: 13, padding: '0 14px' }} disabled={off || stock === 0 || short > 0} onClick={() => setOpen(true)}>Tukar {fmt(item.cost * q)} XP</button>
        )}
      </div>

      <Sheet open={open} onClose={closeSheet} title="Konfirmasi tukar XP"
        actions={<>
          <button type="button" className="btn center" disabled={!agree || total > state.xp} onClick={confirm}>Konfirmasi tukar</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={closeSheet}>Batal</button>
        </>}>
        <KV k="Barang" v={item.name} />
        {variant && <KV k="Varian" v={variant} />}
        <KV k="Jumlah" v={`${q} x ${fmt(item.cost)} XP`} />
        {ship > 0 && <KV k="Ongkir" v={`${fmt(SHIP_XP)} XP`} />}
        <KV k="Total" v={`${fmt(total)} XP`} strong />
        <KV k="Saldo sekarang" v={`${fmt(state.xp)} XP`} />
        <KV k="Saldo setelah" v={`${fmt(state.xp - total)} XP`} strong />
        <fieldset style={{ border: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <legend className="lbl" style={{ marginBottom: 6 }}>Cara ambil</legend>
          {([['booth', 'Ambil di booth', 'GOR Cempaka Putih · Sab 19 Des'], ['kirim', 'Kirim ke rumah', `+${fmt(SHIP_XP)} XP ongkir`]] as const).map(([v, t, d]) => (
            <label key={v} className="card" style={{ padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'center', cursor: 'pointer', outline: pickup === v ? '2px solid #111' : 0 }}>
              <input type="radio" name="pickup" value={v} checked={pickup === v} onChange={() => setPickup(v)} />
              <span><b style={{ fontSize: 14, display: 'block' }}>{t}</b><span className="mut" style={{ fontSize: 12 }}>{d}</span></span>
            </label>
          ))}
        </fieldset>
        {total > state.xp && <p style={{ fontSize: 12.5, color: '#A3350F', fontWeight: 600 }}>Saldo kurang {fmt(total - state.xp)} XP. Kurangi jumlah atau pilih ambil di booth.</p>}
        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, lineHeight: 1.4 }}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} style={{ marginTop: 3 }} />
          Saya paham XP tidak bisa dikembalikan dan voucher berlaku sampai {VOUCHER_VALID}.
        </label>
      </Sheet>

      <Sheet open={viewer !== null} onClose={() => setViewer(null)} title={`Foto ${(viewer ?? 0) + 1} dari ${slides.length}`}
        actions={<div className="row" style={{ gap: 8 }}>
          <button type="button" className="chip" style={{ flex: 1, height: 44 }} disabled={!viewer} onClick={() => setViewer((v) => (v ?? 1) - 1)}>Sebelumnya</button>
          <button type="button" className="chip" style={{ flex: 1, height: 44 }} disabled={viewer === slides.length - 1} onClick={() => setViewer((v) => (v ?? 0) + 1)}>Berikutnya</button>
          <button type="button" className="btn center" style={{ flex: 1, height: 44 }} onClick={() => setViewer(null)}>Tutup</button>
        </div>}>
        {viewer !== null && <div style={{ borderRadius: 18, overflow: 'hidden' }}>{slideView(viewer, 420)}</div>}
      </Sheet>

      {info.sizeGuide && (
        <Sheet open={guide} onClose={() => setGuide(false)} title="Panduan ukuran"
          actions={<button type="button" className="chip" style={{ height: 44 }} onClick={() => setGuide(false)}>Tutup</button>}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead><tr>{info.sizeGuide.head.map((h) => <th key={h} style={{ textAlign: 'left', padding: '8px 4px', borderBottom: '2px solid #111' }}>{h}</th>)}</tr></thead>
            <tbody>{info.sizeGuide.rows.map((r) => (
              <tr key={r[0]} style={{ background: r[0] === sizeSel ? '#FBE3D8' : undefined }}>{r.map((c, i) => <td key={i} className={i ? 'num' : undefined} style={{ padding: '8px 4px', borderBottom: '1px solid rgba(17,17,17,0.08)', fontWeight: i ? 400 : 600 }}>{c}</td>)}</tr>
            ))}</tbody>
          </table>
          <p className="mut" style={{ fontSize: 12.5 }}>Tinggi Raka 168 cm: ukuran yang disarankan L untuk jersey, 41–43 untuk kaos kaki.</p>
        </Sheet>
      )}

      <Sheet open={writeReview} onClose={() => setWriteReview(false)} title="Tulis ulasan"
        actions={<>
          <button type="button" className="btn center" disabled={reviewText.trim().length < 10} onClick={() => {
            actions.addItem(REVIEWS, { productId: item.id, stars, text: reviewText.trim(), variant }, 'player', `Ulasan ${item.name}`);
            setWriteReview(false);
            setReviewText('');
          }}>Kirim ulasan</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setWriteReview(false)}>Batal</button>
        </>}>
        <fieldset style={{ border: 0 }}>
          <legend className="lbl" style={{ marginBottom: 6 }}>Bintang</legend>
          <div className="row" style={{ gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} bintang`} aria-pressed={n <= stars} onClick={() => setStars(n)} style={{ background: 'none', border: 0, fontSize: 30, cursor: 'pointer', color: n <= stars ? '#E3B341' : 'rgba(17,17,17,0.15)' }}>★</button>
            ))}
          </div>
        </fieldset>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Ulasan
          <textarea rows={4} style={FIELD} value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Bahannya bagaimana, ukurannya pas atau tidak?" />
          {reviewText.length > 0 && reviewText.trim().length < 10 && <span style={{ fontSize: 12, color: '#A3350F' }}>Tulis minimal 10 huruf.</span>}
        </label>
      </Sheet>

      <Sheet open={asking} onClose={() => setAsking(false)} title={`Tanya ${tenant.name}`}
        actions={<>
          <button type="button" className="btn center" disabled={question.trim().length < 8} onClick={() => {
            actions.addItem(QUESTIONS_P, { productId: item.id, text: question.trim() }, 'player', `Pertanyaan tentang ${item.name}`);
            setAsking(false);
            setQuestion('');
          }}>Kirim pertanyaan</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setAsking(false)}>Batal</button>
        </>}>
        <KV k="Produk" v={item.name} />
        <KV k="Biasanya dijawab" v="Dalam 1 hari" />
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Pertanyaan
          <textarea rows={3} style={FIELD} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ukuran M cocok untuk tinggi 168 cm?" />
          {question.length > 0 && question.trim().length < 8 && <span style={{ fontSize: 12, color: '#A3350F' }}>Tulis minimal 8 huruf.</span>}
        </label>
      </Sheet>
    </Screen>
  );
}

function ProductMini({ p }: { p: { id: string; tag: string; name: string; cost: number; tenant: string } }) {
  return (
    <Go href={'/player/wallet/tukar/' + p.id} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 150, padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ height: 70, borderRadius: 12, background: '#FBE3D8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, letterSpacing: '0.08em' }}>{p.tag}</div>
      <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>{p.name}</span>
      <span className="num" style={{ fontSize: 12.5, fontWeight: 600, color: '#A3350F' }}>{fmt(p.cost)} XP</span>
    </Go>
  );
}
