'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bars, Columns } from '@/components/charts';
import { Table } from '@/components/Table';
import { Card, Icon, Kpis, RowLink, type Kpi } from '@/components/ui';
import { OWN_CLUB, ROLES } from '@/lib/access';
import { COLLS, todos } from '@/lib/collections';
import { TODAY, addDays, daysTo, find, fmt, listHref, rowHref, rowsOf, rp, tgl } from '@/lib/format';
import { GATES, gateDone } from '@/lib/gates';
import { activeRegs, countBy, days, seatsTaken, standings, sum } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { num, text, type Data, type Row } from '@/lib/types';

export default function Overview() {
  const { role, data, all, state } = useStore();
  const queue = todos(data, role);
  const total = queue.reduce((n, t) => n + t.n, 0);
  const kpis = { admin: adminKpis, finance: financeKpis, klub: clubKpis, tenant: tenantKpis }[role](data);
  const nextGames = rowsOf(data, 'games').filter((g) => g.status === 'Terjadwal' && (role !== 'klub' || g.home === OWN_CLUB || g.away === OWN_CLUB)).slice(0, 4);
  return (
    <div className="stack">
      <div className="row wrap" style={{ alignItems: 'flex-end' }}>
        <div className="grow"><span className="lbl">{ROLES[role].label} · {tgl(TODAY)}</span><h1 style={{ marginTop: 4 }}>{total ? `${total} hal menunggu tindakan` : 'Semua sudah diproses'}</h1></div>
        {role !== 'tenant' && <Link className="btn" href="/laporan">Buka laporan</Link>}
      </div>
      <Kpis items={kpis} />
      <div className="grid split">
        <div className="c8 stack">
          {role === 'admin' && <Signups data={data} />}
          {role === 'finance' && <FinanceCharts data={data} />}
          {role === 'klub' && <ClubCharts data={data} all={all} />}
          {(role === 'tenant' || role === 'finance') && <Redeemed data={data} />}
          {role === 'admin' && <SeatCards data={data} />}
          {role === 'admin' && <Card title="Pendaftaran terbaru" more={{ href: '/registrations' }}><Table coll="registrations" rows={data.registrations.slice(0, 6)} data={data} all={all} columns={['name', 'event', 'submitted', 'status']} /></Card>}
          {role === 'tenant' && <Card title="Penukaran terbaru" more={{ href: '/redemptions' }}><Table coll="redemptions" rows={data.redemptions.slice(0, 8)} data={data} all={all} /></Card>}
        </div>
        <div className="c4 stack aside">
          <Card title="Perlu tindakan" className="ink">
            {queue.length ? queue.map((t) => <Link key={t.coll + t.value} className="item" href={listHref(t.coll, { [t.key]: t.value })}><span className="num" style={{ fontSize: 22, fontWeight: 600, minWidth: 40 }}>{t.n}</span><span className="grow">{t.title}</span><Icon name="chevron" size={17} /></Link>) : <p className="mut">Tidak ada yang tertunda.</p>}
          </Card>
          {nextGames.length > 0 && <Card title="Laga berikutnya" more={{ href: listHref('games', { status: 'Terjadwal' }) }}>{nextGames.map((g) => <RowLink key={g.id} coll="games" row={{ ...g, status: undefined }} all={all} keys={['date', 'time', 'venue']} />)}</Card>}
          {(role === 'admin' || role === 'finance') && <Card title="Kesiapan rilis" more={{ href: '/rilis', label: 'Buka gate' }}><Bars items={GATES.map((g) => ({ label: `${g.id} · ${tgl(g.date)}`, value: gateDone(state.gates, g.id), max: g.items.length, href: `/rilis#${g.id}` }))} /></Card>}
          {role === 'tenant' && <Card title="Stok terhadap stok ideal" more={{ href: '/products' }}><Bars items={rowsOf(data, 'products').map((p) => ({ label: text(p.name), value: num(p.stock), max: num(p.target), href: rowHref('products', p.id) }))} /></Card>}
        </div>
      </div>
    </div>
  );
}

