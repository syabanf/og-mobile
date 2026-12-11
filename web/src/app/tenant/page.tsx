'use client';

import { Avatar, CountUp, Go, Icon, Pill, Screen, Tilt } from '@/components/ui';
import { detail, fmt } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { BASE_REDEEMED, BASE_XP, SectionHead, WEEK, XP_TO_RP, stockOf, productHref } from './_parts';

const BASE_SHIP = 2;
const BASE_BOOTH = 2;

const TOP = [
  { id: 's', name: 'Kaos kaki grip OBL', cost: 8_000, seed: 64, n: 41 },
  { id: 'j', name: 'Jersey latihan OBL', cost: 45_000, seed: 18, n: 27 },
  { id: 'v20', name: 'Voucher diskon 20%', cost: 15_000, seed: 0, n: 18 }
];

const ACTIVITY = [
  { who: 'Bima S.', what: 'menukar Jersey latihan · L', xp: 45_000, when: '09.40' },
  { who: 'Dewi L.', what: 'memakai voucher diskon 20%', xp: 15_000, when: '08.15' },
  { who: 'Fajar N.', what: 'menukar 2 pasang kaos kaki grip', xp: 16_000, when: 'Kemarin' }
];

const SHORTCUTS = [
  { href: '/tenant/tukar', icon: 'qr', label: 'Scan kode' },
  { href: '/tenant/stok', icon: 'box', label: 'Atur stok' },
  { href: '/tenant/laporan', icon: 'chart', label: 'Laporan' }
] as const;

