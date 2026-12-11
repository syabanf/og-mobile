'use client';

import { useRouter } from 'next/navigation';
import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { detail, fmt } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { PRODUCT_NAME, STOCK, SectionHead, addedProducts, stockOf, productHref } from '../_parts';

type Note = { icon: string; title: string; sub: string; href: string; tone?: 'ok' | 'warn' | 'muted'; tag?: string };

function NoteRow({ n, first }: { n: Note; first: boolean }) {
  const { state } = useStore();
  const actions = useActions();
  const router = useRouter();
  const read = (state.items.tenantRead ?? []).find((r) => r.key === n.title);
  return (
    <SwipeRow
      left={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => router.push(n.href) }}
      right={read
        ? { label: 'Belum dibaca', icon: 'bell', tone: 'warn', onAction: () => actions.removeItem('tenantRead', read.id, 'tenant', 'Tanda dibaca') }
        : { label: 'Dibaca', icon: 'check', tone: 'ok', onAction: () => actions.addItem('tenantRead', { key: n.title }, 'tenant', 'Tanda dibaca') }}
      style={{ background: '#ffffff', borderTop: first ? undefined : '1px solid rgba(17,17,17,0.08)' }}
    >
      <Go href={n.href} className="row" style={{ padding: '12px 0', opacity: read ? 0.55 : 1 }}>
        <span style={{ width: 38, height: 38, borderRadius: 12, background: read ? 'rgba(17,17,17,0.04)' : '#FBE3D8', color: read ? '#57524D' : '#8E2F0C', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={n.icon} size={18} /></span>
        <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14, lineHeight: 1.3 }}>{n.title}</b><span className="mut" style={{ fontSize: 12 }}>{n.sub}</span></span>
        {n.tag ? <Pill tone={n.tone}>{n.tag}</Pill> : <Icon name="chevron" size={16} />}
      </Go>
    </SwipeRow>
  );
}

