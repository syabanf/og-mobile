'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen } from '@/components/ui';
import { fmt } from '@/lib/data';
import { catalog, useStore } from '@/lib/store';
import { PRODUCT_INFO, TENANTS, WISHLIST, tenantOf } from '../../../_data';
import { Initials, SectionHead } from '../../../_parts';

type Sort = 'Populer' | 'Termurah' | 'Termahal';

export default function View() {
  const { tenant: raw } = useParams<{ tenant: string }>();
  const slug = decodeURIComponent(raw);
  const { state, ready } = useStore();
  const [sort, setSort] = useState<Sort>('Populer');
  const all = catalog(state);
  const known = TENANTS.find((t) => t.slug === slug);
  const name = known?.name ?? all.find((p) => p.tenant === slug)?.tenant;

  if (!ready) return <Screen role="player" tab="/player/wallet"><span className="lbl">Memuat toko</span></Screen>;
  if (!name) {
    return (
      <Screen role="player" tab="/player/wallet">
        <div className="row">
          <BackLink href="/player/wallet" label="Kembali ke wallet" />
          <div><span className="lbl">Toko mitra</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Data tidak ditemukan</h1></div>
        </div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <p style={{ fontSize: 14 }}>Toko “{slug}” tidak terdaftar sebagai mitra XP.</p>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>{TENANTS.map((t) => <Go key={t.slug} href={'/player/wallet/toko/' + t.slug} className="chip">{t.name}</Go>)}</div>
        </div>
      </Screen>
    );
  }

  const t = tenantOf(name);
  const products = all.filter((p) => p.tenant === name);
  const sold = (id: string) => (PRODUCT_INFO[id]?.sold ?? 0) + state.redemptions.filter((r) => r.itemId === id).length;
  const sorted = [...products].sort((a, b) => (sort === 'Termurah' ? a.cost - b.cost : sort === 'Termahal' ? b.cost - a.cost : sold(b.id) - sold(a.id)));
  const wished = new Set((state.items[WISHLIST] ?? []).map((w) => w.productId));
  const totalSold = products.reduce((s, p) => s + sold(p.id), 0);
  const myOrders = state.redemptions.filter((r) => products.some((p) => p.id === r.itemId));
  const reviews = products.flatMap((p) => (PRODUCT_INFO[p.id]?.reviews ?? []).map((r) => ({ ...r, product: p })));

  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet" label="Kembali ke wallet" />
        <div className="grow" style={{ minWidth: 0 }}><span className="lbl">Toko mitra XP</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.05, textTransform: 'uppercase' }}>{name}</h1></div>
      </div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row">
          <Initials name={t.name} size={52} bg={t.color === '#111111' ? '#E5582B' : t.color} />
          <div className="grow" style={{ minWidth: 0 }}>
            <b style={{ fontSize: 16, display: 'block' }}>{t.name}</b>
            <span className="mut" style={{ fontSize: 12 }}>{known?.since ?? 'Mitra baru'}</span>
          </div>
        </div>
        <div className="grid3">
          <Go href="#ulasan"><div className="num" style={{ fontSize: 20, fontWeight: 600 }}>★ {t.rating ? t.rating.toLocaleString('id-ID') : '-'}</div><div className="mut" style={{ fontSize: 11.5 }}>{t.reviews} ulasan ↗</div></Go>
          <Go href="#produk"><div className="num" style={{ fontSize: 20, fontWeight: 600 }}>{products.length}</div><div className="mut" style={{ fontSize: 11.5 }}>produk ↗</div></Go>
          <Go href="/player/wallet/voucher"><div className="num" style={{ fontSize: 20, fontWeight: 600 }}>{fmt(totalSold)}</div><div className="mut" style={{ fontSize: 11.5 }}>ditukar ↗</div></Go>
        </div>
        {known && <p style={{ fontSize: 13, lineHeight: 1.45, color: '#D9D3CC' }}>{known.about}</p>}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <KV k="Lokasi" v={<a href={'https://maps.google.com/?q=' + encodeURIComponent(known?.location ?? 'GOR Cempaka Putih')} target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>Buka peta ↗</a>} />
        <span style={{ fontSize: 13 }}>{known?.location ?? 'Booth mitra di GOR Cempaka Putih'}</span>
        <KV k="Jam buka" v={known?.hours ?? 'Hari laga'} />
        <KV k="Pengiriman" v="+2.000 XP · 3–5 hari kerja" />
      </div>

      <SectionHead label={<span id="produk">Produk · {products.length}</span>} />
      <div className="row" style={{ gap: 6 }}>
        {(['Populer', 'Termurah', 'Termahal'] as const).map((s) => (
          <button key={s} type="button" className={'chip' + (s === sort ? ' on' : '')} aria-pressed={s === sort} onClick={() => setSort(s)}>{s}</button>
        ))}
      </div>
      {sorted.length ? (
        <div className="grid2">
          {sorted.map((p) => (
            <Go key={p.id} href={'/player/wallet/tukar/' + p.id} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6, opacity: state.catalogOff[p.id] ? 0.55 : 1 }}>
              <div style={{ height: 70, borderRadius: 12, background: '#FBE3D8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, letterSpacing: '0.08em', position: 'relative' }}>
                {p.tag}
                {wished.has(p.id) && <span style={{ position: 'absolute', top: 6, right: 8, color: '#C94417' }} aria-label="Di wishlist">♥</span>}
              </div>
              <span style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.2 }}>{p.name}</span>
              <span className="num" style={{ fontSize: 13, fontWeight: 600, color: '#A3350F' }}>{fmt(p.cost)} XP</span>
              <span className="mut" style={{ fontSize: 11.5 }}>{state.catalogOff[p.id] ? 'Sedang tidak tersedia' : `${fmt(sold(p.id))} ditukar`}</span>
            </Go>
          ))}
        </div>
      ) : <p className="card mut" style={{ fontSize: 13 }}>Toko ini belum punya produk. <Go href="/player/wallet#katalog" style={{ fontWeight: 600, color: '#111' }}>Lihat katalog lain ↗</Go></p>}

      <SectionHead label={<span id="ulasan">Ulasan terbaru</span>} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {reviews.length ? reviews.slice(0, 4).map((r, i) => (
          <Go key={r.who + r.date + i} href={'/player/wallet/tukar/' + r.product.id + '#ulasan'} style={{ display: 'flex', gap: 10, padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <Initials name={r.who} size={30} />
            <span className="grow" style={{ minWidth: 0 }}>
              <b style={{ fontSize: 13 }}>{r.who}</b> <span style={{ color: '#E3B341', fontSize: 12 }}>{'★'.repeat(r.stars)}</span>
              <span className="mut" style={{ display: 'block', fontSize: 11.5 }}>{r.product.name}</span>
              <span style={{ fontSize: 13, lineHeight: 1.4 }}>{r.text}</span>
            </span>
          </Go>
        )) : <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada ulasan.</p>}
      </div>

      <SectionHead label={`Penukaranmu di sini · ${myOrders.length}`} href="/player/wallet/voucher" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {myOrders.length ? myOrders.map((r, i) => (
          <Go key={r.code} href={'/player/wallet/voucher/' + r.code} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <Icon name="qr" size={18} />
            <span className="grow" style={{ minWidth: 0, fontSize: 13.5, fontWeight: 600 }}>{r.name}</span>
            <Pill tone={r.status === 'Siap diambil' ? 'warn' : 'ok'}>{r.status}</Pill>
          </Go>
        )) : <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada penukaran di toko ini. Pilih produk di atas.</p>}
      </div>
    </Screen>
  );
}
