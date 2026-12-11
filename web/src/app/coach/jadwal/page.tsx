'use client';

import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { CLASSES, EVENTS, GAMES, detail, rp } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Chevron, SESSIONS, SectionHead, rowLine } from '../_parts';
import { CrudSheets, NewPill, crudSwipe, useCrud, type Field } from '../_crud';

/* Today and the weekend before the session block in SESSIONS. */
const THIS_WEEK = [
  { day: 'JUM', date: '11', title: 'Ball Handling Dasar · sesi 3/4', meta: '16.00 · GOR Cempaka Putih · 10/12', href: '/coach/absensi', today: true },
  { day: 'SAB', date: '12', title: 'Shooting Form & Footwork', meta: '08.00 · Development · 8/12', href: detail('class', 'shoot') },
  { day: 'SAB', date: '12', title: 'Team Defense', meta: '10.00 · Performance · 6/10', href: detail('class', 'def') },
  { day: 'MIN', date: '13', title: 'Cek skill draft U16', meta: '09.00 · GOR Bulungan · 24 pemain', href: detail('event', 'OBL-U16-JKT') }
];

const REMINDER_FIELDS: Field[] = [
  { key: 'title', label: 'Pengingat', placeholder: 'Contoh: Bawa rompi cadangan' },
  { key: 'when', label: 'Kapan', type: 'select', options: [...THIS_WEEK, ...SESSIONS].map((x) => `${x.day} ${x.date} Des`).filter((v, i, a) => a.indexOf(v) === i) },
  { key: 'note', label: 'Catatan', type: 'textarea', placeholder: 'Contoh: minta Kevin cek pergelangan dulu' }
];

const minutes = (drills: string[][]) => drills.reduce((sum, [m]) => sum + parseInt(m, 10), 0);

