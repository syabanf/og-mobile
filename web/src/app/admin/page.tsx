'use client';

import { CountUp, Go, Icon, Pill, Screen, Tilt } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { allRegistrations, useStore } from '@/lib/store';
import { activityHref, AdminHeader, Bar, Carousel, eventHref, queueHref, ROLE_LABEL, SectionHead } from './_parts';

const LINKS: [string, string, string, string][] = [
  ['Review pendaftaran', 'doc', '/admin/pendaftaran', 'Terima atau tolak'],
  ['Event & kuota', 'trophy', '/admin/event', 'Buka tutup pendaftaran'],
  ['Data pemain', 'users', '/admin/pemain', 'Cari pemain dan klub'],
  ['Pengumuman', 'megaphone', '/admin/konten', 'Ubah teks di app']
];

export default function AdminHome() {
  const { state } = useStore();
  const regs = allRegistrations(state);
  const count = (fn: (s: string) => boolean) => regs.filter((r) => fn(r.status)).length;
  const review = count((s) => s === 'Ditinjau OBL');
  const kpis: [string, number, string, string][] = [
    ['Menunggu izin wali', count((s) => s === 'Menunggu izin wali'), '#8E2F0C', 'izin'],
    ['Perlu review', review, '#111111', 'review'],
    ['Diterima', count((s) => s === 'Diterima'), '#1E6B3A', 'diterima'],
    ['Ditolak', count((s) => s.startsWith('Ditolak')), '#57524D', 'ditolak']
  ];

  const sources = Object.entries(
    regs.reduce<Record<string, number>>((acc, r) => {
      const src = r.form?.source ?? 'Tanpa sumber';
      acc[src] = (acc[src] ?? 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);
  const topSource = sources[0]?.[1] ?? 1;

  return (
    <Screen role="admin">
      <AdminHeader />
      <div><span className="lbl">Musim Perdana 2026/27</span><h1 className="h1" style={{ marginTop: 2 }}>Beranda admin</h1></div>

      <Tilt style={{ borderRadius: 22 }}>
      <Go href={review > 0 ? queueHref({ status: 'review' }) : '/admin/pendaftaran'} className="ink row" style={{ padding: 16, gap: 14 }}>
        <span className="num" style={{ fontSize: 44, fontWeight: 600, lineHeight: 1 }}><CountUp value={regs.length} /></span>
        <span className="grow">
          <span className="lbl">Total pendaftaran</span>
          <span style={{ display: 'block', fontSize: 13, color: '#D9D3CC', lineHeight: 1.35 }}>
            {review > 0 ? `${review} sudah lolos izin wali dan menunggu keputusanmu.` : 'Tidak ada yang menunggu keputusan.'}
          </span>
        </span>
        <span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span>
      </Go>
      </Tilt>

      <div className="grid2">
        {kpis.map(([label, n, color, key]) => (
          <Go key={label} href={queueHref({ status: key })} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="num" style={{ fontSize: 28, fontWeight: 600, color }}><CountUp value={n} /></span>
            <span className="mut" style={{ fontSize: 12.5, fontWeight: 600 }}>{label}</span>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Pendaftar per event" href="/admin/event" action="KELOLA ↗" />
      <Carousel label="Pendaftar per event">
        {EVENTS.map((e) => {
          const inApp = regs.filter((r) => r.code === e.code).length;
          const filled = e.filled + inApp;
          const open = state.eventOpen[e.code] ?? false;
          return (
            <Go key={e.code} href={eventHref(e.code)} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', width: '100%' }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local mockup photo */}
              <img src={e.img} alt="" style={{ width: '100%', height: 84, objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="row" style={{ alignItems: 'flex-start' }}>
                  <b className="grow" style={{ fontSize: 14, lineHeight: 1.25 }}>{e.title}</b>
                  <Pill tone={open ? 'ok' : 'muted'}>{open ? 'Dibuka' : 'Ditutup'}</Pill>
                </div>
                <Bar value={filled / e.quota} />
                <span className="mut num" style={{ fontSize: 12 }}>{filled}/{e.quota} kursi · {inApp} lewat app</span>
              </div>
            </Go>
          );
        })}
      </Carousel>

      <SectionHead lbl="Sumber pendaftar" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="mut" style={{ fontSize: 13 }}>Dari kolom &quot;Tahu OBL dari mana&quot; di formulir daftar.</span>
        {sources.map(([src, n]) => (
          <Go key={src} href={queueHref({ sumber: src })} label={`${n} pendaftar dari ${src}`} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>{src}</b><span className="num">{n} ↗</span></div>
            <Bar value={n / topSource} color="#111111" />
          </Go>
        ))}
      </div>

      <SectionHead lbl="Aktivitas terbaru" href="/admin/log" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {state.activity.slice(0, 5).map((a, i) => (
          <Go key={a.at + a.text + i} href={activityHref(state, a)} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, lineHeight: 1.35 }}>{a.text}</span>
              <span className="mut" style={{ fontSize: 12 }}>{ROLE_LABEL[a.role]} · {a.at}</span>
            </span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
      </div>

      <SectionHead lbl="Pintasan" />
      <div className="grid2">
        {LINKS.map(([title, icon, href, sub]) => (
          <Go key={href} href={href} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ width: 36, height: 36, borderRadius: 12, background: '#111111', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={18} /></span>
            <b style={{ fontSize: 14 }}>{title}</b>
            <span className="mut" style={{ fontSize: 12 }}>{sub}</span>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
