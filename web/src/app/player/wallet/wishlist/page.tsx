'use client';

import { useState } from 'react';
import { BackLink, Go, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { fmt } from '@/lib/data';
import { catalog, useActions, useStore, type Item } from '@/lib/store';
import { WISHLIST } from '../../_data';
import { Bar, SectionHead } from '../../_parts';

export default function PlayerWishlist() {
  const { state } = useStore();
  const actions = useActions();
  const [removing, setRemoving] = useState<Item | null>(null);
  const all = catalog(state);
  const rows = (state.items[WISHLIST] ?? []).map((w) => ({ w, p: all.find((c) => c.id === w.productId) }));
  const total = rows.reduce((s, r) => s + (r.p?.cost ?? 0), 0);
  const ready = rows.filter((r) => r.p && r.p.cost <= state.xp && !state.catalogOff[r.p.id]).length;
  const suggestions = all.filter((c) => !state.catalogOff[c.id] && !rows.some((r) => r.p?.id === c.id));

  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet" label="Kembali ke wallet" />
        <div className="grow"><span className="lbl">Wallet XP</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Wishlist</h1></div>
      </div>

      <div className="ink grid3" style={{ padding: '14px 18px' }}>
        <Go href="#daftar"><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{rows.length}</div><div className="mut" style={{ fontSize: 11.5 }}>barang ↗</div></Go>
        <Go href="#daftar"><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{ready}</div><div className="mut" style={{ fontSize: 11.5 }}>bisa ditukar ↗</div></Go>
        <Go href="/player/xp"><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{fmt(total)}</div><div className="mut" style={{ fontSize: 11.5 }}>XP total ↗</div></Go>
      </div>

      <SectionHead label={<span id="daftar">Barang incaran</span>} />
      {rows.length ? (
        <>
          <div className="card" style={{ padding: '4px 16px' }}>
            {rows.map(({ w, p }, i) => (
              <SwipeRow key={w.id} right={{ label: 'Hapus', tone: 'danger', onAction: () => setRemoving(w) }} style={{ borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, borderRadius: 0, background: '#fff' }}>
                {p ? (
                  <Go href={'/player/wallet/tukar/' + p.id} style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 0' }}>
                    <div className="row">
                      <span style={{ width: 44, height: 44, borderRadius: 12, background: '#FBE3D8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10.5, fontWeight: 700, flex: 'none' }}>{p.tag}</span>
                      <span className="grow" style={{ minWidth: 0 }}><b style={{ fontSize: 14, display: 'block' }}>{p.name}</b><span className="mut" style={{ fontSize: 12 }}>{p.tenant} · {fmt(p.cost)} XP</span></span>
                      {state.catalogOff[p.id] ? <Pill>Tidak tersedia</Pill> : p.cost <= state.xp ? <Pill tone="ok">Bisa ditukar</Pill> : <Pill tone="warn">Kurang {fmt(p.cost - state.xp)}</Pill>}
                    </div>
                    <Bar value={state.xp / p.cost} color={p.cost <= state.xp ? '#1E6B3A' : '#C94417'} label={`Progres XP ke ${p.name}`} />
                  </Go>
                ) : <div className="mut" style={{ padding: '12px 0', fontSize: 13 }}>{String(w.name)} sudah tidak dijual.</div>}
              </SwipeRow>
            ))}
          </div>
          <SwipeHint text="Geser kiri untuk hapus dari wishlist" />
        </>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
          <b style={{ fontSize: 15 }}>Wishlist masih kosong</b>
          <p className="mut" style={{ fontSize: 13 }}>Ketuk ikon hati di halaman barang untuk menyimpan incaranmu.</p>
          <Go href="/player/wallet#katalog" className="btn center" style={{ height: 42 }}>Buka katalog</Go>
        </div>
      )}

      <SectionHead label="Mungkin kamu suka" more="KATALOG ↗" href="/player/wallet#katalog" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {suggestions.map((p) => (
          <Go key={p.id} href={'/player/wallet/tukar/' + p.id} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 150, padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ height: 64, borderRadius: 12, background: '#F4F2EF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{p.tag}</div>
            <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>{p.name}</span>
            <span className="num" style={{ fontSize: 12.5, fontWeight: 600, color: '#A3350F' }}>{fmt(p.cost)} XP</span>
          </Go>
        ))}
      </div>

      <Sheet open={removing !== null} onClose={() => setRemoving(null)} title="Hapus dari wishlist?"
        actions={<>
          <button type="button" className="btn center" onClick={() => { if (removing) actions.removeItem(WISHLIST, removing.id, 'player', `${String(removing.name)} dari wishlist`); setRemoving(null); }}>Ya, hapus</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setRemoving(null)}>Batal</button>
        </>}>
        <KV k="Barang" v={String(removing?.name ?? '')} />
        <p className="mut" style={{ fontSize: 13 }}>Kamu bisa menyimpannya lagi dari halaman barang.</p>
      </Sheet>
    </Screen>
  );
}