export default function CoachJadwal() {
  const { state } = useStore();
  const total = SESSIONS.reduce((a, s) => a + minutes(s.drills), 0);
  const mine = CLASSES.filter((c) => c.coach === 'dimas');
  const events = EVENTS.filter((e) => state.eventOpen[e.code]);
  const reminders = useCrud('coachReminders');

  return (
    <Screen role="coach" tab="/coach/training">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow"><span className="lbl">11 sampai 23 Des 2026</span><h1 className="h1" style={{ fontSize: 26 }}>Jadwal</h1></div>
        <Go href="/coach/training" className="pill" style={{ background: '#111111', color: '#ffffff' }}>Training ↗</Go>
      </div>

      <div className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="lbl">Dua minggu ke depan</span>
        <div className="grid3">
          {[[String(THIS_WEEK.length + SESSIONS.length), 'sesi & cek skill ↓', '#sesi'], [String(total), 'menit latihan ↗', '/coach/training'], ['1', 'laga resmi ↗', '/coach/game']].map(([v, l, href]) => {
            const inner = <><div className="num" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{v}</div><div className="mut" style={{ fontSize: 12, marginTop: 4 }}>{l}</div></>;
            return href.startsWith('#') ? <a key={l} href={href}>{inner}</a> : <Go key={l} href={href}>{inner}</Go>;
          })}
        </div>
        <Go href="/coach/game" className="divider row" style={{ paddingTop: 10, fontSize: 13 }}>
          <Icon name="ball" size={18} />
          <span className="grow">Laga 5 vs Elang Timur · Min 20 Des 15.00 · GOR Bulungan</span>
          <Icon name="chevron" size={16} />
        </Go>
      </div>

      <span id="sesi" />
      <SectionHead title="Minggu ini" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {THIS_WEEK.map((w, i) => (
          <Go key={w.title} href={w.href} className="row" style={{ padding: '10px 0', ...rowLine(i, THIS_WEEK.length) }}>
            <div style={{ width: 46, textAlign: 'center', flex: 'none' }}>
              <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{w.day}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: w.today ? '#C94417' : undefined }}>{w.date}</div>
            </div>
            <div className="grow">
              <div style={{ fontSize: 15, fontWeight: 600 }}>{w.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{w.today && state.rollSaved ? 'Absensi tersimpan' : w.meta}</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title={`Pengingat saya · ${reminders.items.length}`} onMore={() => reminders.setMode({ kind: 'add' })} more="+ TAMBAH" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {reminders.items.length === 0 && (
          <button type="button" onClick={() => reminders.setMode({ kind: 'add' })} className="row" style={{ width: '100%', padding: '12px 0', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>Belum ada pengingat. Tambahkan catatan untuk sesi tertentu, misalnya alat yang harus dibawa.</span>
            <span style={{ fontSize: 12, fontWeight: 600 }}>+ Tambah</span>
          </button>
        )}
        {reminders.items.map((r, i) => (
          <SwipeRow key={r.id} {...crudSwipe(reminders, r)} style={{ borderRadius: 0, ...rowLine(i, reminders.items.length) }}>
            <button type="button" onClick={() => reminders.setMode({ kind: 'edit', item: r })} className="row" style={{ width: '100%', padding: '11px 0', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
              <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="bell" size={18} /></span>
              <span className="grow" style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{String(r.title)}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{String(r.when)} · {String(r.note)}</span>
              </span>
              <NewPill />
            </button>
          </SwipeRow>
        ))}
      </div>
      {reminders.items.length > 0 && <SwipeHint text="geser kiri hapus, kanan ubah" />}
      <CrudSheets crud={reminders} fields={REMINDER_FIELDS} noun="pengingat" labelOf={(it) => String(it.title)} />

      <SectionHead title="Sesi 14 sampai 23 Des" href="/coach/training" more="RENCANA DRILL ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {SESSIONS.map((s, i) => (
          <Go key={s.date} href={s.cls ? detail('class', s.cls) : '/coach/training'} className="row" style={{ padding: '10px 0', ...rowLine(i, SESSIONS.length) }}>
            <div style={{ width: 46, textAlign: 'center', flex: 'none' }}>
              <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{s.day}</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{s.date}</div>
            </div>
            <div className="grow">
              <div style={{ fontSize: 15, fontWeight: 600 }}>{s.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{s.time.split(' · ')[1]} · {s.place} · {minutes(s.drills)} menit</div>
            </div>
            <Pill>{s.level}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead title="Kelas yang saya pegang" />
      <div className="grid2">
        {mine.map((c) => (
          <Go key={c.id} href={detail('class', c.id)} className="card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8, borderRadius: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local class photo */}
            <img src={c.img} alt="" style={{ width: '100%', height: 80, objectFit: 'cover', borderRadius: 12 }} />
            <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{c.title}</div>
            <div className="mut" style={{ fontSize: 12 }}>{c.schedule}</div>
            <div className="row" style={{ justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
              <span>{c.taken}/{c.seats}</span>
              <span>{c.taken >= c.seats ? 'Penuh' : rp(c.price)}</span>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead title="Hasil laga Musim Perdana" href="/coach/game" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.id} href={detail('game', g.id)} className="row" style={{ padding: '10px 0', ...rowLine(i, GAMES.length) }}>
            <span style={{ width: 28, height: 28, borderRadius: 9, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, background: g.wl === 'M' ? '#E3F1E7' : '#FBE3D8', color: g.wl === 'M' ? '#1E6B3A' : '#8E2F0C' }}>{g.wl}</span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{g.vs}</div>
              <div className="mut" style={{ fontSize: 12 }}>{g.meta}</div>
            </div>
            <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{g.score}</span>
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title="Event OBL yang dibuka" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {events.map((e, i) => (
          <Go key={e.code} href={detail('event', e.code)} className="row" style={{ padding: '11px 0', ...rowLine(i, events.length) }}>
            <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="trophy" size={18} /></span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{e.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{e.dates} · {e.venue}</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>
    </Screen>
  );
}
