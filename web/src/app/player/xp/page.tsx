'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, Screen } from '@/components/ui';
import { CATALOG, detail, fmt } from '@/lib/data';
import { useStore } from '@/lib/store';
import { xpHistory, type XpLine } from '../_data';
import { Bar, SectionHead } from '../_parts';

type Filter = 'Semua' | 'Masuk' | 'Keluar';

/** Where XP comes from, with the page that explains each source. */
const SOURCES = [
  { k: 'Kelas', test: (h: XpLine) => h.title.startsWith('Kelas') || h.href.includes('/bill/'), href: detail('class', 'shoot'), icon: 'calendar', rule: '3% dari harga kelas yang dibayar wali' },
  { k: 'Badge', test: (h: XpLine) => h.title.startsWith('Badge'), href: '/player/badge', icon: 'star', rule: '+500 XP per badge baru' },
  { k: 'Laga', test: (h: XpLine) => h.title.includes('Laga'), href: '/player/riwayat', icon: 'ball', rule: '+200 XP per laga dimainkan' },
  { k: 'Asesmen & bonus', test: (h: XpLine) => h.title.startsWith('Asesmen') || h.title.startsWith('Bonus'), href: '/player/statistik', icon: 'clip', rule: '+500 XP per asesmen coach, +1.000 XP Paspor terverifikasi' }
];

export default function PlayerXp() {
  const { state } = useStore();
  const [filter, setFilter] = useState<Filter>('Semua');
  const all = xpHistory(state);
  const list = all.filter((h) => filter === 'Semua' || (filter === 'Masuk' ? h.xp > 0 : h.xp < 0));
  const earned = all.filter((h) => h.xp > 0).reduce((s, h) => s + h.xp, 0);
  const spent = all.filter((h) => h.xp < 0).reduce((s, h) => s - h.xp, 0);
  const bySource = SOURCES.map((s) => ({ ...s, v: all.filter((h) => h.xp > 0 && s.test(h)).reduce((t, h) => t + h.xp, 0) }));
  const maxSource = Math.max(...bySource.map((s) => s.v), 1);
  const cheapest = Math.min(...CATALOG.map((c) => c.cost));

  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet" label="Kembali ke wallet" />
        <div className="grow"><span className="lbl">Wallet XP</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Riwayat XP</h1></div>
      </div>

      <div className="accent" style={{ borderRadius: 24, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em' }}>SALDO SEKARANG</span>
        <div style={{ fontSize: 40, fontWeight: 700, lineHeight: 1 }}>{fmt(state.xp)} XP</div>
        <div className="grid2">
          <button type="button" onClick={() => setFilter('Masuk')} style={{ background: 'rgba(255,255,255,0.2)', border: 0, borderRadius: 14, padding: 10, textAlign: 'left', color: 'inherit', cursor: 'pointer' }}>
            <div className="num" style={{ fontSize: 18, fontWeight: 600 }}>+{fmt(earned)}</div><div style={{ fontSize: 12 }}>masuk · lihat</div>
          </button>
          <button type="button" onClick={() => setFilter('Keluar')} style={{ background: 'rgba(255,255,255,0.2)', border: 0, borderRadius: 14, padding: 10, textAlign: 'left', color: 'inherit', cursor: 'pointer' }}>
            <div className="num" style={{ fontSize: 18, fontWeight: 600 }}>−{fmt(spent)}</div><div style={{ fontSize: 12 }}>keluar · lihat</div>
          </button>
        </div>
      </div>

      <SectionHead label="Sumber XP masuk" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 16px' }}>
        {bySource.map((s) => (
          <Go key={s.k} href={s.href} style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>{s.k} ↗</b><span className="num">{fmt(s.v)} XP</span></div>
            <Bar value={s.v / maxSource} color="#C94417" label={`${s.k} ${fmt(s.v)} XP`} />
          </Go>
        ))}
      </div>

      <SectionHead label={`Semua transaksi · ${list.length}`} />
      <div className="seg" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {(['Semua', 'Masuk', 'Keluar'] as const).map((f) => (
          <button key={f} type="button" className={f === filter ? 'on' : ''} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <div className="card" style={{ padding: '4px 16px' }}>
        {list.length ? list.map((h, i) => (
          <Go key={h.title + h.when + i} href={h.href} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span aria-hidden="true" style={{ width: 30, height: 30, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 600, background: h.xp > 0 ? '#E3F1E7' : 'rgba(17,17,17,0.06)', color: h.xp > 0 ? '#1E6B3A' : '#57524D' }}>{h.xp > 0 ? '+' : '−'}</span>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{h.when}</div>
            </div>
            <b className="num" style={{ fontSize: 14, color: h.xp > 0 ? '#1E6B3A' : '#111' }}>{h.xp > 0 ? '+' : '−'}{fmt(Math.abs(h.xp))}</b>
          </Go>
        )) : (
          <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada XP keluar. <Go href="/player/wallet#katalog" style={{ fontWeight: 600, color: '#111' }}>Lihat katalog tukar ↗</Go></p>
        )}
      </div>

      <SectionHead label={<span id="cara">Cara dapat XP</span>} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {SOURCES.map((s, i) => (
          <Go key={s.k} href={s.href} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={s.icon} size={16} /></span>
            <div className="grow" style={{ minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600 }}>{s.k}</div><div className="mut" style={{ fontSize: 12 }}>{s.rule}</div></div>
            <span aria-hidden="true">↗</span>
          </Go>
        ))}
      </div>

      <Go href="/player/wallet#katalog" className="ink" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span className="grow"><b style={{ fontSize: 14, display: 'block' }}>Tukar XP di katalog</b><span className="mut" style={{ fontSize: 12 }}>Barang termurah {fmt(cheapest)} XP. Saldo kamu {fmt(state.xp)} XP.</span></span>
        <span aria-hidden="true">↗</span>
      </Go>
    </Screen>
  );
}
