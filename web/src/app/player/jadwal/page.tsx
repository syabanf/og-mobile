'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { EVENTS, GAMES, detail } from '@/lib/data';
import { useActions, useStore, type Item } from '@/lib/store';
import { AGENDA, REMINDERS, useReminders } from '../_data';
import { SectionHead } from '../_parts';

const BRING = ['QR Paspor di aplikasi', 'Jersey kandang nomor 7', 'Sepatu basket dan kaos kaki cadangan', 'Botol minum 1 liter'];
const FIELD = { width: '100%', height: 44, borderRadius: 12, border: '1px solid rgba(17,17,17,0.15)', padding: '0 12px', font: 'inherit', fontSize: 14, background: '#fff' } as const;

type Form = { title: string; day: string; time: string; note: string };
const EMPTY: Form = { title: '', day: '', time: '', note: '' };

export default function PlayerJadwal() {
  const { state } = useStore();
  const actions = useActions();
  const reminders = useReminders();
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const [form, setForm] = useState<Form>(EMPTY);
  const [removing, setRemoving] = useState<Item | null>(null);
  const [bring, setBring] = useState<string[]>([]);
  const [fresh, setFresh] = useState('');

  const errors = {
    title: form.title.trim().length < 3 ? 'Isi judul minimal 3 huruf.' : '',
    day: !form.day.trim() ? 'Isi hari dan tanggal, misalnya Kam 17 Des.' : '',
    time: !/^\d{2}[.:]\d{2}$/.test(form.time.trim()) ? 'Tulis jam dengan format 16.00.' : ''
  };
  const valid = !errors.title && !errors.day && !errors.time;
  const custom = reminders.list.filter((r) => !r.agendaId);
  const myEvents = state.registrations.map((r) => ({ r, e: EVENTS.find((e) => e.code === r.code) }));

  const openForm = (it: Item | 'new') => {
    setEditing(it);
    setForm(it === 'new' ? EMPTY : { title: String(it.title ?? ''), day: String(it.day ?? ''), time: String(it.time ?? ''), note: String(it.note ?? '') });
  };
  const save = () => {
    if (!valid || !editing) return;
    const fields = { title: form.title.trim(), day: form.day.trim(), time: form.time.trim(), note: form.note.trim() };
    if (editing === 'new') setFresh(actions.addItem(REMINDERS, { ...fields, agendaId: '' }, 'player', 'Pengingat ' + fields.title));
    else actions.updateItem(REMINDERS, editing.id, fields, 'player', 'Pengingat ' + fields.title);
    setEditing(null);
  };
  const err = (k: keyof typeof errors) => form[k] && errors[k] ? <span style={{ fontSize: 12, color: '#A3350F' }}>{errors[k]}</span> : null;

  return (
    <Screen role="player" tab="/player">
      <div className="row">
        <BackLink href="/player" label="Kembali ke beranda" />
        <div className="grow"><span className="lbl">Agenda Raka · 14–20 Des</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Jadwal</h1></div>
      </div>

      <div className="ink grid3" style={{ padding: '14px 18px' }}>
        {[{ k: 'latihan', v: AGENDA.filter((a) => a.kind === 'Latihan').length, href: '#minggu' }, { k: 'laga', v: AGENDA.filter((a) => a.kind === 'Laga').length, href: '#laga-5' }, { k: 'pengingat', v: reminders.list.length, href: '#pengingat' }].map((m) => (
          <Go key={m.k} href={m.href}><div className="num" style={{ fontSize: 24, fontWeight: 600 }}>{m.v}</div><div className="mut" style={{ fontSize: 12 }}>{m.k} ↗</div></Go>
        ))}
      </div>

      <div id="laga-5" className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="accent" style={{ borderRadius: 0, padding: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em' }}>LAGA BERIKUTNYA · LAGA 5</span>
          <span style={{ fontSize: 22, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.05 }}>Garuda Muda BC vs Elang Timur</span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Sab 19 Des · 16.00 · GOR Rawamangun</span>
        </div>
        <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <KV k="Kumpul" v="15.00 di pintu timur" />
          <KV k="Check-in" v="Meja buka 15.00, tutup 15.45" />
          <KV k="Lawan" v={<Go href="/player/klasemen">Elang Timur, 2M 2K ↗</Go>} />
          <div className="row" style={{ gap: 8, marginTop: 4 }}>
            <button type="button" className={'chip' + (reminders.find('l5') ? ' on' : '')} aria-pressed={!!reminders.find('l5')} style={{ flex: 1 }} onClick={() => reminders.toggle(AGENDA[2])}>
              <Icon name="bell" size={15} /> {reminders.find('l5') ? 'Pengingat aktif' : 'Ingatkan saya'}
            </button>
            <Go href="/player/paspor" className="chip" style={{ flex: 1, justifyContent: 'center' }}>QR check-in ↗</Go>
          </div>
        </div>
      </div>

      <SectionHead label={<span id="minggu">Minggu ini</span>} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {AGENDA.map((a, i) => {
          const on = !!reminders.find(a.id);
          return (
            <div key={a.id} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
              <div style={{ width: 44, flex: 'none', textAlign: 'center', borderRadius: 12, padding: '6px 0', background: a.kind === 'Laga' ? '#C94417' : 'rgba(17,17,17,0.06)', color: a.kind === 'Laga' ? '#fff' : '#111' }}>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em' }}>{a.day}</div>
                <div className="num" style={{ fontSize: 18, fontWeight: 600, lineHeight: 1 }}>{a.date}</div>
              </div>
              <Go href={a.href} className="grow" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{a.title} ↗</div>
                <div className="mut" style={{ fontSize: 12 }}>{a.meta}</div>
              </Go>
              <button type="button" aria-label={(on ? 'Matikan pengingat ' : 'Aktifkan pengingat ') + a.title} aria-pressed={on} className={'chip icon-btn' + (on ? ' on' : '')} style={{ width: 38, height: 38 }} onClick={() => reminders.toggle(a)}>
                <Icon name="bell" size={16} />
              </button>
            </div>
          );
        })}
      </div>

      <SectionHead label={<span id="pengingat">Pengingat saya · {reminders.list.length}</span>} more="+ TAMBAH" onClick={() => openForm('new')} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {reminders.list.length ? reminders.list.map((r, i) => (
          <SwipeRow key={r.id} left={r.agendaId ? undefined : { label: 'Ubah', icon: 'doc', tone: 'ink', onAction: () => openForm(r) }} right={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => setRemoving(r) }}
            style={{ borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, borderRadius: 0, background: '#fff' }}>
          <div className="row" style={{ padding: '11px 0' }}>
            <span style={{ width: 32, height: 32, borderRadius: 10, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="bell" size={16} /></span>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{String(r.title)}</div>
              <div className="mut" style={{ fontSize: 12 }}>{String(r.day)} · {String(r.time)}{r.note ? ' · ' + String(r.note) : ''}</div>
            </div>
            {r.id === fresh && <Pill tone="ink">Baru</Pill>}
            {r.agendaId ? (
              <button type="button" className="chip" style={{ height: 34 }} onClick={() => setRemoving(r)}>Hapus</button>
            ) : (
              <button type="button" className="chip" style={{ height: 34 }} onClick={() => openForm(r)}>Ubah</button>
            )}
          </div>
          </SwipeRow>
        )) : (
          <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
            <span className="mut" style={{ fontSize: 13 }}>Belum ada pengingat. Ketuk lonceng di agenda atau buat pengingat sendiri.</span>
            <button type="button" className="chip on" onClick={() => openForm('new')}>+ Tambah pengingat</button>
          </div>
        )}
      </div>
      {reminders.list.length > 0 && <SwipeHint text={custom.length ? 'Geser kanan ubah, kiri hapus' : 'Geser kiri untuk hapus'} />}

      <SectionHead label="Event terdaftar" href="/player/kompetisi" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {myEvents.length ? myEvents.map(({ r, e }, i) => (
          <Go key={r.regNo} href={detail('event', r.code)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <div className="grow" style={{ minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{r.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{e ? `${e.dates} · ${e.venue}` : r.meta}</div>
            </div>
            <Pill tone={r.status === 'Diterima' ? 'ok' : 'warn'}>{r.status}</Pill>
          </Go>
        )) : (
          <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada event. <Go href="/player/kompetisi" style={{ fontWeight: 600, color: '#111' }}>Pilih di Kompetisi ↗</Go></p>
        )}
      </div>

      <SectionHead label="Bawa ke Laga 5" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {BRING.map((b) => (
          <label key={b} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
            <input type="checkbox" checked={bring.includes(b)} onChange={() => setBring(bring.includes(b) ? bring.filter((x) => x !== b) : [...bring, b])} />
            <span style={{ textDecoration: bring.includes(b) ? 'line-through' : 'none' }}>{b}</span>
          </label>
        ))}
        <span className="mut" style={{ fontSize: 12 }}>{bring.length}/{BRING.length} siap</span>
      </div>

      <SectionHead label="Laga sebelumnya" href="/player/riwayat" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.id} href={detail('game', g.id)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ fontSize: 14, display: 'block' }}>{g.vs}</b><span className="mut" style={{ fontSize: 12 }}>{g.meta}</span></span>
            <span className="num" style={{ fontWeight: 600 }}>{g.score}</span>
          </Go>
        ))}
      </div>

      <Sheet open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Tambah pengingat' : 'Ubah pengingat'}
        actions={<>
          <button type="button" className="btn center" disabled={!valid} onClick={save}>{editing === 'new' ? 'Simpan pengingat' : 'Simpan perubahan'}</button>
          {editing && editing !== 'new' && <button type="button" className="chip" style={{ height: 44, color: '#A3350F' }} onClick={() => { setRemoving(editing); setEditing(null); }}>Hapus pengingat</button>}
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setEditing(null)}>Batal</button>
        </>}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Judul
          <input style={FIELD} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Latihan tembakan di rumah" />{err('title')}
        </label>
        <div className="grid2">
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Hari
            <input style={FIELD} value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })} placeholder="Kam 17 Des" />{err('day')}
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Jam
            <input style={FIELD} value={form.time} inputMode="numeric" onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="16.00" />{err('time')}
          </label>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Catatan (opsional)
          <input style={FIELD} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="50 tembakan sudut" />
        </label>
      </Sheet>

      <Sheet open={removing !== null} onClose={() => setRemoving(null)} title="Hapus pengingat?"
        actions={<>
          <button type="button" className="btn center" onClick={() => { if (removing) actions.removeItem(REMINDERS, removing.id, 'player', 'Pengingat ' + String(removing.title)); setRemoving(null); }}>Ya, hapus</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setRemoving(null)}>Batal</button>
        </>}>
        <KV k="Pengingat" v={String(removing?.title ?? '')} />
        <KV k="Waktu" v={`${String(removing?.day ?? '')} · ${String(removing?.time ?? '')}`} />
        <p className="mut" style={{ fontSize: 13 }}>Kamu tidak akan menerima notifikasi untuk agenda ini lagi.</p>
      </Sheet>
    </Screen>
  );
}
