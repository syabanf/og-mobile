'use client';

import { useState } from 'react';
import { BackLink, Go, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { detail, GAMES } from '@/lib/data';
import { rakaAttendance, useActions, useStore, type Attendance } from '@/lib/store';
import { familyAgenda, SectionHead, SWIPE_CARD } from '../_parts';

const STATUS_TONE: Record<Attendance, 'ok' | 'warn' | 'muted'> = { Hadir: 'ok', Izin: 'warn', Absen: 'muted' };

/** Weekly routine after the current week. */
const ROUTINE: [string, string, string, string][] = [
  ['Rabu', '16.00–17.30', 'Defense & fisik · Coach Rina', 'def'],
  ['Jumat', '16.00–17.30', 'Ball handling · Coach Dimas', 'ball'],
  ['Sabtu', '08.00–09.30', 'Shooting Form & Footwork · Coach Dimas', 'shoot']
];

const FIELD: React.CSSProperties = { height: 44, borderRadius: 12, border: '1px solid rgba(17,17,17,0.15)', padding: '0 12px', font: 'inherit', fontWeight: 400, background: '#ffffff' };
const LABEL: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600 };
const EMPTY = { title: '', date: '', time: '', who: 'Raka', note: '' };

export default function WaliAgenda() {
  const { state } = useStore();
  const { addItem, updateItem, removeItem } = useActions();
  const agenda = familyAgenda(state);
  const att = rakaAttendance(state);
  const next = agenda[0];
  const reminders = state.items.waliAgenda ?? [];
  const cal = (state.items.waliCalendar ?? [])[0];
  const inCal = (cal?.titles as string[] | undefined) ?? [];

  /** Reminder Sheet: null closed, 'new' to add, otherwise the id being edited. */
  const [edit, setEdit] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [deleting, setDeleting] = useState(false);
  const [calOpen, setCalOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [calDone, setCalDone] = useState(0);

  const allTitles = [...agenda.map((a) => a.title), ...reminders.map((r) => String(r.title))];
  const errors = {
    title: form.title.trim().length < 3 ? 'Judul minimal 3 huruf' : '',
    date: form.date ? '' : 'Pilih tanggal',
    time: /^\d{2}[.:]\d{2}$/.test(form.time) ? '' : 'Format jam 16.00'
  };
  const valid = !errors.title && !errors.date && !errors.time;
  const [touched, setTouched] = useState(false);

  const openEdit = (id: string) => {
    const r = reminders.find((x) => x.id === id);
    setForm(r ? { title: String(r.title), date: String(r.date), time: String(r.time), who: String(r.who), note: String(r.note ?? '') } : EMPTY);
    setTouched(false);
    setEdit(id);
  };
  const save = () => {
    const fields = { ...form, title: form.title.trim(), note: form.note.trim() };
    if (edit === 'new') addItem('waliAgenda', fields, 'wali', `Pengingat "${fields.title}"`);
    else if (edit) updateItem('waliAgenda', edit, fields, 'wali', `Pengingat "${fields.title}"`);
    setEdit(null);
  };
  const drop = () => {
    if (edit && edit !== 'new') removeItem('waliAgenda', edit, 'wali', `Pengingat "${form.title}"`);
    setDeleting(false);
    setEdit(null);
  };
  const openCal = () => {
    setPicked(allTitles.filter((t) => !inCal.includes(t)));
    setCalDone(0);
    setCalOpen(true);
  };
  const saveCal = () => {
    const titles = [...new Set([...inCal, ...picked])];
    if (cal) updateItem('waliCalendar', cal.id, { titles }, 'wali', 'Kalender HP');
    else addItem('waliCalendar', { titles }, 'wali', 'Kalender HP');
    setCalDone(picked.length);
  };

  return (
    <Screen role="wali">
      <div className="row">
        <BackLink href="/wali" />
        <div className="grow">
          <span className="lbl">Raka &amp; Nadia · Desember</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Agenda</h1>
        </div>
      </div>

      <Go href={next.href} className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="lbl">Berikutnya · {next.day} Des, {next.time}</span>
        <span style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.1, textTransform: 'uppercase' }}>{next.title}</span>
        <span className="mut" style={{ fontSize: 13 }}>{next.who} · {next.meta}</span>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#F29A74' }}>DETAIL ↗</span>
      </Go>
      <div className="grid2">
        <button type="button" className="chip" style={{ height: 44 }} onClick={openCal}>Simpan ke kalender</button>
        <button type="button" className="chip on" style={{ height: 44 }} onClick={() => openEdit('new')}>+ Tambah pengingat</button>
      </div>

      <SectionHead label="Minggu ini" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {agenda.map((a, i) => (
          <Go key={a.title} href={a.href} className={i ? 'divider' : undefined} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0' }}>
            <span style={{ width: 48, flex: 'none', textAlign: 'center', borderRadius: 12, background: a.who === 'Nadia' ? '#FBE3D6' : 'rgba(17,17,17,0.06)', padding: '6px 0' }}>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 700, lineHeight: 1.1 }}>{a.day}</span>
              <span className="num mut" style={{ display: 'block', fontSize: 11 }}>{a.time}</span>
            </span>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{a.title}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{a.who} · {a.meta}</span>
            </span>
            {a.note ? <Pill tone={a.tone}>{a.note}</Pill> : inCal.includes(a.title) && <Pill>Di kalender</Pill>}
          </Go>
        ))}
      </div>

      <SectionHead label={`Pengingat Ibu · ${reminders.length}`} onClick={() => openEdit('new')} more="+ TAMBAH" />
      {reminders.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {reminders.map((r, i) => (
            <SwipeRow
              key={r.id}
              className="card"
              style={SWIPE_CARD}
              left={{ label: 'Ubah', tone: 'ink', onAction: () => openEdit(r.id) }}
              right={{ label: 'Hapus', tone: 'danger', onAction: () => { openEdit(r.id); setDeleting(true); } }}
            >
            <button type="button" onClick={() => openEdit(r.id)} style={{ display: 'flex', gap: 12, alignItems: 'center', width: '100%', textAlign: 'left', background: 'none', border: 0, color: 'inherit', font: 'inherit', cursor: 'pointer', padding: 0 }}>
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{String(r.title)}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{String(r.who)} · {String(r.date)} · {String(r.time)}{r.note ? ` · ${String(r.note)}` : ''}</span>
              </span>
              {i === 0 ? <Pill tone="warn">Baru</Pill> : inCal.includes(String(r.title)) && <Pill>Di kalender</Pill>}
            </button>
            </SwipeRow>
          ))}
          <SwipeHint text="Geser kiri hapus, geser kanan ubah" />
        </div>
      ) : (
        <button type="button" className="card" onClick={() => openEdit('new')} style={{ textAlign: 'left', fontSize: 13, cursor: 'pointer', font: 'inherit', color: 'inherit', border: 0 }}>
          <span className="mut">Belum ada pengingat. Catat jadwal lain anak, misalnya les atau kontrol dokter. </span><b>Tambah pengingat ↗</b>
        </button>
      )}

      <SectionHead label="Jadwal rutin Raka" href="/wali/kelas" more="BOOKING ↗" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {ROUTINE.map(([day, time, what, id], i) => (
          <Go key={day} href={detail('class', id)} className={i ? 'divider' : undefined} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: 10, padding: '10px 0', fontSize: 13 }}>
            <b>{day}</b>
            <span>
              <span style={{ display: 'block', fontWeight: 600 }}>{what}</span>
              <span className="mut num" style={{ fontSize: 12 }}>{time}</span>
            </span>
          </Go>
        ))}
      </div>

      <div id="riwayat" style={{ scrollMarginTop: 24 }}><SectionHead label={`Riwayat latihan Raka · hadir ${att.present} dari ${att.total}`} href="/wali/kehadiran" more="KEHADIRAN ↗" /></div>
      <div className="card" style={{ padding: '6px 16px' }}>
        {state.training.map((t, i) => (
          <Go key={i} href={detail('training', i)} className={i ? 'divider' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{t.title}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{t.meta} · {t.note}</span>
            </span>
            <Pill tone={STATUS_TONE[t.status]}>{t.status}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead label="Laga selesai" href="/wali/perkembangan" more="TREN POIN ↗" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.id} href={detail('game', g.id)} className={'row' + (i ? ' divider' : '')} style={{ padding: '10px 0' }}>
            <span style={{ width: 32, height: 32, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: g.wl === 'M' ? '#C94417' : 'rgba(17,17,17,0.08)', color: g.wl === 'M' ? '#ffffff' : '#57524D' }}>{g.wl}</span>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{g.vs}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{g.meta} · {g.line}</span>
            </span>
            <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{g.score}</span>
          </Go>
        ))}
      </div>
      <Sheet
        open={!!edit && !deleting}
        onClose={() => setEdit(null)}
        title={edit === 'new' ? 'Tambah pengingat' : 'Ubah pengingat'}
        actions={
          <>
            <button type="button" className="btn center" disabled={!valid} onClick={save}>{edit === 'new' ? 'Simpan pengingat' : 'Simpan perubahan'}</button>
            {!valid && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Lengkapi judul, tanggal dan jam</span>}
            {edit !== 'new' && <button type="button" className="chip" style={{ height: 44, color: '#8E2F0C' }} onClick={() => setDeleting(true)}>Hapus pengingat</button>}
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setEdit(null)}>Batal</button>
          </>
        }
      >
        <label style={LABEL}>
          Judul
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} onBlur={() => setTouched(true)} placeholder="Contoh: Kontrol gigi Nadia" style={FIELD} />
          {touched && errors.title && <span style={{ fontSize: 12, color: '#8E2F0C', fontWeight: 400 }}>{errors.title}</span>}
        </label>
        <div className="grid2">
          <label style={LABEL}>
            Tanggal
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} style={FIELD} />
            {touched && errors.date && <span style={{ fontSize: 12, color: '#8E2F0C', fontWeight: 400 }}>{errors.date}</span>}
          </label>
          <label style={LABEL}>
            Jam
            <input value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} onBlur={() => setTouched(true)} placeholder="16.00" inputMode="numeric" style={FIELD} />
            {touched && errors.time && <span style={{ fontSize: 12, color: '#8E2F0C', fontWeight: 400 }}>{errors.time}</span>}
          </label>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', gap: 8 }}>
          <legend style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Untuk</legend>
          {['Raka', 'Nadia', 'Keluarga'].map((w) => (
            <button key={w} type="button" className={'chip' + (form.who === w ? ' on' : '')} aria-pressed={form.who === w} onClick={() => setForm({ ...form, who: w })}>{w}</button>
          ))}
        </fieldset>
        <label style={LABEL}>
          Catatan (opsional)
          <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Bawa kartu BPJS" style={FIELD} />
        </label>
      </Sheet>

      <Sheet
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Hapus pengingat?"
        actions={
          <>
            <button type="button" className="btn ink-btn center" onClick={drop}>Ya, hapus</button>
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setDeleting(false)}>Batal</button>
          </>
        }
      >
        <p className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>&quot;{form.title}&quot; hilang dari agenda dan tidak bisa dikembalikan.</p>
      </Sheet>

      <Sheet
        open={calOpen}
        onClose={() => setCalOpen(false)}
        title={calDone ? 'Tersimpan di kalender' : 'Simpan ke kalender HP'}
        actions={
          calDone ? (
            <button type="button" className="btn center" onClick={() => setCalOpen(false)}>Selesai</button>
          ) : (
            <>
              <button type="button" className="btn center" disabled={!picked.length} onClick={saveCal}>Simpan {picked.length} agenda</button>
              {!picked.length && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Pilih minimal satu agenda</span>}
              <button type="button" className="chip" style={{ height: 44 }} onClick={() => setCalOpen(false)}>Batal</button>
            </>
          )
        }
      >
        {calDone ? (
          <p style={{ fontSize: 14, lineHeight: 1.4 }}>{calDone} agenda masuk kalender HP Ibu dengan pengingat 1 jam sebelumnya. Agenda bertanda &quot;Di kalender&quot; di halaman ini.</p>
        ) : (
          <div className="card" style={{ padding: '4px 16px' }}>
            {allTitles.map((t, i) => {
              const already = inCal.includes(t);
              return (
                <label key={t} className={i ? 'divider' : undefined} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', fontSize: 14, cursor: already ? 'default' : 'pointer' }}>
                  <input type="checkbox" disabled={already} checked={already || picked.includes(t)} onChange={() => setPicked(picked.includes(t) ? picked.filter((x) => x !== t) : [...picked, t])} style={{ width: 20, height: 20, margin: 0, accentColor: '#C94417' }} />
                  <span className="grow">{t}</span>
                  {already && <span className="mut" style={{ fontSize: 12 }}>Sudah ada</span>}
                </label>
              );
            })}
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
