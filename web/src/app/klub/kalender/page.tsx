'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { useActions, useStore, type Item } from '@/lib/store';
import { CALENDAR, Field, INPUT, SectionHead, TODAY } from '../_parts';

const BLANK = { title: '', date: '', kind: 'Latihan', meta: '' };

const KINDS = ['Semua', 'Laga', 'Latihan', 'Tenggat', 'Event'] as const;

/** Weekly routine that repeats every week of the season. */
const ROUTINE = [
  { day: 'Senin', time: '16.00', title: 'Ball handling · U15', place: 'GOR Cempaka Putih' },
  { day: 'Rabu', time: '16.00', title: 'Defense & fisik · U15', place: 'GOR Cempaka Putih' },
  { day: 'Kamis', time: '15.30', title: 'Fundamental · U12', place: 'Lapangan SMP 216' },
  { day: 'Sabtu', time: '08.00', title: 'Shooting form · U15', place: 'GOR Cempaka Putih' }
];

const TONE: Record<string, 'ok' | 'warn' | 'muted' | 'ink'> = { Laga: 'ink', Latihan: 'muted', Tenggat: 'warn', Event: 'ok' };

function Row({ e, first }: { e: (typeof CALENDAR)[number]; first: boolean }) {
  return (
    <Go href={e.href} className="row" style={{ padding: '12px 0', borderTop: first ? undefined : '1px solid rgba(17,17,17,0.08)', opacity: Number(e.date) <= TODAY ? 0.7 : 1 }}>
      <div style={{ width: 42, textAlign: 'center', flex: 'none' }}><div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{e.day}</div><div className="num" style={{ fontSize: 19, fontWeight: 600 }}>{e.date}</div></div>
      <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14.5 }}>{e.title}</b><span className="mut" style={{ fontSize: 12 }}>{e.meta}</span></span>
      <Pill tone={TONE[e.kind]}>{e.kind}</Pill>
    </Go>
  );
}

