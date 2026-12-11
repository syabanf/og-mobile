'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { useActions, useStore, type Attendance } from '@/lib/store';
import { DEFAULTS, Done, NAMES, SectionHead, WEEKS, guardianOf, playerHref, rowLine } from '../_parts';
import { detail } from '@/lib/data';

const ORDER: Attendance[] = ['Hadir', 'Izin', 'Absen'];
const LOOK: Record<Attendance, [string, string]> = { Hadir: ['#111111', '#ffffff'], Izin: ['#FBE3D8', '#8E2F0C'], Absen: ['#F4F2EF', '#57524D'] };

const FAQ = [
  ['Kapan wali menerima notifikasi?', 'Setelah Simpan absensi. Wali pemain berstatus Izin atau Absen menerima pesan di aplikasi OBL dalam 1 menit.'],
  ['Bisa diubah setelah disimpan?', 'Bisa sampai 23.59 di hari yang sama. Ketuk status lagi lalu simpan ulang. Wali menerima versi terbaru.'],
  ['Apa beda Izin dan Absen?', 'Izin berarti wali sudah mengabari sebelum sesi. Absen berarti tidak hadir tanpa kabar dan dihitung di rapor kehadiran.']
];

export default function CoachAbsensi() {
  const { state, notify } = useStore();
  const actions = useActions();
  // Taps since the last save. The saved roll comes from the store, so it shows up after hydration.
  const [edits, setEdits] = useState<Record<string, Attendance>>({});
  const roll: Record<string, Attendance> = { ...Object.fromEntries(NAMES.map((n, i) => [n, DEFAULTS[i]])), ...state.roll, ...edits };
  const present = NAMES.filter((n) => roll[n] === 'Hadir').length;
  const saved = state.rollSaved && Object.keys(edits).length === 0;

  const counts = ORDER.map((st) => NAMES.filter((n) => roll[n] === st).length);
  const followUp = NAMES.filter((n) => roll[n] !== 'Hadir');
  const history = [...WEEKS, { label: 'Hari ini', present }];
  const monthRate = Math.round((history.reduce((a, w) => a + w.present, 0) / (history.length * NAMES.length)) * 100);
  const [pinged, setPinged] = useState<Record<string, boolean>>({});
  const [contact, setContact] = useState<string | null>(null);
  const ping = (name: string) => {
    setPinged((p) => ({ ...p, [name]: true }));
    setContact(null);
    notify(`Pesan ke wali ${name.split(' ')[0]} terkirim lewat chat OBL.`);
  };

  const [confirm, setConfirm] = useState(false);
  const mark = (name: string, st: Attendance) => setEdits((e) => ({ ...e, [name]: st }));
  const cycle = (name: string) => setEdits((e) => ({ ...e, [name]: ORDER[(ORDER.indexOf(roll[name]) + 1) % ORDER.length] }));
  const save = () => {
    actions.saveRoll(roll);
    setEdits({});
    setConfirm(false);
  };

  return (
    <Screen role="coach" tab="/coach/training">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow"><span className="lbl">Ball Handling · Sesi 3/4</span><h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Absensi</h1></div>
        <Go href="/coach/kehadiran" label={`${present} dari ${NAMES.length} hadir, buka rekap kehadiran`} style={{ textAlign: 'right' }}>
          <div key={present} className="pop" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{present}<span className="mut" style={{ fontSize: 16 }}>/{NAMES.length}</span></div>
          <div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>HADIR ↗</div>
        </Go>
      </div>
      <p className="mut" style={{ fontSize: 13 }}>Geser baris atau ketuk status untuk ganti. Wali menerima notifikasi setelah disimpan.</p>

      <div className="card" style={{ padding: '2px 14px' }}>
        {NAMES.map((name, i) => {
          const st = roll[name];
          return (
            <SwipeRow
              key={name}
              left={{ label: 'Hadir', icon: 'check', tone: 'ok', onAction: () => mark(name, 'Hadir') }}
              right={{ label: 'Absen', tone: 'danger', onAction: () => mark(name, 'Absen') }}
              style={{ borderRadius: 0, borderBottom: i < NAMES.length - 1 ? '1px solid rgba(17,17,17,0.06)' : undefined }}
            >
              <div className="row" style={{ gap: 10, height: 46 }}>
                <Go href={playerHref(name)} className="row grow" style={{ gap: 10 }}>
                  <span aria-hidden="true" style={{ width: 30, height: 30, borderRadius: '50%', background: 'rgba(17,17,17,0.06)', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {name.split(' ').map((w) => w[0]).join('')}
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{name}</span>
                </Go>
                <button
                  type="button"
                  onClick={() => cycle(name)}
                  aria-label={`${name}: ${st}. Ketuk untuk ganti`}
                  style={{ width: 76, height: 32, borderRadius: 999, border: 0, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: LOOK[st][0], color: LOOK[st][1] }}
                >
                  {st}
                </button>
              </div>
            </SwipeRow>
          );
        })}
      </div>
      <SwipeHint text="geser kiri Absen, kanan Hadir, ketuk status untuk Izin" />

      {saved ? (
        <Done
          title="Absensi tersimpan"
          code="ABS-BH-1112"
          body={<>{counts[0]} hadir, {counts[1]} izin, {counts[2]} absen. {followUp.length > 0 ? `Wali ${followUp.map((n) => n.split(' ')[0]).join(', ')} menerima notifikasi.` : 'Tidak ada wali yang perlu dikabari.'} Status Raka masuk ke riwayat training-nya. Ketuk status lagi untuk koreksi sampai 23.59.</>}
        >
          <Go href="/coach/game" className="btn center" style={{ height: 40, fontSize: 13 }}>Lanjut: feedback Laga 4</Go>
          <Go href="/coach" className="chip" style={{ height: 40, display: 'flex', alignItems: 'center' }}>Beranda</Go>
        </Done>
      ) : (
        <button type="button" className="btn" onClick={() => setConfirm(true)}>
          {state.rollSaved ? 'Simpan perubahan' : 'Simpan absensi'}
          <span className="arr" style={{ background: 'rgba(255,255,255,0.6)', color: '#111111' }}><Icon name="check" size={16} stroke={2.5} /></span>
        </button>
      )}

      <Sheet
        open={confirm}
        onClose={() => setConfirm(false)}
        title={state.rollSaved ? 'Simpan perubahan absensi?' : 'Simpan absensi?'}
        actions={<>
          <button type="button" className="btn center" onClick={save}>Simpan & kabari wali</button>
          <button type="button" className="chip" onClick={() => setConfirm(false)} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <KV k="Sesi" v="Ball Handling · 3/4 · Jum 11 Des" />
        <KV k="Hadir" v={`${counts[0]} pemain`} strong />
        <KV k="Izin" v={`${counts[1]} pemain`} strong />
        <KV k="Absen" v={`${counts[2]} pemain`} strong />
        <div className="divider" style={{ paddingTop: 10, fontSize: 13, lineHeight: 1.4 }}>
          {followUp.length > 0
            ? <>Notifikasi ke wali: <b>{followUp.join(', ')}</b>.</>
            : 'Semua hadir. Tidak ada notifikasi ke wali.'}
          {' '}Raka dicatat <b>{roll['Raka Pratama']}</b> di riwayat training-nya.
        </div>
      </Sheet>

      <div className="grid3">
        {ORDER.map((st, k) => (
          <Go key={st} href={`/coach/kehadiran#${st.toLowerCase()}`} className="card" style={{ padding: 12, borderRadius: 18 }}>
            <div className="num" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1, color: st === 'Hadir' ? '#111111' : st === 'Izin' ? '#A3350F' : '#57524D' }}>{counts[k]}</div>
            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 4 }}>{st}</div>
          </Go>
        ))}
      </div>

      <SectionHead title={`Rekap kehadiran tim · ${monthRate}%`} href="/coach/kehadiran" />
      <Go href="/coach/kehadiran" className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${history.length}, minmax(0, 1fr))`, gap: 8, alignItems: 'end', height: 120 }} role="img" aria-label={history.map((w) => `${w.label} ${w.present} hadir`).join(', ')}>
          {history.map((w, i) => {
            const today = i === history.length - 1;
            return (
              <div key={w.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{w.present}</span>
                <span className="grow-y" style={{ width: '100%', height: (w.present / NAMES.length) * 72, borderRadius: 8, background: today ? '#C94417' : '#111111', opacity: today ? 1 : 0.8 }} />
                <span className="mut" style={{ fontSize: 10, fontWeight: 600, textAlign: 'center', lineHeight: 1.1 }}>{w.label}</span>
              </div>
            );
          })}
        </div>
        <div className="mut" style={{ fontSize: 12 }}>Target OBL untuk kelas Foundation: 85% kehadiran per bulan.</div>
      </Go>

      <SectionHead title="Perlu ditindaklanjuti" />
      {followUp.length === 0 ? (
        <div className="card" style={{ padding: '14px 16px', fontSize: 14, fontWeight: 600 }}>Semua pemain hadir hari ini.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {followUp.map((name) => (
            <div key={name} className="card row" style={{ padding: '12px 14px' }}>
              <Go href={playerHref(name)} className="grow">
                <div style={{ fontSize: 14, fontWeight: 600 }}>{name}</div>
                <div className="mut" style={{ fontSize: 12 }}>{roll[name] === 'Izin' ? 'Izin dari wali. Kirim ringkasan materi sesi.' : 'Absen tanpa kabar. Tanyakan ke wali.'}</div>
              </Go>
              <button type="button" className={'chip' + (pinged[name] ? ' on' : '')} onClick={() => setContact(name)} style={{ height: 34, fontSize: 12 }}>
                {pinged[name] ? 'Terkirim ✓' : roll[name] === 'Izin' ? 'Kirim materi' : 'Chat wali'}
              </button>
            </div>
          ))}
        </div>
      )}

      {contact && (
        <Sheet
          open
          onClose={() => setContact(null)}
          title={roll[contact] === 'Izin' ? `Kirim materi ke ${contact.split(' ')[0]}?` : `Chat wali ${contact.split(' ')[0]}`}
          actions={<>
            <button type="button" className="btn center" onClick={() => ping(contact)}>{pinged[contact] ? 'Kirim lagi' : roll[contact] === 'Izin' ? 'Kirim materi' : 'Kirim pesan'}</button>
            <button type="button" className="chip" onClick={() => setContact(null)} style={{ height: 44 }}>Batal</button>
          </>}
        >
          <KV k="Pemain" v={<Go href={playerHref(contact)}>{contact} ↗</Go>} />
          <KV k="Penerima" v={guardianOf(contact) ? <Go href={detail('person', guardianOf(contact).id)}>{guardianOf(contact).name} ↗</Go> : `Wali ${contact.split(' ')[0]}`} />
          <KV k="Saluran" v="Chat aplikasi OBL, nomor HP disembunyikan" />
          <p style={{ fontSize: 13, lineHeight: 1.4, borderRadius: 12, background: 'rgba(17,17,17,0.05)', padding: 10 }}>
            {roll[contact] === 'Izin'
              ? 'Ringkasan sesi Ball Handling 3/4: dribel dua bola 25 menit dan pick and roll 2v2. Video latihan terlampir, ulangi 15 menit di rumah.'
              : `Halo, ${contact.split(' ')[0]} tidak hadir di Ball Handling hari ini tanpa kabar. Apakah semuanya baik? Sesi berikutnya Sen 14 Des 16.00.`}
          </p>
        </Sheet>
      )}

      <SectionHead title="Pertanyaan umum" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {FAQ.map(([q, a], i) => (
          <details key={q} style={{ padding: '12px 0', ...rowLine(i, FAQ.length) }}>
            <summary style={{ fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{q}</summary>
            <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 6 }}>{a}</p>
          </details>
        ))}
      </div>
    </Screen>
  );
}