export default function TenantHome() {
  const { state } = useStore();
  const actions = useActions();
  const reminder = (state.items.tenantReminders ?? []).find((r) => r.key === 'booth-camp');
  const handed = state.redemptions.filter((r) => r.status === 'Diserahkan');
  const waiting = state.redemptions.filter((r) => r.status === 'Siap diambil').length;
  const handedXp = handed.reduce((sum, r) => sum + r.cost, 0);
  const xp = BASE_XP + handedXp;
  const booth = BASE_BOOTH + waiting;
  const week = WEEK.map(([d, , n], i) => [d, i === WEEK.length - 1 ? n + handed.length : n] as const);
  const peak = Math.max(...week.map(([, n]) => n));
  const weekTotal = week.reduce((sum, [, n]) => sum + n, 0);
  const feed: { who: string; what: string; xp: number; when: string; photo?: string; href: string }[] = [
    ...state.redemptions.map((r) => ({ who: 'Raka P.', what: `${r.status === 'Diserahkan' ? 'menerima' : 'membuat kode untuk'} ${r.name}`, xp: r.cost, when: r.status === 'Diserahkan' ? 'Baru saja' : 'Menunggu di booth', photo: '/img/av-raka.jpg', href: detail('redemption', r.code) })),
    ...ACTIVITY.map((a) => ({ ...a, href: '/tenant/laporan' }))
  ];

  return (
    <Screen role="tenant">
      <div className="row">
        <Go href="/akun" label="Profil mitra dan akun" className="row grow" style={{ minWidth: 0 }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: '#111111', color: '#ffffff', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>VIBE</div>
        <div className="grow">
          <h1 style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>Vibe Sportswear</h1>
          <div className="mut" style={{ fontSize: 13, fontWeight: 600 }}>Tenant · mitra marketplace XP</div>
        </div>
        </Go>
      </div>

      <Tilt className="ink sheen" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="lbl">Desember 2026</span>
        <div className="grid2" style={{ gap: 12 }}>
          <Go href="/tenant/laporan"><div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}><CountUp value={BASE_REDEEMED + handed.length} /></div><div style={{ fontSize: 12, color: '#BDB7B0' }}>penukaran XP ›</div></Go>
          <Go href="/tenant/laporan#produk"><div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}><CountUp value={Math.round(xp / 100_000) / 10} /> jt</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>XP diterima ›</div></Go>
        </div>
        {handed.length > 0 && (
          <Go href="/tenant/tukar" style={{ fontSize: 12, color: '#F7C9B3' }}>Hari ini: {handed.length} barang diserahkan · {fmt(handedXp)} XP ›</Go>
        )}
        <Go href="/tenant/laporan#payout" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 12 }}>
          <span><span style={{ fontSize: 12, color: '#BDB7B0' }}>Payout berikutnya · 31 Des</span><b className="num" style={{ display: 'block', fontSize: 20 }}>Rp<CountUp value={xp * XP_TO_RP} /></b></span>
          <span className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#F7C9B3' }}>Rekening ••21 ›</span>
        </Go>
      </Tilt>

      <Go href="/tenant/tukar" className="accent row" style={{ padding: '14px 16px' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#ffffff', color: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="qr" size={20} /></span>
        <span className="grow"><b style={{ display: 'block', fontSize: 16 }}>{BASE_SHIP + booth} pesanan perlu diproses</b><span style={{ fontSize: 13 }}>{BASE_SHIP} kirim, {booth} ambil di booth</span></span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
      </Go>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="lbl">Produk terlaris</span>
        <Go href="/tenant/katalog" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', padding: '8px 0' }}>KATALOG ↗</Go>
      </div>
      <div className="card" style={{ padding: '4px 16px' }}>
        {TOP.map((p, i) => (
          <Go key={p.name} href={productHref(p.id)} className="row" style={{ padding: '10px 0', borderBottom: i < TOP.length - 1 ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span style={{ fontSize: 18, fontWeight: 700, width: 20, color: '#A3350F' }}>{i + 1}</span>
            <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{p.name}</b><span className="mut" style={{ fontSize: 12 }}>{fmt(p.cost)} XP · {p.id === 'v20' ? 'kuota 100' : `stok ${stockOf(state, p.id, p.seed)}`}</span></span>
            <b style={{ fontSize: 14 }}>{p.n}×</b>
          </Go>
        ))}
      </div>
      <Go href={detail('event', 'CAMP-BDG-2026')} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <span><b style={{ display: 'block', fontSize: 15 }}>Booth di Youth Skills Camp</b><span className="mut" style={{ fontSize: 12 }}>Bandung · 20–22 Des · trial mitra</span></span>
        <Pill tone="ok">Terkonfirmasi</Pill>
      </Go>

      <div className="grid3">
        {SHORTCUTS.map((a) => {
          const inner = (
            <>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={a.icon} size={20} /></span>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>{a.label}</span>
            </>
          );
          const look = { padding: '14px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, borderRadius: 18 } as const;
          return <Go key={a.label} href={a.href} className="card" style={look}>{inner}</Go>;
        })}
      </div>

      <SectionHead lbl="Penukaran 7 hari terakhir" href="/tenant/laporan" action="LAPORAN ↗" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span><span className="num" style={{ fontSize: 26, fontWeight: 600 }}>{weekTotal}</span><span className="mut" style={{ fontSize: 13 }}> penukaran</span></span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#1E6B3A' }}>▲ 18% dari minggu lalu</span>
        </div>
        <div role="img" aria-label={`Penukaran per hari, total ${weekTotal} dalam 7 hari`} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, alignItems: 'end', height: 100 }}>
          {week.map(([d, n], i) => (
            <Go key={i} href={`/tenant/laporan?hari=${d}`} label={`${d}: ${n} penukaran`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
              <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{n}</span>
              <div className="grow-y" style={{ width: '100%', height: `${(n / peak) * 62}px`, borderRadius: 7, background: i === week.length - 1 ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
              <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{d}</span>
            </Go>
          ))}
        </div>
        <span className="mut" style={{ fontSize: 12 }}>Puncak di akhir pekan saat laga OBL. Sabtu 19 Des ada laga kandang Garuda Muda di GOR Cempaka Putih.</span>
      </div>

      <SectionHead lbl="Aktivitas terbaru" href="/tenant/notifikasi" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {feed.slice(0, 4).map((f, i) => (
          <Go key={f.who + f.what} href={f.href} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            {f.photo
              ? <Avatar src={f.photo} alt={f.who} size={36} />
              : <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: '50%', background: '#111111', color: '#ffffff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{f.who.slice(0, 1)}</span>}
            <span className="grow"><span style={{ display: 'block', fontSize: 13.5, lineHeight: 1.3 }}><b>{f.who}</b> {f.what}</span><span className="mut" style={{ fontSize: 11.5 }}>{f.when}</span></span>
            <b className="num" style={{ fontSize: 13, color: '#A3350F' }}>{fmt(f.xp)} XP</b>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Dari tim OBL" />
      <div className="ink" style={{ padding: 0, overflow: 'hidden' }}>
        <Go href={detail('event', 'CAMP-BDG-2026')} style={{ display: 'block' }}>
        <div style={{ position: 'relative', height: 120 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/gym.jpg" alt="GOR tempat booth Youth Skills Camp" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 70%', display: 'block' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,15,13,0.1), rgba(17,15,13,0.85))' }} />
          <span className="pill" style={{ position: 'absolute', left: 12, bottom: 12, background: '#C94417', color: '#ffffff' }}>Persiapan booth</span>
        </div>
        </Go>
        <div style={{ padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Go href="/tenant/stok"><b style={{ fontSize: 15, lineHeight: 1.3 }}>Camp Bandung diikuti 120 pemain U12 dan U15. Siapkan minimal 40 pasang kaos kaki grip. ›</b></Go>
          {reminder ? (
            <div className="row" style={{ gap: 10 }}>
              <span className="grow" style={{ fontSize: 13, color: '#8FD3A6' }}>Pengingat aktif · 18 Des 08.00</span>
              <button type="button" className="chip" onClick={() => actions.removeItem('tenantReminders', reminder.id, 'tenant', 'Pengingat stok booth')} style={{ height: 36 }}>Batalkan</button>
            </div>
          ) : (
            <button type="button" className="btn center" onClick={() => actions.addItem('tenantReminders', { key: 'booth-camp', title: 'Cek stok booth Camp Bandung', at: '18 Des 08.00' }, 'tenant', 'Pengingat stok booth')} style={{ height: 42, fontSize: 13 }}>Ingatkan saya 18 Des</button>
          )}
        </div>
      </div>
    </Screen>
  );
}
