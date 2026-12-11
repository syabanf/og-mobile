'use client';

import { useState } from 'react';
import { Avatar, BackLink, FlipCard, Go, Screen } from '@/components/ui';
import { GAMES, PEOPLE, RAKA, detail } from '@/lib/data';
import { allRegistrations, useStore } from '@/lib/store';
import { Bar, Chevron, Initials, SQUAD, SectionHead, GUARDIANS, RegRow, playerHref, rowLine } from '../_parts';

const GROUPS = ['Semua', 'Guard', 'Forward', 'Center'] as const;
const group = (pos: string) => (/guard/i.test(pos) ? 'Guard' : /forward/i.test(pos) ? 'Forward' : 'Center');

/* Season lines for the squad, same numbers as the Laga 4 box score where they overlap. */
const LINE: Record<string, string> = {
  'Raka Pratama': '12,4 PTS · 5,3 AST', 'Bima Santoso': '10,8 PTS · 8,2 REB', 'Dafa Ramli': '7,5 PTS · 2,6 STL',
  'Yoga Saputra': '5,9 PTS · 3,8 REB', 'Kevin Halim': '6,1 PTS · 6,4 REB', 'Gilang Ramadhan': '8,0 PTS · 2,1 AST'
};

/* Player cards: attributes on the back plus the coach's last note. Raka's note comes from the store. */
const CARDS: { name: string; attrs: [string, number][]; note: string }[] = [
  { name: 'Raka Pratama', attrs: RAKA.attrs.map((a) => [a.k, a.v] as [string, number]), note: '' },
  { name: 'Bima Santoso', attrs: [['ATLETIK', 81], ['KARAKTER', 77], ['IQ', 70], ['SKILL', 68]], note: 'Box out konsisten. Free throw: tekuk lutut sebelum melepas bola.' },
  { name: 'Dafa Ramli', attrs: [['ATLETIK', 74], ['KARAKTER', 90], ['IQ', 79], ['SKILL', 66]], note: 'Komunikasi defense paling aktif. Kurangi turnover saat ditekan dua orang.' },
  { name: 'Yoga Saputra', attrs: [['ATLETIK', 83], ['KARAKTER', 72], ['IQ', 64], ['SKILL', 61]], note: 'Lari transisi cepat. Layup tangan kiri tiap sesi, masih 3/10.' },
  { name: 'Kevin Halim', attrs: [['ATLETIK', 78], ['KARAKTER', 80], ['IQ', 69], ['SKILL', 63]], note: 'Izin cedera pergelangan. Cek dengan wali sebelum sesi Sabtu.' },
  { name: 'Gilang Ramadhan', attrs: [['ATLETIK', 76], ['KARAKTER', 66], ['IQ', 73], ['SKILL', 70]], note: 'Absen 2 kali bulan ini. Bicarakan jadwal sekolah dengan walinya.' }
];

const STAFF = [
  { id: 'dimas', role: 'Pelatih kepala' },
  { id: 'rina', role: 'Pelatih fisik' }
] as const;