export default function TenantNotifikasi() {
  const { state } = useStore();
  const waiting = state.redemptions.filter((r) => r.status === 'Siap diambil');
  const handed = state.redemptions.filter((r) => r.status === 'Diserahkan');
  const lowStock = STOCK.map((s) => ({ ...s, left: stockOf(state, s.id, s.left) })).filter((s) => s.left / s.target < 0.4);
  const offIds = Object.keys(state.catalogOff).filter((id) => state.catalogOff[id]);
  const added = addedProducts(state);
  const reminders = state.items.tenantReminders ?? [];
  const activity = state.activity.filter((a) => a.role === 'tenant' || (a.role === 'player' && a.text.includes('menukar'))).slice(0, 6);

  const todo: Note[] = [
    ...waiting.map((r) => ({ icon: 'qr', title: `${r.name} menunggu di booth`, sub: `Raka P. · kode ${r.code} · ${fmt(r.cost)} XP`, href: '/tenant/tukar', tone: 'warn' as const, tag: 'Serahkan' })),
    ...lowStock.map((s) => ({ icon: 'box', title: s.left === 0 ? `${s.name} habis` : `Stok ${s.name} tinggal ${s.left}`, sub: `Target ${s.target} unit`, href: '/tenant/stok', tone: 'warn' as const, tag: 'Isi ulang' })),
    { icon: 'doc', title: 'Hoodie OBL musim perdana ditinjau OBL', sub: 'Diajukan 10 Des · hasil paling lambat 14 Des', href: '/tenant/katalog', tone: 'muted', tag: 'Proses' }
  ];

  const catalog: Note[] = [
    ...added.map((p) => ({ icon: 'star', title: `${p.name} tampil di Wallet`, sub: `${fmt(p.cost)} XP · stok ${p.stock}`, href: productHref(p.id), tone: 'ok' as const, tag: 'Baru' })),
    ...offIds.map((id) => ({ icon: 'lock', title: `${PRODUCT_NAME[id] ?? added.find((p) => p.id === id)?.name ?? id} nonaktif`, sub: 'Tidak terlihat oleh pemain', href: '/tenant/katalog', tone: 'muted' as const, tag: 'Nonaktif' }))
  ];

  return (
    <Screen role="tenant" tab="/tenant">
      <div className="row"><BackLink href="/tenant" /><div className="grow"><span className="lbl">Vibe Sportswear</span><h1 className="h1" style={{ fontSize: 28 }}>Notifikasi</h1></div></div>

      <div className="ink grid3" style={{ padding: '16px 18px' }}>
        <Go href="/tenant/tukar"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{waiting.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>kode menunggu ›</div></Go>
        <Go href="/tenant/stok"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{lowStock.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>stok menipis ›</div></Go>
        <Go href="/tenant/laporan?hari=Jum"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{handed.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>diserahkan sesi ini ›</div></Go>
      </div>

      <SectionHead lbl="Perlu tindakan" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {todo.map((n, i) => <NoteRow key={n.title} n={n} first={i === 0} />)}
      </div>
      <SwipeHint text="Geser kanan untuk buka, geser kiri untuk tandai dibaca" />

      <SectionHead lbl="Katalog" href="/tenant/katalog" action="KATALOG ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {catalog.map((n, i) => <NoteRow key={n.title} n={n} first={i === 0} />)}
        {catalog.length === 0 && (
          <Go href="/tenant/katalog" className="row" style={{ padding: '12px 0' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>Semua produk aktif. Tambah produk baru dari Katalog.</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </div>

      <SectionHead lbl="Penukaran" href="/tenant/tukar" action="TUKAR ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {state.redemptions.map((r, i) => (
          <NoteRow key={r.code} first={i === 0} n={{ icon: r.status === 'Diserahkan' ? 'check' : 'qr', title: `${r.name} · ${r.code}`, sub: `Raka P. · ${fmt(r.cost)} XP`, href: detail('redemption', r.code), tone: r.status === 'Diserahkan' ? 'ok' : 'warn', tag: r.status }} />
        ))}
        {state.redemptions.length === 0 && (
          <Go href="/tenant/tukar" className="row" style={{ padding: '12px 0' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>Belum ada kode dari pemain di sesi ini. Buka Tukar saat pemain datang ke booth.</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </div>

      <SectionHead lbl="Jadwal dan pengingat" />
      <div className="card" style={{ padding: '4px 16px' }}>
        <NoteRow first n={{ icon: 'calendar', title: 'Booth Youth Skills Camp Bandung', sub: '20–22 Des · GOR Pajajaran', href: detail('event', 'CAMP-BDG-2026'), tone: 'ok', tag: 'Terkonfirmasi' }} />
        <NoteRow first={false} n={{ icon: 'wallet', title: 'Payout Desember dijadwalkan 31 Des', sub: 'Rekening ••21', href: '/tenant/laporan#payout' }} />
        {reminders.map((r) => <NoteRow key={r.id} first={false} n={{ icon: 'bell', title: String(r.title), sub: String(r.at), href: '/tenant', tone: 'warn', tag: 'Pengingat' }} />)}
      </div>

      <SectionHead lbl="Aktivitas" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {activity.map((a, i) => {
          const code = state.redemptions.find((r) => a.text.includes(r.code))?.code;
          return (
            <Go key={a.at + a.text} href={code ? detail('redemption', code) : '/tenant/laporan'} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <span className="grow" style={{ minWidth: 0 }}><span style={{ display: 'block', fontSize: 13.5, lineHeight: 1.35 }}>{a.text}</span><span className="mut num" style={{ fontSize: 11.5 }}>{a.at}</span></span>
              <Icon name="chevron" size={16} />
            </Go>
          );
        })}
        {activity.length === 0 && (
          <Go href="/tenant/katalog" className="row" style={{ padding: '12px 0' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>Belum ada aktivitas mitra. Mulai dengan menambah produk di Katalog.</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </div>
    </Screen>
  );
}
