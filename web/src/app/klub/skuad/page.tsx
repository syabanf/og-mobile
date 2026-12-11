'use client';

import { useState } from 'react';
import { Avatar, Go, KV, Pill, Screen, Sheet, Tilt } from '@/components/ui';
import { PEOPLE } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Bar, Done, Faq, Initials, PASSED, SQUAD, SectionHead, UNAVAILABLE, playerHref } from '../_parts';

const FILTERS = ['Semua', 'Guard', 'Forward', 'Center'] as const;

const POSITIONS = ['Guard', 'Forward', 'Center'] as const;
const ROSTER_MAX = 15;

const RULES: [string, string][] = [
  ['Berapa pemain maksimal di roster?', `${ROSTER_MAX} pemain per tim. Saat ini ${SQUAD.length} terisi, jadi masih ada ${ROSTER_MAX - SQUAD.length} slot untuk transfer masuk atau pemain baru.`],
  ['Siapa yang boleh masuk roster terkunci?', 'Hanya pemain yang lolos cek skill OBL dan punya izin wali aktif. Pemain yang belum lolos tetap boleh latihan bersama klub.'],
  ['Bisakah roster diubah setelah dikunci?', 'Bisa, lewat permintaan perubahan ke OBL maksimal 2 kali per musim. Perubahan berlaku 7 hari setelah disetujui.']
];