function adminKpis(d: Data): Kpi[] {
  const regs = rowsOf(d, 'registrations');
  const n = (s: string) => regs.filter((r) => r.status === s).length;
  const today = regs.filter((r) => r.submitted === TODAY).length;
  const decided = n('Diterima') + n('Ditolak OBL');
  return [
    { label: 'Pendaftar aktif', value: fmt(activeRegs(d).length), note: `${today} masuk hari ini`, href: listHref('registrations', { status: 'Diterima,Ditinjau OBL,Menunggu izin wali' }) },
    { label: 'Menunggu review', value: fmt(n('Ditinjau OBL')), note: 'Siap diputuskan', href: listHref('registrations', { status: 'Ditinjau OBL' }) },
    { label: 'Menunggu wali', value: fmt(n('Menunggu izin wali')), note: 'Izin belum diberikan', href: listHref('registrations', { status: 'Menunggu izin wali' }) },
    { label: 'Diterima', value: fmt(n('Diterima')), note: decided ? `${Math.round((n('Diterima') / decided) * 100)}% dari yang diputuskan` : undefined, href: listHref('registrations', { status: 'Diterima' }) },
    { label: 'Event dibuka', value: fmt(rowsOf(d, 'events').filter((e) => e.status === 'Dibuka').length), note: `dari ${rowsOf(d, 'events').length} event`, href: listHref('events', { status: 'Dibuka' }) }
  ];
}
function financeKpis(d: Data): Kpi[] {
  const b = rowsOf(d, 'bookings');
  const paid = b.filter((x) => x.status === 'Lunas');
  const refund = b.filter((x) => x.status === 'Refund diminta');
  const off = b.filter((x) => x.recon === 'Selisih');
  const next = rowsOf(d, 'payouts').find((p) => p.status === 'Dijadwalkan');
  return [
    { label: 'Booking lunas', value: rp(sum(paid, 'amount')), note: `${paid.length} booking`, href: listHref('bookings', { status: 'Lunas' }) },
    { label: 'Refund diminta', value: rp(sum(refund, 'amount')), note: `${refund.length} booking`, href: listHref('bookings', { status: 'Refund diminta' }) },
    { label: 'Dana belum cocok', value: rp(sum(off, 'amount')), note: `${off.length} booking`, href: listHref('bookings', { recon: 'Selisih' }) },
    { label: 'Payout berikutnya', value: next ? rp(num(next.xp)) : '–', note: next ? `${text(next.tenant)}, ${tgl(next.date)}` : 'Tidak ada jadwal', href: next ? rowHref('payouts', next.id) : '/payouts' }
  ];
}
function clubKpis(d: Data): Kpi[] {
  const dues = rowsOf(d, 'dues');
  const paid = dues.filter((x) => x.status === 'Lunas');
  const table = standings(d);
  const s = table.find((x) => x.club === OWN_CLUB)!;
  const passed = d.players.filter((p) => p.skill === 'Lulus').length;
  return [
    { label: 'Posisi klasemen', value: `${table.indexOf(s) + 1}`, note: `${s.win} menang, ${s.loss} kalah`, href: '/laporan?tab=kompetisi' },
    { label: 'Skuad lulus cek skill', value: `${passed}/${d.players.length}`, note: `Kunci skuad 15 Des, ${daysTo('2026-12-15')} hari lagi`, href: listHref('players', { skill: 'Lulus' }) },
    { label: 'Iuran Desember masuk', value: rp(sum(paid, 'amount')), note: `${paid.length} dari ${dues.length} anggota`, href: listHref('dues', { status: 'Lunas' }) },
    { label: 'Honor coach per bulan', value: rp(sum(d.contracts.filter((c) => c.status === 'Aktif' || c.status === 'Segera berakhir'), 'fee')), note: 'Kontrak yang berjalan', href: '/contracts' }
  ];
}
function tenantKpis(d: Data): Kpi[] {
  const r = rowsOf(d, 'redemptions').filter((x) => x.status !== 'Dibatalkan');
  const today = r.filter((x) => x.status === 'Siap diambil');
  return [
    { label: 'Penukaran Desember', value: fmt(r.length), note: `${fmt(sum(r, 'xp'))} XP`, href: listHref('redemptions', { status: 'Siap diambil,Diserahkan' }) },
    { label: 'Siap diserahkan', value: fmt(today.length), href: listHref('redemptions', { status: 'Siap diambil' }) },
    { label: 'Estimasi payout', value: rp(sum(r, 'xp')), note: 'Dibayar 31 Des 2026', href: '/payouts' },
    { label: 'Produk aktif', value: fmt(d.products.filter((p) => p.status === 'Aktif').length), note: `dari ${d.products.length} produk`, href: listHref('products', { status: 'Aktif' }) }
  ];
}

