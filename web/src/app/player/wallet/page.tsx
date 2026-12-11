'use client';

import { useState } from 'react';
import { CountUp, Go, Icon, Pill, Screen, Tilt } from '@/components/ui';
import { CATALOG, detail, fmt } from '@/lib/data';
import { catalog, useStore } from '@/lib/store';
import { WISHLIST, xpHistory } from '../_data';
import { Bar, Photo, SectionHead } from '../_parts';

const EARN = [
  { icon: 'calendar', k: 'Beli kelas', v: '3% dari harga kelas', href: detail('class', 'shoot') },
  { icon: 'ball', k: 'Main laga', v: '+200 XP per laga', href: '/player/jadwal' },
  { icon: 'star', k: 'Badge baru', v: '+500 XP per badge', href: '/player/badge' },
  { icon: 'clip', k: 'Asesmen coach', v: '+500 XP per asesmen', href: '/player/statistik' }
];

const PARTNERS = [
  { name: 'Vibe Sportswear', meta: 'Jersey, kaos kaki, tas · booth GOR Cempaka Putih', img: '/img/player.jpg', pos: 'center 70%', href: '/player/wallet/toko/vibe' },
  { name: 'Fueletics', meta: 'Minuman isotonik · booth setiap laga', img: '/img/game.jpg', pos: '80% 50%', href: '/player/wallet/toko/fueletics' },
  { name: 'OBL Academy', meta: 'Voucher kelas dan klinik', img: '/img/gym.jpg', pos: 'center', href: '/player/wallet/toko/obl' }
];

type Filter = 'Semua' | 'Masuk' | 'Keluar';