export default function CoachTim() {
  const { state } = useStore();
  const [filter, setFilter] = useState<(typeof GROUPS)[number]>('Semua');
  const shown = SQUAD.filter((p) => filter === 'Semua' || group(p.pos) === filter);
  const wins = GAMES.filter((g) => g.wl === 'M').length;
  const pending = state.assessment.sent ? 4 : 5;
  const names = SQUAD.map((p) => p.name);
  const regs = allRegistrations(state).filter((r) => names.includes(r.player));

  return (
    <Screen role="coach" tab="/coach">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow"><span className="lbl">Garuda Muda BC</span><h1 className="h1" style={{ fontSize: 26 }}>Tim U15</h1></div>
        <Go href="/coach/absensi" className="pill" style={{ background: '#111111', color: '#ffffff' }}>Absensi ↗</Go>
      </div>

      <div className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span className="lbl">Musim Perdana U15 Jakarta</span>
        <div className="grid3">
          <a href="#skuad" style={{ display: 'block' }}>
            <div className="num" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{SQUAD.length}</div>
            <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>pemain ↓</div>
          </a>
          <Go href="/coach/jadwal">
            <div className="num" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{wins}M {GAMES.length - wins}K</div>
            <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>rekor laga ↗</div>
          </Go>
          <Go href="/coach/asesmen">
            <div className="num" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, color: '#F29A74' }}>{pending}</div>
            <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>asesmen tertunda ↗</div>
          </Go>
        </div>
        <Go href="/coach/kehadiran" className="divider row" style={{ paddingTop: 10, fontSize: 13 }}>
          <span className="grow">Kehadiran latihan bulan ini dan pemain yang perlu dicek</span>
          <span aria-hidden="true">↗</span>
        </Go>
      </div>

      <SectionHead title={`Kartu pemain · ${CARDS.length}`} />
      <div className="hscroll" style={{ gap: 10, scrollSnapType: 'x mandatory', scrollPaddingLeft: 20 }}>
        {CARDS.map((c) => {
          const p = SQUAD.find((x) => x.name === c.name)!;
          const note = c.name === RAKA.name ? state.feedback[0]?.note ?? 'Belum ada catatan.' : c.note;
          return (
            <FlipCard
              key={c.name}
              height={196}
              label={`Balik kartu ${c.name}`}
              style={{ flex: 'none', width: 220, scrollSnapAlign: 'start' }}
              front={
                <div className="ink" style={{ padding: 16, borderRadius: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <span className="num" style={{ fontSize: 40, fontWeight: 700, lineHeight: 1, color: '#F29A74' }}>{p.no}</span>
                    {c.name === RAKA.name ? <Avatar src={RAKA.photo} alt="" size={44} /> : <Initials name={c.name} size={44} />}
                  </div>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.1 }}>{c.name}</div>
                    <div className="mut" style={{ fontSize: 12, marginTop: 2 }}>{p.pos}</div>
                    <div className="num" style={{ fontSize: 12, fontWeight: 600, marginTop: 6 }}>{LINE[c.name]}</div>
                  </div>
                </div>
              }
              back={
                <div className="card" style={{ padding: 14, borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {c.attrs.map(([k, v]) => (
                    <div key={k} style={{ display: 'grid', gridTemplateColumns: '64px 1fr 22px', gap: 6, alignItems: 'center', fontSize: 10, fontWeight: 600 }}>
                      <span>{k}</span><Bar value={v} /><span className="num" style={{ textAlign: 'right' }}>{v}</span>
                    </div>
                  ))}
                  <p className="mut" style={{ fontSize: 11.5, lineHeight: 1.35, marginTop: 2, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>{note}</p>
                  <Go href={playerHref(c.name)} style={{ fontSize: 12, fontWeight: 700, color: '#A3350F', marginTop: 'auto' }}>Profil lengkap ↗</Go>
                </div>
              }
            />
          );
        })}
      </div>

      <div className="seg" style={{ gridTemplateColumns: `repeat(${GROUPS.length}, minmax(0, 1fr))` }} role="group" aria-label="Filter posisi">
        {GROUPS.map((g) => (
          <button key={g} type="button" className={filter === g ? 'on' : undefined} aria-pressed={filter === g} onClick={() => setFilter(g)}>{g}</button>
        ))}
      </div>

      <span id="skuad" />
      <SectionHead title={`Skuad · ${shown.length} pemain`} />
      <div className="card" style={{ padding: '2px 16px' }}>
        {shown.map((p, i) => {
          const href = playerHref(p.name);
          return (
            <Go key={p.name} href={href} className="row" style={{ padding: '10px 0', ...rowLine(i, shown.length) }}>
              <span className="num mut" style={{ width: 26, fontSize: 13, fontWeight: 600, flex: 'none' }}>#{p.no}</span>
              {p.name === RAKA.name ? <Avatar src={RAKA.photo} alt="" size={36} /> : <Initials name={p.name} />}
              <div className="grow" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{p.name}</div>
                <div className="mut" style={{ fontSize: 12 }}>{p.pos}{LINE[p.name] ? ` · ${LINE[p.name]}` : ''}</div>
              </div>
              <Chevron />
            </Go>
          );
        })}
      </div>

      <SectionHead title="Wali yang terhubung" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {Object.entries(GUARDIANS).filter(([first]) => SQUAD.some((p) => p.name.startsWith(first + ' '))).map(([first, g], i, arr) => (
          <Go key={g.id} href={detail('person', g.id)} className="row" style={{ padding: '10px 0', ...rowLine(i, arr.length) }}>
            {g.id === 'sari' ? <Avatar src={PEOPLE.sari.photo} alt="" size={36} /> : <Initials name={g.name} />}
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{g.name}</div>
              <div className="mut" style={{ fontSize: 12 }}>Wali {first} · chat lewat OBL</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title="Staf pelatih" />
      <div className="grid2">
        {STAFF.map((c) => (
          <Go key={c.id} href={detail('coach', c.id)} className="card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10, borderRadius: 18 }}>
            <Avatar src={PEOPLE[c.id].photo} alt="" size={40} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{PEOPLE[c.id].name}</div>
              <div className="mut" style={{ fontSize: 11 }}>{c.role}</div>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead title="Hasil laga" href="/coach/game" />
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

      <SectionHead title="Pendaftaran OBL pemain" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {regs.length === 0 && <div className="mut" style={{ padding: '12px 0', fontSize: 13 }}>Belum ada pemain skuad yang mendaftar event OBL.</div>}
        {regs.map((r, i) => <RegRow key={r.regNo} r={r} last={i === regs.length - 1} />)}
      </div>
    </Screen>
  );
}
