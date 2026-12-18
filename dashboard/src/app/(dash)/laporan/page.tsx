'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Bars, Columns } from '@/components/charts';
import { NoAccess } from '@/components/notices';
import { Card, Cell, Empty } from '@/components/ui';
import { replaceUrl } from '@/lib/base';
import { COLLS, fieldOf } from '@/lib/collections';
import { TODAY, addDays, dec, fmt, listHref, rowHref, rowsOf, rp, tgl } from '@/lib/format';
import { canOpen } from '@/lib/nav';
import { averages, countBy, days, seatsTaken, standings, sum } from '@/lib/stats';
import { useStore } from '@/lib/store';
import { num, text, type Data } from '@/lib/types';

const TABS = [
  { id: 'pendaftaran', label: 'Pendaftaran', needs: 'registrations', View: Registrations },
  { id: 'kompetisi', label: 'Kompetisi', needs: 'games', View: Competition },
  { id: 'pembinaan', label: 'Pembinaan', needs: 'assessments', View: Development },
  { id: 'keuangan', label: 'Keuangan', needs: 'bookings', View: Money }
];
const go = (tab: string) => replaceUrl(`/laporan?tab=${tab}`);

export default function Reports() {
  const { data, role } = useStore();
  const asked = useSearchParams().get('tab');
  if (!canOpen(role, '/laporan')) return <NoAccess />;
  const tabs = TABS.filter((t) => data[t.needs]);
  const tab = tabs.find((t) => t.id === asked) ?? tabs[0];
  return (
    <div className="stack">
      <h1>Laporan</h1>
      {tabs.length > 1 && <div className="pills" role="group" aria-label="Jenis laporan">{tabs.map((t) => <button key={t.id} type="button" className={`pill ${t === tab ? 'on' : ''}`} aria-pressed={t === tab} onClick={() => go(t.id)}>{t.label}</button>)}</div>}
      <tab.View data={data} />
    </div>
  );
}

function Registrations({ data }: { data: Data }) {
  const [from, setFrom] = useState('2026-11-16');
  const [to, setTo] = useState(TODAY);
  const regs = data.registrations.filter((r) => text(r.submitted) >= from && text(r.submitted) <= to);
  const accepted = regs.filter((r) => r.status === 'Diterima');
  const by = (key: string, rows = regs, limit = 8) => countBy(rows, key).slice(0, limit).map(([v, n]) => ({ label: v || 'Kosong', value: n, href: listHref('registrations', { [key]: v }) }));
  const span = from && to && from <= to ? days(from, to).slice(-60) : [];
  return (
    <div className="stack">
      <div className="row wrap">
        <label className="row sm">Dari<input className="in slim" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="row sm">Sampai<input className="in slim" type="date" value={to} min={from} max={TODAY} onChange={(e) => setTo(e.target.value)} /></label>
        {[7, 14, 28].map((n) => <button key={n} type="button" className="pill" onClick={() => { setTo(TODAY); setFrom(addDays(TODAY, 1 - n)); }}>{n} hari</button>)}
        <span className="mut sm"><span className="num">{regs.length}</span> pendaftar, <span className="num">{accepted.length}</span> diterima</span>
      </div>
      {regs.length === 0 ? <Card><Empty title="Tidak ada pendaftar di rentang ini"><span className="mut">Pilih tanggal yang lebih lebar.</span></Empty></Card> : <>
        <Card title="Pendaftar per hari"><Columns unit="pendaftar" every={Math.max(1, Math.ceil(span.length / 10))} points={span.map((d) => ({ label: tgl(d, false), full: tgl(d), value: regs.filter((r) => r.submitted === d).length, href: listHref('registrations', { submitted: d }) }))} /></Card>
        <Card title="Kampanye, dari klik ke diterima" more={{ href: '/campaigns', label: 'Kelola kampanye' }}>
          <div className="table"><table className="cards"><thead><tr><th>Kampanye</th><th className="r">Klik (total)</th><th className="r">Mendaftar</th><th className="r">Diterima</th><th className="r">Diterima dari pendaftar</th></tr></thead><tbody>
            {data.campaigns.map((c) => { const mine = regs.filter((r) => r.source === c.id); const ok = mine.filter((r) => r.status === 'Diterima').length; return <tr key={c.id}><td className="main"><Link className="t" href={rowHref('campaigns', c.id)}>{text(c.name)}</Link></td><td className="r num" data-l="Klik (total)">{fmt(num(c.clicks))}</td><td className="r num" data-l="Mendaftar"><Link href={listHref('registrations', { source: c.id })}>{mine.length}</Link></td><td className="r num" data-l="Diterima"><Link href={listHref('registrations', { source: c.id, status: 'Diterima' })}>{ok}</Link></td><td className="r num" data-l="Diterima dari pendaftar">{mine.length ? Math.round((ok / mine.length) * 100) : 0}%</td></tr>; })}
          </tbody></table></div>
        </Card>
        <div className="grid even">
          <Card title="Sekolah terbanyak" className="c4"><Bars items={by('school')} /></Card>
          <Card title="Posisi" className="c4"><Bars items={by('position')} /></Card>
          <Card title="Ukuran jersey pemain diterima" className="c4"><Bars items={['S', 'M', 'L', 'XL'].map((s) => ({ label: s, value: accepted.filter((r) => r.size === s).length, href: listHref('registrations', { size: s, status: 'Diterima' }) }))} /></Card>
        </div>
      </>}
    </div>
  );
}