export default function PlayerWallet() {
  const { state } = useStore();
  const items = catalog(state).filter((it) => !state.catalogOff[it.id]);
  const seedIds = new Set(CATALOG.map((c) => c.id));
  const [filter, setFilter] = useState<Filter>('Semua');
  const all = xpHistory(state);
  const history = all.filter((h) => filter === 'Semua' || (filter === 'Masuk' ? h.xp > 0 : h.xp < 0)).slice(0, 5);
  const ready = state.redemptions.filter((r) => r.status === 'Siap diambil');
  const goal = items.find((it) => it.id === 'j');
  const earned = all.filter((h) => h.xp > 0).reduce((s, h) => s + h.xp, 0);
  const spent = all.filter((h) => h.xp < 0).reduce((s, h) => s - h.xp, 0);

  return (
    <Screen role="player">
      <div>
        <span className="lbl">Marketplace XP</span>
        <h1 style={{ marginTop: 2, fontSize: 34, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Wallet</h1>
      </div>

      <Tilt style={{ borderRadius: 24 }}>
      <Go href="/player/xp" className="accent sheen" style={{ borderRadius: 24, padding: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Saldo XP ↗</span>
        <div key={state.xp} className="pop" style={{ fontSize: 44, fontWeight: 700, lineHeight: 1 }}><CountUp value={state.xp} /> <span style={{ fontSize: 20 }}>XP</span></div>
        <div style={{ fontSize: 13, lineHeight: 1.35 }}>Masuk {fmt(earned)} XP, keluar {fmt(spent)} XP musim ini. Kelas yang dibeli mengembalikan 3% sebagai XP.</div>
      </Go>
      </Tilt>

      <div className="grid2">
      <Go href="/player/wallet/voucher" className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="qr" size={20} /></span>
        <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>Voucher saya</b><span className="mut" style={{ fontSize: 11.5 }}>{ready.length ? `${ready.length} siap diambil` : 'Belum ada aktif'}</span></span>
      </Go>
      <Go href="/player/wallet/wishlist" className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#FBE3D8', color: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', fontSize: 18 }}>♥</span>
        <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>Wishlist</b><span className="mut" style={{ fontSize: 11.5 }}>{(state.items[WISHLIST] ?? []).length} barang incaran</span></span>
      </Go>
      </div>

      <div id="katalog" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        <h2 className="lbl">Tukar XP · {items.length} barang</h2><span className="mut" style={{ fontSize: 12 }}>Ketuk barang untuk detail</span>
      </div>
      {items.length ? (
        <div className="grid2">
          {items.map((it, i) => {
            const pending = ready.find((r) => r.itemId === it.id);
            const short = it.cost - state.xp;
            return (
              <Go key={it.id} href={'/player/wallet/tukar/' + it.id} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ height: 40, borderRadius: 12, background: i % 3 === 0 ? '#FBE3D8' : '#F4F2EF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, letterSpacing: '0.08em' }}>{it.tag}</div>
                <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.15 }}>{it.name}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#A3350F' }}>{fmt(it.cost)} XP</div>
                <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {!seedIds.has(it.id) && <Pill tone="ink">Baru</Pill>}
                  {pending ? <Pill tone="ok">Voucher aktif</Pill> : short > 0 ? <Pill>Kurang {fmt(short)} XP</Pill> : <Pill tone="warn">Bisa ditukar</Pill>}
                </span>
              </Go>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ fontSize: 13 }}>Semua barang sedang dinonaktifkan mitra. Kumpulkan XP dulu, <Go href="/player/xp#cara" style={{ fontWeight: 600 }}>lihat cara dapat XP ↗</Go></div>
      )}

      {goal && (
        <Go href={'/player/wallet/tukar/' + goal.id} className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <span className="lbl">Target: {goal.name}</span>
            <span className="num" style={{ fontSize: 13 }}>{fmt(Math.min(state.xp, goal.cost))}/{fmt(goal.cost)}</span>
          </div>
          <Bar value={state.xp / goal.cost} color="#E5582B" track="rgba(255,255,255,0.12)" label={`Progres XP ke ${goal.name}`} />
          <div className="mut" style={{ fontSize: 12.5 }}>
            {state.xp >= goal.cost ? 'XP kamu sudah cukup. Tukar sebelum stok habis.' : `Kurang ${fmt(goal.cost - state.xp)} XP. Satu kelas 4 sesi Rp540.000 memberi 16.200 XP.`}
          </div>
        </Go>
      )}

      <SectionHead label="Riwayat XP" href="/player/xp" />
      <div className="seg" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {(['Semua', 'Masuk', 'Keluar'] as const).map((f) => (
          <button key={f} type="button" className={f === filter ? 'on' : ''} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <div className="card" style={{ padding: '4px 16px' }}>
        {history.map((h, i) => (
          <Go key={h.title + h.when + i} href={h.href} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span style={{ width: 30, height: 30, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 600, background: h.xp > 0 ? '#E3F1E7' : 'rgba(17,17,17,0.06)', color: h.xp > 0 ? '#1E6B3A' : '#57524D' }} aria-hidden="true">{h.xp > 0 ? '+' : '−'}</span>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{h.when}</div>
            </div>
            <b className="num" style={{ fontSize: 14, color: h.xp > 0 ? '#1E6B3A' : '#111' }}>{h.xp > 0 ? '+' : '−'}{fmt(Math.abs(h.xp))}</b>
          </Go>
        ))}
      </div>

      <SectionHead label="Cara dapat XP" href="/player/xp#cara" />
      <div className="grid2">
        {EARN.map((e) => (
          <Go key={e.k} href={e.href} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={e.icon} size={17} /></span>
            <b style={{ fontSize: 14 }}>{e.k}</b>
            <span className="mut" style={{ fontSize: 12 }}>{e.v}</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Mitra XP" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {PARTNERS.map((m) => (
          <Go key={m.name} href={m.href} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 210, padding: 0, overflow: 'hidden' }}>
            <Photo src={m.img} alt="" height={96} position={m.pos}>
              <span style={{ fontSize: 16, fontWeight: 700, textTransform: 'uppercase' }}>{m.name}</span>
            </Photo>
            <div className="mut" style={{ padding: '10px 14px 14px', fontSize: 12, lineHeight: 1.35 }}>{m.meta}</div>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