export default function KlubSkuad() {
  const { state, update, notify } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Semua');
  const [ask, setAsk] = useState(false);
  const [justLocked, setJustLocked] = useState(false);
  const locked = state.club.rosterLocked;
  const rows = SQUAD.filter((p) => filter === 'Semua' || p[2] === filter);
  const transfer = state.club.transfer;
  const avgAge = SQUAD.reduce((sum, p) => sum + p[3], 0) / SQUAD.length;

  const lock = () => {
    update((d) => { d.club.rosterLocked = true; });
    notify(`Roster terkunci. ${PASSED} pemain dikirim ke OBL.`);
    setAsk(false);
    setJustLocked(true);
  };

  return (
    <Screen role="klub">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><span className="lbl">OBL U16 Putra Jakarta</span><h1 className="h1" style={{ marginTop: 2, fontSize: 34 }}>Skuad</h1></div>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{SQUAD.length} pemain</span>
      </div>

      <Tilt className="ink" style={{ borderRadius: 20, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <span>
            <b style={{ display: 'block', fontSize: 16 }}>{locked ? 'Roster terkunci' : 'Kunci roster 15 Des'}</b>
            <span style={{ fontSize: 12, color: '#BDB7B0' }}>{PASSED} dari {SQUAD.length} lolos cek skill{locked ? ' · terkirim ke OBL' : ''}</span>
          </span>
          <button
            type="button"
            className="btn center"
            onClick={() => setAsk(true)}
            disabled={locked}
            style={{ height: 40, padding: '0 16px', fontSize: 12, background: locked ? '#2A2622' : '#C94417', color: locked ? '#BDB7B0' : '#ffffff' }}
          >
            {locked ? 'Terkunci' : 'Kunci'}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${SQUAD.length}, minmax(0, 1fr))`, gap: 3 }} aria-hidden="true">
          {SQUAD.map((p) => <div key={p[0]} style={{ height: 6, borderRadius: 3, background: p[4] ? '#E5582B' : '#3A3530' }} />)}
        </div>
      </Tilt>

      {justLocked && (
        <Done title="Roster terkunci" sub={`${PASSED} pemain terkirim ke OBL · nomor ROS-GM-U16`}
          actions={<>
            <Go href="/klub/notifikasi" className="btn center" style={{ height: 40, fontSize: 13 }}>Pantau review OBL</Go>
            <button type="button" className="chip" onClick={() => setJustLocked(false)} style={{ height: 40 }}>Tutup</button>
          </>}>
          <KV k="Lolos cek skill" v={`${PASSED} pemain`} />
          <KV k="Tidak masuk roster" v={`${SQUAD.length - PASSED} pemain · tetap boleh latihan`} />
        </Done>
      )}

      <div id="roster" style={{ display: 'flex', gap: 8 }}>
        {FILTERS.map((f) => (
          <button key={f} type="button" className={'chip' + (f === filter ? ' on' : '')} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      <div className="card" style={{ padding: '2px 14px' }}>
        {rows.map(([no, name, pos, age, passed]) => (
          <Go key={no} href={playerHref(name)} className="row" style={{ height: 50, borderBottom: '1px solid rgba(17,17,17,0.06)' }}>
            <span style={{ width: 34, fontSize: 20, fontWeight: 700, color: '#A3350F' }}>{no}</span>
            <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{name}</b><span className="mut" style={{ fontSize: 12 }}>{pos} · {age} th · izin wali ✓</span></span>
            <Pill tone={passed ? 'ok' : 'warn'}>{passed ? 'Lolos' : 'Cek 13 Des'}</Pill>
          </Go>
        ))}
      </div>

      <Go href="/klub/transfer" className="card row" style={{ padding: '12px 14px' }}>
        <Avatar src={PEOPLE.satya.photo} alt={PEOPLE.satya.name} size={40} />
        <span className="grow">
          <b style={{ display: 'block', fontSize: 15 }}>Transfer masuk &amp; keluar</b>
          <span className="mut" style={{ fontSize: 12.5 }}>
            {transfer === 'open' ? 'Satya Mahendra menunggu keputusan · tenggat 18 Des' : transfer === 'accepted' ? 'Satya Mahendra diterima · review OBL' : 'Transfer Satya ditolak'}
          </span>
        </span>
        <Pill tone={transfer === 'open' ? 'warn' : transfer === 'accepted' ? 'ok' : 'muted'}>{transfer === 'open' ? '2 aktif' : '1 aktif'}</Pill>
      </Go>

      <SectionHead lbl="Komposisi posisi" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {POSITIONS.map((pos) => {
          const n = SQUAD.filter((p) => p[2] === pos).length;
          const ok = SQUAD.filter((p) => p[2] === pos && p[4]).length;
          return (
            <button key={pos} type="button" aria-pressed={filter === pos} onClick={() => { setFilter(pos); document.getElementById('roster')?.scrollIntoView({ behavior: 'smooth' }); }}
              style={{ display: 'flex', flexDirection: 'column', gap: 6, border: 0, background: 'transparent', padding: 0, textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: 13 }}>
                <b>{pos}</b>
                <span className="mut num">{n} pemain · {ok} lolos ›</span>
              </span>
              <span style={{ width: '100%' }}><Bar value={n / SQUAD.length} color={pos === 'Guard' ? '#C94417' : pos === 'Forward' ? '#111111' : '#D99A6C'} /></span>
            </button>
          );
        })}
        <div className="divider" />
        <div className="grid3" style={{ fontSize: 12 }}>
          <Go href="/klub/statistik"><div className="mut">Rata-rata usia</div><b className="num" style={{ fontSize: 15 }}>{avgAge.toLocaleString('id-ID', { maximumFractionDigits: 1 })} th</b></Go>
          <Go href="/klub/transfer"><div className="mut">Slot tersisa</div><b className="num" style={{ fontSize: 15 }}>{ROSTER_MAX - SQUAD.length}</b></Go>
          <Go href="/klub/notifikasi"><div className="mut">Izin wali</div><b className="num" style={{ fontSize: 15 }}>{SQUAD.length}/{SQUAD.length}</b></Go>
        </div>
      </div>

      <SectionHead lbl="Cedera & izin minggu ini" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {UNAVAILABLE.map((p, i) => (
          <Go key={p.name} href={playerHref(p.name)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <Initials name={p.name} />
            <span className="grow"><b style={{ display: 'block', fontSize: 14.5 }}>{p.name}</b><span className="mut" style={{ fontSize: 12 }}>{p.why}</span></span>
            <Pill tone={p.tone}>{p.until}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Aturan roster OBL" />
      <Faq items={RULES} />

      <Sheet open={ask} onClose={() => setAsk(false)} title="Kunci roster sekarang?"
        actions={<>
          <button type="button" className="btn center" onClick={lock}>Kunci dan kirim ke OBL</button>
          <button type="button" className="chip" onClick={() => setAsk(false)} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Pemain dikirim" v={`${PASSED} lolos cek skill`} strong />
        <KV k="Tidak ikut" v={SQUAD.filter((p) => !p[4]).map((p) => p[1]).join(', ')} />
        <KV k="Batas OBL" v="15 Des 23.59" />
        <span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>Setelah dikunci, perubahan roster hanya lewat permintaan ke OBL, maksimal 2 kali per musim.</span>
      </Sheet>
    </Screen>
  );
}