export default function KlubKalender() {
  const [kind, setKind] = useState<(typeof KINDS)[number]>('Semua');
  const { state } = useStore();
  const actions = useActions();
  const added = (state.items.klubEvents ?? []).filter((e) => kind === 'Semua' || e.kind === kind);
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [drop, setDrop] = useState<Item | null>(null);
  const day = form ? Number(form.date) : 0;
  const errors = form && {
    title: form.title.trim().length < 3 && 'Tulis judul agenda, minimal 3 huruf.',
    date: (!Number.isInteger(day) || day < 1 || day > 31) && 'Isi tanggal 1 sampai 31.'
  };
  const valid = !!form && !errors?.title && !errors?.date;
  const closeForm = () => { setForm(null); setEditing(null); };
  const save = () => {
    if (!form || !valid) return;
    const fields = { title: form.title.trim(), date: String(day).padStart(2, '0'), kind: form.kind, meta: form.meta.trim() };
    if (editing) actions.updateItem('klubEvents', editing.id, fields, 'klub', `Agenda ${fields.title}`);
    else actions.addItem('klubEvents', fields, 'klub', `Agenda ${fields.title}`);
    closeForm();
  };
  const rows = CALENDAR.filter((e) => kind === 'Semua' || e.kind === kind);
  const past = rows.filter((e) => Number(e.date) <= TODAY);
  const next = rows.filter((e) => Number(e.date) > TODAY);
  const nextHot = CALENDAR.find((e) => Number(e.date) > TODAY && e.hot);
  const count = (k: string) => CALENDAR.filter((e) => e.kind === k).length;

  return (
    <Screen role="klub" tab="/klub">
      <div className="row"><BackLink href="/klub" /><div className="grow"><span className="lbl">Garuda Muda BC · Desember</span><h1 className="h1" style={{ fontSize: 28 }}>Kalender klub</h1></div></div>

      {nextHot && (
        <Go href={nextHot.href} className="accent" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Tenggat terdekat · {Number(nextHot.date) - TODAY} hari lagi</span>
          <b style={{ fontSize: 22, lineHeight: 1.15 }}>{nextHot.title}</b>
          <span style={{ fontSize: 13 }}>{nextHot.day} {nextHot.date} Des · {nextHot.meta}</span>
        </Go>
      )}

      <div className="grid4" style={{ gap: 8 }}>
        {KINDS.slice(1).map((k) => (
          <button key={k} type="button" className={'card' + (kind === k ? ' on' : '')} aria-pressed={kind === k} onClick={() => setKind(kind === k ? 'Semua' : k)}
            style={{ padding: '10px 6px', textAlign: 'center', cursor: 'pointer', fontFamily: 'inherit', color: 'inherit', outline: kind === k ? '2px solid #C94417' : undefined }}>
            <div className="num" style={{ fontSize: 20, fontWeight: 600 }}>{count(k)}</div>
            <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{k}</div>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {KINDS.map((k) => <button key={k} type="button" className={'chip' + (k === kind ? ' on' : '')} aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>)}
      </div>

      <SectionHead lbl={`Agenda klub · ${added.length}`} onClick={() => { setEditing(null); setForm(BLANK); }} action="+ TAMBAH" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {added.map((e, i) => (
          <SwipeRow key={e.id} left={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => setDrop(e) }} right={{ label: 'Ubah', icon: 'doc', tone: 'warn', onAction: () => { setEditing(e); setForm({ title: String(e.title), date: String(Number(e.date)), kind: String(e.kind), meta: String(e.meta ?? '') }); } }} style={{ background: '#ffffff' }}>
          <button type="button" className="row" onClick={() => { setEditing(e); setForm({ title: String(e.title), date: String(Number(e.date)), kind: String(e.kind), meta: String(e.meta ?? '') }); }}
            style={{ width: '100%', padding: '12px 0', border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'transparent', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ width: 42, textAlign: 'center', flex: 'none' }}><div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>DES</div><div className="num" style={{ fontSize: 19, fontWeight: 600 }}>{String(e.date)}</div></div>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14.5 }}>{String(e.title)}</b><span className="mut" style={{ fontSize: 12 }}>{String(e.meta || 'Ketuk untuk ubah')}</span></span>
            {i === 0 ? <Pill tone="warn">Baru</Pill> : <Pill tone={TONE[String(e.kind)]}>{String(e.kind)}</Pill>}
          </button>
          </SwipeRow>
        ))}
        {added.length === 0 && (
          <button type="button" className="mut" onClick={() => { setEditing(null); setForm(BLANK); }} style={{ fontSize: 13, padding: '12px 0', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer', width: '100%' }}>
            Belum ada agenda buatan klub. Ketuk untuk menambah latihan tambahan, rapat wali atau acara klub.
          </button>
        )}
      </div>
      <SwipeHint text="Geser agenda ke kanan untuk hapus, ke kiri untuk ubah" />

      <SectionHead lbl={`Akan datang · ${next.length}`} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {next.map((e, i) => <Row key={e.date + e.title} e={e} first={i === 0} />)}
        {next.length === 0 && <button type="button" className="mut" onClick={() => setKind('Semua')} style={{ fontSize: 13, padding: '12px 0', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer' }}>Tidak ada agenda {kind.toLowerCase()} lagi bulan ini. Tampilkan semua agenda.</button>}
      </div>

      <SectionHead lbl={`Sudah lewat · ${past.length}`} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {past.map((e, i) => <Row key={e.date + e.title} e={e} first={i === 0} />)}
        {past.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada agenda {kind.toLowerCase()} yang lewat.</div>}
      </div>

      <SectionHead lbl="Latihan rutin mingguan" href="/klub/coach" action="ATUR COACH ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {ROUTINE.map((r, i) => (
          <Go key={r.day} href="/klub/coach" className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <div style={{ width: 56, flex: 'none' }}><div style={{ fontSize: 12.5, fontWeight: 600 }}>{r.day}</div><div className="mut num" style={{ fontSize: 12 }}>{r.time}</div></div>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{r.title}</b><span className="mut" style={{ fontSize: 12 }}>{r.place}</span></span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
      </div>
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>Jadwal laga mengikuti rilis OBL. Perubahan jadwal dikirim ke wali dan coach lewat notifikasi.</div>
      <Sheet open={!!form} onClose={closeForm} title={editing ? 'Ubah agenda' : 'Tambah agenda Desember'}
        actions={<>
          <button type="button" className="btn center" disabled={!valid} onClick={save}>{editing ? 'Simpan perubahan' : 'Simpan agenda'}</button>
          {editing && <button type="button" className="chip" onClick={() => { setDrop(editing); closeForm(); }} style={{ height: 46, color: '#8E2F0C' }}>Hapus agenda</button>}
          <button type="button" className="chip" onClick={closeForm} style={{ height: 46 }}>Batal</button>
        </>}>
        {form && <>
          <Field id="ev-title" label="Judul" error={form.title !== '' && errors?.title}>
            <input id="ev-title" style={INPUT} value={form.title} placeholder="Contoh: Rapat wali U15" onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <div className="grid2" style={{ gap: 10 }}>
            <Field id="ev-date" label="Tanggal (Des)" error={form.date !== '' && errors?.date}>
              <input id="ev-date" style={INPUT} value={form.date} inputMode="numeric" placeholder="21" onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field id="ev-kind" label="Jenis">
              <select id="ev-kind" style={INPUT} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                {KINDS.slice(1).map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </Field>
          </div>
          <Field id="ev-meta" label="Keterangan (boleh kosong)">
            <input id="ev-meta" style={INPUT} value={form.meta} placeholder="Tempat dan jam" onChange={(e) => setForm({ ...form, meta: e.target.value })} />
          </Field>
        </>}
      </Sheet>

      <Sheet open={!!drop} onClose={() => setDrop(null)} title="Hapus agenda ini?"
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { if (drop) actions.removeItem('klubEvents', drop.id, 'klub', `Agenda ${String(drop.title)}`); setDrop(null); }}>Ya, hapus</button>
          <button type="button" className="chip" onClick={() => setDrop(null)} style={{ height: 46 }}>Kembali</button>
        </>}>
        {drop && <><KV k="Agenda" v={String(drop.title)} /><KV k="Tanggal" v={`${String(drop.date)} Des`} /></>}
      </Sheet>
    </Screen>
  );
}