function Signups({ data }: { data: Data }) {
  const [event, setEvent] = useState('');
  const regs = rowsOf(data, 'registrations').filter((r) => !event || r.event === event);
  const span = days(addDays(TODAY, -27), TODAY);
  const inSpan = regs.filter((r) => text(r.submitted) >= span[0]).length;
  return (
    <Card title={`Pendaftar per hari: ${inSpan} dalam 28 hari`} more={{ href: listHref('registrations', event ? { event } : {}) }}>
      <div className="pills" role="group" aria-label="Event">
        {[{ id: '', title: 'Semua event' } as Row, ...data.events.filter((e) => e.status === 'Dibuka')].map((e) => <button key={e.id} type="button" className={`pill ${event === e.id ? 'on' : ''}`} aria-pressed={event === e.id} onClick={() => setEvent(e.id)}>{e.id ? `${text(e.kind)} ${text(e.city)}` : text(e.title)}</button>)}
      </div>
      <Columns unit="pendaftar" every={3} points={span.map((d) => ({ label: tgl(d, false), full: tgl(d), value: regs.filter((r) => r.submitted === d).length, href: listHref('registrations', { submitted: d, ...(event && { event }) }) }))} />
    </Card>
  );
}
function SeatCards({ data }: { data: Data }) {
  return (
    <div className="grid even">
      <Card title="Kursi per event" className="c6" more={{ href: '/events', label: 'Kelola event' }}><Bars items={data.events.map((e) => ({ label: text(e.title), value: activeRegs(data, e.id).length, max: num(e.quota), href: rowHref('events', e.id) }))} /></Card>
      <Card title="Sumber pendaftar" className="c6" more={{ href: '/campaigns', label: 'Kelola kampanye' }}><Bars items={countBy(rowsOf(data, 'registrations'), 'source').map(([id, n]) => ({ label: text(find(data, 'campaigns', id)?.name) || 'Tanpa sumber', value: n, href: id ? rowHref('campaigns', id) : '/registrations' }))} /></Card>
    </div>
  );
}
function FinanceCharts({ data }: { data: Data }) {
  return (
    <div className="grid even">
      <Card title="Booking lunas per kelas" className="c6"><Bars show={rp} items={data.classes.map((c) => ({ label: text(c.title), value: sum(rowsOf(data, 'bookings').filter((b) => b.class === c.id && b.status === 'Lunas'), 'amount'), href: listHref('bookings', { class: c.id, status: 'Lunas' }) }))} /></Card>
      <Card title="Status booking" className="c6" more={{ href: '/bookings' }}><Bars items={COLLS.bookings.fields.find((f) => f.key === 'status')!.options!.map((s) => ({ label: s, value: data.bookings.filter((b) => b.status === s).length, href: listHref('bookings', { status: s }) }))} /></Card>
    </div>
  );
}
function Redeemed({ data }: { data: Data }) {
  return (
    <Card title="Penukaran per hari, Desember" more={{ href: '/redemptions' }}>
      <Columns unit="penukaran" every={2} points={days('2026-12-01', TODAY).map((d) => ({ label: tgl(d, false), full: tgl(d), value: rowsOf(data, 'redemptions').filter((r) => r.date === d && r.status !== 'Dibatalkan').length, href: listHref('redemptions', { date: d }) }))} />
      <Bars items={countBy(rowsOf(data, 'redemptions').filter((r) => r.status !== 'Dibatalkan'), 'product').map(([id, n]) => ({ label: text(find(data, 'products', id)?.name), value: n, note: 'kali', href: listHref('redemptions', { product: id }) }))} />
    </Card>
  );
}
function ClubCharts({ data, all }: { data: Data; all: Data }) {
  const played = data.games.filter((g) => g.status !== 'Terjadwal' && (g.home === OWN_CLUB || g.away === OWN_CLUB));
  return (
    <div className="grid even">
      <Card title="Skor Garuda Muda BC per laga" className="c6"><Bars items={played.map((g) => { const home = g.home === OWN_CLUB; const [us, them] = home ? [g.hs, g.as] : [g.as, g.hs]; return { label: `vs ${text(find(data, 'clubs', home ? g.away : g.home)?.name)}`, value: num(us), note: `lawan ${num(them)}`, href: rowHref('games', g.id) }; })} /></Card>
      <Card title="Kelas coach kita" className="c6" more={{ href: '/classes' }}><Bars items={data.classes.map((c) => ({ label: text(c.title), value: seatsTaken(all, c.id), max: num(c.seats), href: rowHref('classes', c.id) }))} /></Card>
      <Card title="Iuran belum dibayar" className="c6" more={{ href: listHref('dues', { status: 'Belum bayar' }) }}>{data.dues.filter((x) => x.status !== 'Lunas').slice(0, 5).map((x) => <RowLink key={x.id} coll="dues" row={x} all={data} keys={['team', 'amount', 'due']} />)}</Card>
      <Card title="Kontrak coach" className="c6" more={{ href: '/contracts' }}>{data.contracts.map((x) => <RowLink key={x.id} coll="contracts" row={x} all={data} keys={['end', 'fee']} />)}</Card>
    </div>
  );
}
