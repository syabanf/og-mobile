'use client';

import { useState, type FormEvent } from 'react';
import { canEdit } from '@/lib/access';
import { COLLS } from '@/lib/collections';
import { TODAY, addDays, dec, find, listHref, rowHref, rowsOf, tgl } from '@/lib/format';
import { activeRegs, averages, countBy, days, scoreMismatch, seatsTaken, standings } from '@/lib/stats';
import { update, useStore } from '@/lib/store';
import { num, text, type Row } from '@/lib/types';
import { Bars, Columns } from './charts';
import { Card, Kpis } from './ui';

const STATUS_ORDER = ['Menunggu izin wali', 'Ditinjau OBL', 'Diterima', 'Ditolak OBL', 'Ditolak wali'];

/** Panel khusus per modul di atas data mentah. Modul tanpa panel khusus tidak menampilkan apa pun. */
export function Insight({ coll, row }: { coll: string; row: Row }) {
  const { data, all, role } = useStore();
  const id = row.id;

  if (coll === 'events' || coll === 'campaigns') {
    const key = coll === 'events' ? 'event' : 'source';
    const regs = rowsOf(data, 'registrations').filter((r) => r[key] === id);
    if (!regs.length) return null;
    const span = days(addDays(TODAY, -20), TODAY);
    const perStatus = new Map(countBy(regs, 'status'));
    const clicks = num(row.clicks);
    return (
      <div className="grid even">
        <Card title="Pendaftar per hari, 21 hari terakhir" className="c8"><Columns unit="pendaftar" every={3} points={span.map((d) => ({ label: tgl(d, false), full: tgl(d), value: regs.filter((r) => r.submitted === d).length, href: listHref('registrations', { [key]: id, submitted: d }) }))} /></Card>
        <Card title={coll === 'events' ? `Kursi: ${activeRegs(data, id).length} dari ${num(row.quota)}` : 'Dari klik ke diterima'} className="c4">
          <Bars items={coll === 'events'
            ? STATUS_ORDER.map((s) => ({ label: s, value: perStatus.get(s) ?? 0, href: listHref('registrations', { event: id, status: s }) }))
            : [{ label: 'Klik', value: clicks, href: rowHref(coll, id) }, { label: 'Mendaftar', value: regs.length, note: clicks ? `${dec((regs.length / clicks) * 100)}%` : '', href: listHref('registrations', { source: id }) }, { label: 'Diterima', value: perStatus.get('Diterima') ?? 0, href: listHref('registrations', { source: id, status: 'Diterima' }) }]} />
        </Card>
      </div>
    );
  }
  if (coll === 'clubs') {
    const table = standings(data);
    const place = table.findIndex((s) => s.club === id);
    const s = table[place];
    if (!s) return null;
    return <Kpis items={[
      { label: 'Peringkat', value: String(place + 1), note: `${s.pts} poin`, href: '/laporan?tab=kompetisi' }, { label: 'Menang–kalah', value: `${s.win}–${s.loss}`, note: `${s.played} laga`, href: listHref('games', { home: id }) },
      { label: 'Poin dicetak per laga', value: s.played ? dec(s.pf / s.played) : '–', href: '/laporan?tab=kompetisi' }, { label: 'Poin kemasukan per laga', value: s.played ? dec(s.pa / s.played) : '–', href: '/laporan?tab=kompetisi' }
    ]} />;
  }
  if (coll === 'players') {
    const mine = rowsOf(data, 'lines').filter((l) => l.player === id).sort((a, b) => text(find(data, 'games', a.game)?.date).localeCompare(text(find(data, 'games', b.game)?.date)));
    const avg = averages({ lines: mine })[0];
    if (!avg) return null;
    return (
      <div className="stack">
        <Kpis items={[['Poin', avg.pts], ['Assist', avg.ast], ['Rebound', avg.reb], ['Akurasi tembakan', avg.fg]].map(([label, v], i) => ({ label: `${label}${i < 3 ? ' per laga' : ''}`, value: dec(Number(v), i < 3 ? 1 : 0) + (i < 3 ? '' : '%'), note: `${avg.games} laga`, href: listHref('lines', { player: id }) }))} />
        <Card title="Poin per laga"><Bars items={mine.map((l) => { const g = find(data, 'games', l.game)!; return { label: `${tgl(g.date, false)} · ${COLLS.games.label(g, data)}`, value: num(l.pts), note: 'poin', href: rowHref('games', g.id) }; })} /></Card>
      </div>
    );
  }
  if (coll === 'classes') {
    const taken = seatsTaken(all, id);
    const mine = rowsOf(data, 'bookings').filter((b) => b.class === id);
    if (!data.bookings) return null;
    return <Card title={`Kursi terisi ${taken} dari ${num(row.seats)}`}><Bars items={COLLS.bookings.fields.find((f) => f.key === 'status')!.options!.map((s) => ({ label: s, value: mine.filter((b) => b.status === s).length, href: listHref('bookings', { class: id, status: s }) }))} /></Card>;
  }
  if (coll === 'assessments') {
    return <Card title="Nilai, skala 5"><Bars items={COLLS.assessments.fields.filter((f) => f.type === 'number').map((f) => ({ label: f.label, value: num(row[f.key]), max: 5, href: data.players ? rowHref('players', row.player) : rowHref(coll, id) }))} /></Card>;
  }
  if (coll === 'products') {
    const used = rowsOf(data, 'redemptions').filter((r) => r.product === id);
    const from = '2026-12-01';
    return (
      <div className="grid even">
        <Card title="Penukaran per hari, Desember" className="c8"><Columns unit="penukaran" every={2} points={days(from, TODAY).map((d) => ({ label: tgl(d, false), full: tgl(d), value: used.filter((r) => r.date === d).length, href: listHref('redemptions', { product: id, date: d }) }))} /></Card>
        <Card title="Stok terhadap stok ideal" className="c4"><Bars items={[{ label: text(row.name), value: num(row.stock), max: num(row.target), href: rowHref(coll, id) }]} /></Card>
      </div>
    );
  }
  if (coll === 'games' && canEdit(role, 'games') && row.status !== 'Terverifikasi') return <ScoreForm key={`${id}${row.status}`} row={row} />;
  return null;
}

