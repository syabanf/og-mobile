'use client';

import { useState } from 'react';
import { ArrowButton, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { detail } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { Bar, Chevron, Done, SESSIONS, SectionHead, VIDEOS, rowLine } from '../_parts';
import { CrudSheets, NewPill, crudSwipe, useCrud, type Field } from '../_crud';

const GEAR = [
  { id: 'bola', name: 'Bola ukuran 6', need: '16 bola', note: '2 bola kempis, pompa di gudang' },
  { id: 'cone', name: 'Cone', need: '20 buah', note: 'Rak kiri ruang alat' },
  { id: 'rompi', name: 'Rompi latihan 2 warna', need: '8 oranye, 8 hitam', note: 'Dicuci Kamis, ambil di kantor klub' },
  { id: 'timer', name: 'Shot clock & peluit', need: '1 set', note: 'Baterai shot clock diganti 05 Des' }
];

const minutes = (drills: string[][]) => drills.reduce((sum, [m]) => sum + parseInt(m, 10), 0);
const sessionLabel = (s: (typeof SESSIONS)[number]) => `${s.day} ${s.date} · ${s.title}`;

const DRILL_FIELDS: Field[] = [
  { key: 'session', label: 'Sesi', type: 'select', options: SESSIONS.map(sessionLabel) },
  { key: 'name', label: 'Nama drill', placeholder: 'Contoh: Shell drill 4v4' },
  { key: 'minutes', label: 'Durasi (menit)', type: 'number', min: 5, max: 90, placeholder: '20' }
];
const GEAR_FIELDS: Field[] = [
  { key: 'name', label: 'Nama alat', placeholder: 'Contoh: Tangga agility' },
  { key: 'need', label: 'Jumlah', placeholder: 'Contoh: 2 buah' },
  { key: 'note', label: 'Catatan lokasi', placeholder: 'Contoh: lemari biru ruang alat' }
];

/* Six players get the clinic offer. Raka's guardian answers through the store; the other five are fixed demo answers. */
const OTHERS_APPROVED = 2;
const OTHERS_WAITING = 3;

export default function CoachTraining() {
  const { state } = useStore();
  const actions = useActions();
  const [day, setDay] = useState(2);
  const cur = SESSIONS[day];
  const clinic = state.consents.find((c) => c.id === 'clinic-raka');
  const raka = clinic?.status ?? 'pending';
  const [ready, setReady] = useState<Record<string, boolean>>({ timer: true });
  const [sheet, setSheet] = useState<null | 'clinic' | (typeof VIDEOS)[number]>(null);
  const drills = useCrud('coachDrills');
  const gear = useCrud('coachGear');
  const materials = useCrud('coachMaterials');
  const added = (s: (typeof SESSIONS)[number]) => drills.items.filter((d) => d.session === sessionLabel(s));
  const loads = SESSIONS.map((s) => minutes(s.drills) + added(s).reduce((a, d) => a + Number(d.minutes), 0));
  const maxLoad = Math.max(...loads);
  const totalLoad = loads.reduce((a, b) => a + b, 0);
  const readyCount = GEAR.filter((g) => ready[g.id]).length + gear.items.filter((g) => g.ready).length;
  const gearTotal = GEAR.length + gear.items.length;
  const recent = state.training.slice(0, 3);
  const shared = (id: string) => materials.items.some((m) => m.videoId === id);

  const share = (v: (typeof VIDEOS)[number]) => {
    materials.add({ title: v.title, meta: v.meta, img: v.img, pos: v.pos, videoId: v.id, group: 'U15', note: 'Dibagikan dari Training' }, `Materi "${v.title}" untuk U15`);
    setSheet(null);
  };
  const offer = () => {
    actions.offerClinic();
    setSheet(null);
  };

  return (
    <Screen role="coach">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><span className="lbl">Garuda Muda · U15</span><h1 className="h1" style={{ marginTop: 2 }}>Training</h1></div>
        <Go href="/coach/absensi" className="pill" style={{ background: '#111111', color: '#ffffff' }}>Absensi ↗</Go>
      </div>

      <SectionHead title="Sesi 14 sampai 23 Des" href="/coach/jadwal" more="JADWAL LENGKAP ↗" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
        {SESSIONS.map((s, k) => {
          const on = k === day;
          return (
            <button
              key={s.date}
              type="button"
              aria-pressed={on}
              aria-label={`${s.day} ${s.date}: ${s.title}`}
              onClick={() => setDay(k)}
              style={{ height: 60, borderRadius: 16, border: `1px solid ${on ? '#111111' : 'rgba(255,255,255,0.85)'}`, background: on ? '#111111' : 'rgba(255,255,255,0.66)', color: on ? '#ffffff' : '#111111', cursor: 'pointer' }}
            >
              <div style={{ fontSize: 11, fontWeight: 600 }}>{s.day}</div>
              <div className="num" style={{ fontSize: 18, fontWeight: 600 }}>{s.date}</div>
            </button>
          );
        })}
      </div>

      <Tilt className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local banner photo */}
        <img src="/img/gym.jpg" alt="GOR tempat latihan" style={{ width: '100%', height: 96, objectFit: 'cover', borderRadius: 14 }} />
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="lbl">{cur.time}</span>
          <span className="pill" style={{ background: 'rgba(17,17,17,0.06)', color: '#111111' }}>{cur.level}</span>
        </div>
        <div style={{ fontSize: 19, fontWeight: 700, textTransform: 'uppercase' }}>{cur.title}</div>
        <div className="mut" style={{ fontSize: 13 }}>{cur.place} · {cur.count}</div>
        <div className="divider" style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 10 }}>
          {cur.drills.map(([min, name]) => (
            <div key={name} className="row" style={{ gap: 10, fontSize: 14 }}>
              <span className="num mut" style={{ width: 44, fontSize: 12 }}>{min}</span>
              <span className="grow">{name}</span>
            </div>
          ))}
          {added(cur).map((d) => (
            <SwipeRow key={d.id} {...crudSwipe(drills, d)} style={{ borderRadius: 8 }}>
              <button type="button" onClick={() => drills.setMode({ kind: 'edit', item: d })} className="row" style={{ width: '100%', gap: 10, fontSize: 14, border: 0, background: 'none', padding: '2px 0', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
                <span className="num mut" style={{ width: 44, fontSize: 12 }}>{String(d.minutes)}′</span>
                <span className="grow">{String(d.name)}</span>
                <NewPill />
              </button>
            </SwipeRow>
          ))}
          {added(cur).length > 0 && <SwipeHint text="geser drill: kiri hapus, kanan ubah" />}
          <button type="button" className="chip" onClick={() => drills.setMode({ kind: 'add' })} style={{ height: 34, fontSize: 12, alignSelf: 'flex-start', marginTop: 4 }}>+ Tambah drill</button>
        </div>
        {cur.cls && (
          <Go href={detail('class', cur.cls)} className="divider row" style={{ paddingTop: 10, fontSize: 13, fontWeight: 600 }}>
            <span className="grow">Lihat kelas, peserta dan harga</span>
            <Chevron />
          </Go>
        )}
      </Tilt>

      <CrudSheets crud={drills} fields={DRILL_FIELDS} noun="drill" labelOf={(it) => String(it.name)} defaults={{ session: sessionLabel(cur) }} />

      <div className="ink" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Tawarkan sesi tambahan</span>
        <div style={{ fontSize: 16, fontWeight: 600 }}>Klinik shooting · Rab 23 Des, 16.00</div>
        <div style={{ fontSize: 13, color: '#CFC8C0' }}>6 pemain dengan 3PT di bawah 30%. Pemain U18 butuh izin wali sebelum ikut.</div>
        {state.clinicOffered ? (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {raka === 'approved' && <Go href={detail('consent', 'clinic-raka')} className="pill" style={{ background: '#E3F1E7', color: '#1E6B3A' }}>Wali Raka setuju ↗</Go>}
            {raka === 'pending' && <Go href={detail('consent', 'clinic-raka')} className="pill" style={{ background: 'rgba(255,255,255,0.12)', color: '#ffffff' }}>Menunggu wali Raka ↗</Go>}
            {raka === 'declined' && <Go href={detail('consent', 'clinic-raka')} className="pill" style={{ background: '#FBE3D8', color: '#8E2F0C' }}>Wali Raka menolak ↗</Go>}
            <span className="pill" style={{ background: '#E3F1E7', color: '#1E6B3A' }}>{OTHERS_APPROVED} wali lain setuju</span>
            <span className="pill" style={{ background: 'rgba(255,255,255,0.12)', color: '#ffffff' }}>{OTHERS_WAITING} menunggu</span>
          </div>
        ) : (
          <ArrowButton onClick={() => setSheet('clinic')} style={{ height: 44, fontSize: 13 }}>Kirim permintaan izin</ArrowButton>
        )}
      </div>
      {state.clinicOffered && raka === 'pending' && (
        <Done title="Permintaan izin klinik terkirim" body="6 wali menerima permintaan di aplikasi OBL. Pemain baru masuk daftar klinik setelah walinya setuju. Status tiap wali muncul di Notifikasi.">
          <Go href={detail('consent', 'clinic-raka')} className="btn center" style={{ height: 40, fontSize: 13 }}>Status izin Raka</Go>
          <Go href="/coach/notifikasi" className="chip" style={{ height: 40, display: 'flex', alignItems: 'center' }}>Notifikasi</Go>
        </Done>
      )}

      <Sheet
        open={sheet === 'clinic'}
        onClose={() => setSheet(null)}
        title="Kirim permintaan izin klinik?"
        actions={<>
          <button type="button" className="btn center" onClick={offer}>Kirim ke 6 wali</button>
          <button type="button" className="chip" onClick={() => setSheet(null)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <KV k="Sesi" v="Klinik shooting" />
        <KV k="Waktu" v="Rab 23 Des · 16.00, 60 menit" />
        <KV k="Tempat" v="GOR Bulungan" />
        <KV k="Biaya" v="Rp0" strong />
        <KV k="Penerima" v="Wali 6 pemain, termasuk Ibu Sari" />
        <span className="mut" style={{ fontSize: 12 }}>Dipilih dari pemain dengan 3PT di bawah 30%. Pemain di bawah 18 tahun hanya ikut bila walinya setuju.</span>
      </Sheet>

      <SectionHead title={`Beban latihan · ${totalLoad} menit`} href="/coach/jadwal" more="JADWAL ↗" />
      <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SESSIONS.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end', height: 110 }}>
          {SESSIONS.map((s, k) => (
            <button key={s.date} type="button" onClick={() => setDay(k)} aria-label={`${s.day} ${s.date}: ${loads[k]} menit`} style={{ height: '100%', border: 0, padding: 0, background: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
              <span className="num" style={{ fontSize: 11, fontWeight: 600, color: '#57524D' }}>{loads[k]}′</span>
              <span className="grow-y" style={{ width: '100%', height: `${(loads[k] / maxLoad) * 70}px`, borderRadius: 8, background: k === day ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: '#111111' }}>{s.day}</span>
            </button>
          ))}
        </div>
        <div className="mut" style={{ fontSize: 12 }}>Rata-rata {Math.round(totalLoad / SESSIONS.length)} menit per sesi. Sesi Rabu 23 Des ditambah klinik shooting 60 menit bagi yang disetujui wali.</div>
      </div>

      <SectionHead title="Materi untuk pemain" href="/coach/materi" />
      <div className="hscroll" style={{ gap: 10, scrollSnapType: 'x mandatory', scrollPaddingLeft: 20 }}>
        {VIDEOS.map((v) => (
          <div key={v.id} className="card" style={{ flex: 'none', width: 200, padding: 10, display: 'flex', flexDirection: 'column', gap: 8, scrollSnapAlign: 'start' }}>
            <Go href={`/coach/materi#${v.id}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ position: 'relative', height: 100, borderRadius: 14, overflow: 'hidden' }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local thumbnail */}
                <img src={v.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: v.pos }} />
                <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(10,8,7,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ width: 36, height: 36, borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#C94417"><path d="M7 4l13 8-13 8z" /></svg>
                  </span>
                </span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{v.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{v.meta}</div>
            </Go>
            {shared(v.id)
              ? <Go href="/coach/materi" className="chip on" style={{ height: 32, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Dibagikan ↗</Go>
              : <button type="button" className="chip" onClick={() => setSheet(v)} style={{ height: 32, fontSize: 12 }}>Bagikan ke U15</button>}
          </div>
        ))}
      </div>

      {sheet && sheet !== 'clinic' && (
        <Sheet
          open
          onClose={() => setSheet(null)}
          title="Bagikan materi ke U15?"
          actions={<>
            <button type="button" className="btn center" onClick={() => share(sheet)}>Bagikan</button>
            <button type="button" className="chip" onClick={() => setSheet(null)} style={{ height: 44 }}>Batal</button>
          </>}
        >
          <KV k="Materi" v={sheet.title} />
          <KV k="Durasi" v={sheet.meta.split(' · ')[0]} />
          <KV k="Penerima" v="12 pemain U15 & walinya" strong />
          <span className="mut" style={{ fontSize: 12 }}>Materi masuk ke daftar Materi dan bisa ditarik kembali dari sana.</span>
        </Sheet>
      )}

      <SectionHead title={`Ruang & alat · ${readyCount}/${gearTotal} siap`} onMore={() => gear.setMode({ kind: 'add' })} more="+ TAMBAH" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {GEAR.map((g, i) => (
          <label key={g.id} className="row" style={{ padding: '11px 0', cursor: 'pointer', ...rowLine(i, GEAR.length) }}>
            <input type="checkbox" checked={!!ready[g.id]} onChange={() => setReady((r) => ({ ...r, [g.id]: !r[g.id] }))} style={{ width: 20, height: 20, accentColor: '#1E6B3A', flex: 'none' }} />
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600, textDecoration: ready[g.id] ? 'line-through' : undefined }}>{g.name} · {g.need}</span>
              <span className="mut" style={{ fontSize: 12 }}>{g.note}</span>
            </span>
          </label>
        ))}
        {gear.items.map((g) => (
          <SwipeRow key={g.id} {...crudSwipe(gear, g)} style={{ borderRadius: 0, borderTop: '1px solid rgba(17,17,17,0.08)' }}>
            <div className="row" style={{ padding: '11px 0' }}>
              <input type="checkbox" aria-label={`${String(g.name)} siap`} checked={!!g.ready} onChange={() => gear.edit(g.id, { ready: !g.ready }, `Alat "${String(g.name)}"`)} style={{ width: 20, height: 20, accentColor: '#1E6B3A', flex: 'none' }} />
              <button type="button" className="grow" onClick={() => gear.setMode({ kind: 'edit', item: g })} style={{ border: 0, background: 'none', padding: 0, textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600, textDecoration: g.ready ? 'line-through' : undefined }}>{String(g.name)} · {String(g.need)}</span>
                <span className="mut" style={{ fontSize: 12 }}>{String(g.note)}</span>
              </button>
              <NewPill />
            </div>
          </SwipeRow>
        ))}
        <div style={{ padding: '4px 0 12px' }}><Bar value={(readyCount / gearTotal) * 100} color="#1E6B3A" /></div>
      </div>
      <CrudSheets crud={gear} fields={GEAR_FIELDS} noun="alat" labelOf={(it) => String(it.name)} extra={{ ready: false }} />

      <SectionHead title="Sesi terakhir · kehadiran Raka" href="/coach/pemain" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {recent.map((t, i) => (
          <Go key={t.meta + i} href={detail('training', i)} className="row" style={{ padding: '11px 0', ...rowLine(i, recent.length) }}>
            <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="calendar" size={18} /></span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{t.meta}</div>
            </div>
            <Pill tone={t.status === 'Hadir' ? 'ok' : t.status === 'Izin' ? 'warn' : 'muted'}>{t.status}</Pill>
            <Chevron />
          </Go>
        ))}
      </div>
    </Screen>
  );
}
