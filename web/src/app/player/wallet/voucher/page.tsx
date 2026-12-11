'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { fmt } from '@/lib/data';
import { catalog, useStore } from '@/lib/store';
import { VOUCHER_VALID } from '../../_data';
import { SectionHead } from '../../_parts';

export default function PlayerVouchers() {
  const { state } = useStore();
  const [tab, setTab] = useState<'Aktif' | 'Sudah dipakai'>('Aktif');
  const router = useRouter();
  const active = state.redemptions.filter((r) => r.status === 'Siap diambil');
  const used = state.redemptions.filter((r) => r.status === 'Diserahkan');
  const list = tab === 'Aktif' ? active : used;
  const spent = state.redemptions.reduce((s, r) => s + r.cost, 0);

  return (
    <Screen role="player" tab="/player/wallet">
      <div className="row">
        <BackLink href="/player/wallet" label="Kembali ke wallet" />
        <div><span className="lbl">Wallet XP</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Voucher saya</h1></div>
      </div>

      <div className="ink grid3" style={{ padding: '14px 18px' }}>
        {[{ k: 'siap diambil', v: active.length, t: 'Aktif' as const }, { k: 'sudah dipakai', v: used.length, t: 'Sudah dipakai' as const }].map((m) => (
          <button key={m.k} type="button" onClick={() => setTab(m.t)} style={{ background: 'none', border: 0, color: 'inherit', textAlign: 'left', cursor: 'pointer', padding: 0 }}>
            <div className="num" style={{ fontSize: 24, fontWeight: 600 }}>{m.v}</div><div className="mut" style={{ fontSize: 12 }}>{m.k}</div>
          </button>
        ))}
        <Go href="/player/xp" style={{ display: 'block' }}><div className="num" style={{ fontSize: 24, fontWeight: 600 }}>{fmt(spent)}</div><div className="mut" style={{ fontSize: 12 }}>XP ditukar ↗</div></Go>
      </div>

      <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        {(['Aktif', 'Sudah dipakai'] as const).map((t) => (
          <button key={t} type="button" className={t === tab ? 'on' : ''} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {list.length ? (
        <div className="card" style={{ padding: '4px 16px' }}>
          {list.map((r, i) => (
            <SwipeRow key={r.code} left={{ label: 'Tampilkan QR', icon: 'qr', tone: 'warn', onAction: () => router.push('/player/wallet/voucher/' + r.code, { transitionTypes: ['nav-forward'] }) }}
              style={{ borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, borderRadius: 0, background: '#fff' }}>
            <Go href={'/player/wallet/voucher/' + r.code} className="row" style={{ padding: '12px 0' }}>
              <span style={{ width: 36, height: 36, borderRadius: 12, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="qr" size={18} /></span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{r.name}</div>
                <div className="mut" style={{ fontSize: 12 }}><span className="num">{r.code}</span> · −{fmt(r.cost)} XP</div>
              </div>
              <Pill tone={r.status === 'Siap diambil' ? 'warn' : 'ok'}>{r.status}</Pill>
            </Go>
            </SwipeRow>
          ))}
        </div>
      ) : null}
      {list.length > 0 && <SwipeHint text="Geser kanan untuk tampilkan QR" />}
      {list.length === 0 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <b style={{ fontSize: 15 }}>{tab === 'Aktif' ? 'Belum ada voucher aktif' : 'Belum ada voucher yang dipakai'}</b>
          <p className="mut" style={{ fontSize: 13 }}>{tab === 'Aktif' ? `Saldo kamu ${fmt(state.xp)} XP. Pilih barang di katalog untuk ditukar.` : 'Voucher pindah ke sini setelah petugas booth memindai QR-nya.'}</p>
          <Go href="/player/wallet#katalog" className="btn center" style={{ height: 42 }}>Buka katalog</Go>
        </div>
      )}

      <SectionHead label="Aturan voucher" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, lineHeight: 1.45 }}>
        <p>Voucher berlaku 30 hari. Penukaran musim ini berlaku sampai {VOUCHER_VALID}.</p>
        <p>Raka atau Ibu Sari bisa mengambil barang dengan menunjukkan QR dari aplikasi.</p>
        <Go href="/player/xp#cara" style={{ fontWeight: 600, fontSize: 12 }}>CARA DAPAT XP ↗</Go>
      </div>

      <SectionHead label="Bisa ditukar lagi" more="KATALOG ↗" href="/player/wallet#katalog" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {catalog(state).filter((c) => !state.catalogOff[c.id]).map((p) => (
          <Go key={p.id} href={'/player/wallet/tukar/' + p.id} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 150, padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ height: 60, borderRadius: 12, background: '#FBE3D8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{p.tag}</div>
            <span style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>{p.name}</span>
            <span className="num" style={{ fontSize: 12.5, fontWeight: 600, color: p.cost <= state.xp ? '#1E6B3A' : '#A3350F' }}>{fmt(p.cost)} XP</span>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