function ScoreForm({ row }: { row: Row }) {
  const { all, state } = useStore();
  const [error, setError] = useState('');
  const club = (key: string) => text(find(all, 'clubs', row[key])?.name);
  const early = text(row.date) > TODAY;
  const mismatch = row.status === 'Terjadwal' ? '' : scoreMismatch(all, row);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const [hs, as] = [Number(form.get('hs')), Number(form.get('as'))];
    if (hs === as) { setError('Laga basket tidak bisa seri. Isi skor setelah perpanjangan waktu.'); return; }
    setError('');
    update((d) => {
      Object.assign(d.data.games.find((g) => g.id === row.id)!, { hs, as, status: 'Menunggu verifikasi', scorer: text(d.data.users.find((u) => u.access === 'Admin OBL')?.name) });
      return `Skor ${club('home')} vs ${club('away')} diisi ${hs}–${as}.`;
    }, { coll: 'games', row: row.id });
  }
  return (
    <Card title="Isi skor akhir">
      {early ? <p className="mut">Skor bisa diisi mulai {tgl(row.date)}, hari laga berlangsung.</p> : (
        <form className="stack" onSubmit={submit}>
          <div className="row wrap">
            {['home', 'away'].map((side) => <label key={side} className="field" style={{ flex: '1 1 160px' }}>{club(side)}<input className="in num" type="number" min={0} max={250} name={side === 'home' ? 'hs' : 'as'} required defaultValue={row.status === 'Terjadwal' ? '' : num(row[side === 'home' ? 'hs' : 'as'])} /></label>)}
            <button className="btn accent" style={{ alignSelf: 'flex-end' }}>Simpan skor</button>
          </div>
          {(error || mismatch) && <p role="alert" className="alert">{error || mismatch}</p>}
          {!error && state.log[0]?.row === row.id && <p role="status" className="sm mut">{state.log[0].text} Verifikasi skor lewat tombol di atas.</p>}
        </form>
      )}
    </Card>
  );
}