function Competition({ data }: { data: Data }) {
  const [verified, setVerified] = useState(false);
  const table = standings(data, verified);
  const pending = data.games.filter((g) => g.status === 'Menunggu verifikasi').length;
  const { all } = useStore();
  const scorer = fieldOf('lines', 'player')!;
  const leaders = averages(data).slice(0, 7);
  return (
    <div className="grid even">
      <Card title="Klasemen U15 Jakarta" className="c7">
        <div className="row wrap" style={{ marginBottom: 12 }}>
          <button type="button" className={`pill ${verified ? '' : 'on'}`} aria-pressed={!verified} onClick={() => setVerified(false)}>Semua hasil</button><button type="button" className={`pill ${verified ? 'on' : ''}`} aria-pressed={verified} onClick={() => setVerified(true)}>Terverifikasi saja</button>
          {pending > 0 && <Link className="more" href={listHref('games', { status: 'Menunggu verifikasi' })}>{pending} laga belum diverifikasi</Link>}
        </div>
        <div className="table"><table><thead><tr><th>Klub</th><th className="r">Main</th><th className="r">M–K</th><th className="r">Selisih</th><th className="r">Poin</th></tr></thead><tbody>
          {table.map((s, i) => <tr key={s.club}><td><span className="num mut" style={{ display: 'inline-block', width: 26 }}>{i + 1}</span><Link className="t" href={rowHref('clubs', s.club)}>{text(data.clubs.find((c) => c.id === s.club)?.name)}</Link></td><td className="r num">{s.played}</td><td className="r num">{s.win}–{s.loss}</td><td className="r num">{s.pf - s.pa > 0 ? '+' : ''}{s.pf - s.pa}</td><td className="r num"><b>{s.pts}</b></td></tr>)}
        </tbody></table></div>
      </Card>
      <Card title="Pencetak poin teratas" className="c5">
        <p className="mut sm" style={{ marginBottom: 10 }}>Rata-rata dari {new Set(data.lines.map((l) => l.game)).size} laga yang punya box score.</p>
        {leaders.map((l, i) => <div key={l.player} className="item"><span className="num mut" style={{ width: 22 }}>{i + 1}</span><b className="grow"><Cell f={scorer} row={{ id: l.player, player: l.player }} data={data} all={all} /></b><span className="mut sm">{l.games} laga</span><Link className="num" href={listHref('lines', { player: l.player })}>{dec(l.pts)}</Link></div>)}
      </Card>
    </div>
  );
}

function Development({ data }: { data: Data }) {
  const { all } = useStore();
  const skills = COLLS.assessments.fields.filter((f) => f.type === 'number');
  const rows = data.assessments;
  return (
    <div className="grid even">
      <Card title="Kursi kelas" className="c6" more={{ href: '/classes' }}><Bars items={data.classes.map((c) => ({ label: text(c.title), value: seatsTaken(all, c.id), max: num(c.seats), href: rowHref('classes', c.id) }))} /></Card>
      <Card title={`Rata-rata asesmen, ${rows.length} pemain`} className="c6" more={{ href: '/assessments' }}><Bars show={(n) => dec(n)} items={skills.map((f) => ({ label: f.label, value: rows.length ? sum(rows, f.key) / rows.length : 0, max: 5, href: `/assessments?urut=${f.key}` }))} /></Card>
      <Card title="Hasil cek skill" className="c6"><Bars items={countBy(data.players, 'skill').map(([s, n]) => ({ label: s, value: n, href: listHref('players', { skill: s }) }))} /></Card>
      <Card title="Rating coach" className="c6" more={{ href: '/coaches' }}><Bars show={(n) => dec(n)} items={data.coaches.map((c) => ({ label: text(c.name), value: num(c.rating), max: 5, note: `${num(c.reviews)} ulasan`, href: rowHref('coaches', c.id) }))} /></Card>
    </div>
  );
}

function Money({ data }: { data: Data }) {
  const book = data.bookings;
  const xpIn = rowsOf(data, 'xp').filter((x) => x.status === 'Masuk');
  const out = rowsOf(data, 'redemptions').filter((x) => x.status !== 'Dibatalkan');
  return (
    <div className="grid even">
      <Card title="Booking lunas per kelas" className="c6"><Bars show={rp} items={data.classes.map((c) => ({ label: text(c.title), value: sum(book.filter((b) => b.class === c.id && b.status === 'Lunas'), 'amount'), href: listHref('bookings', { class: c.id, status: 'Lunas' }) }))} /></Card>
      <Card title="Pencocokan dana" className="c6"><Bars show={rp} items={['Cocok', 'Selisih', 'Belum ada dana'].map((s) => ({ label: s, value: sum(book.filter((b) => b.recon === s), 'amount'), href: listHref('bookings', { recon: s }) }))} /></Card>
      <Card title="XP diberikan menurut asal, sejak 16 Nov" className="c6" more={{ href: '/xp' }}><Bars show={(n) => `${fmt(n)} XP`} items={countBy(xpIn, 'reason').map(([r]) => ({ label: r, value: sum(xpIn.filter((x) => x.reason === r), 'amount'), href: listHref('xp', { reason: r }) })).sort((a, b) => b.value - a.value)} /></Card>
      <Card title="XP ditukar per produk, Desember" className="c6" more={{ href: '/redemptions' }}><Bars show={(n) => `${fmt(n)} XP`} items={countBy(out, 'product').map(([p]) => ({ label: text(data.products.find((x) => x.id === p)?.name), value: sum(out.filter((x) => x.product === p), 'xp'), href: listHref('redemptions', { product: p }) })).sort((a, b) => b.value - a.value)} /></Card>
      <Card title="Payout tenant per bulan" className="c12" more={{ href: '/payouts' }}><Bars show={rp} items={data.payouts.map((p) => ({ label: `${tgl(p.date)} · ${text(p.status)}`, value: num(p.xp), href: rowHref('payouts', p.id) }))} /></Card>
    </div>
  );
}
