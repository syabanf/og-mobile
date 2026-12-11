'use client';

import { useState } from 'react';
import { ArrowButton, Avatar, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { NEWS, detail } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Bar, Done, Initials, PASSED, SQUAD, LEAGUES, OWN_CLUB, SCORERS, STANDINGS, SectionHead, Title, clubSlug, playerHref } from '../_parts';

const TABS = ['Klasemen', 'Jadwal', 'Pendaftaran'] as const;

const GAMES = [
  { day: 'SAB', date: '19', vs: 'vs Elang Timur', meta: '16.00 · GOR Cempaka Putih · kandang', result: 'Laga 5', tone: 'ink', href: '/klub/kalender' },
  { day: 'MIN', date: '27', vs: 'vs Satria Selatan', meta: '10.00 · GOR Bulungan · tandang', result: 'Laga 6', tone: 'muted', href: '/klub/kalender' },
  { day: 'SAB', date: '12', vs: 'vs Rajawali Utara', meta: 'Laga 4 · MVP: Raka Pratama', result: 'M 68–61', tone: 'ok', href: detail('game', 'g4') },
  { day: 'MIN', date: '06', vs: 'vs Satria Selatan', meta: 'Laga 3', result: 'K 55–63', tone: 'warn', href: detail('game', 'g3') }
] as const;

/** League sign-ups mapped to the closest OBL event page. */
const LEAGUE_EVENT: Record<string, string> = { u16b: 'OBL-U16-JKT', u12: 'OBL-U12-SBY' };

/** Garuda Muda BC per-game averages next to the league average. */
const TEAM_STATS: [string, number, number, string][] = [
  ['Poin', 64.8, 59.6, ''],
  ['Rebound', 38.5, 36.1, ''],
  ['Assist', 15.3, 12.8, ''],
  ['Turnover', 14.0, 15.7, 'lebih kecil lebih baik']
];

const COLS = { display: 'grid', gridTemplateColumns: '24px 1fr 44px 44px', gap: 8 } as const;

export default function KlubLiga() {
  const { state, update, notify } = useStore();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Klasemen');
  const [pick, setPick] = useState<(typeof LEAGUES)[number] | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const joined = state.club.leagueJoined;

  const join = () => {
    if (!pick) return;
    const l = pick;
    update((d) => { d.club.leagueJoined[l.id] = true; });
    notify(`Tim didaftarkan ke ${l.title}.`);
    setDone(l.id);
    setPick(null);
  };

  return (
    <Screen role="klub">
      <Title lbl="Kompetisi klub">Liga</Title>
      <div className="seg" role="tablist" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={t === tab} className={t === tab ? 'on' : undefined} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {tab === 'Klasemen' && (
        <>
          <div className="card" style={{ padding: '8px 16px' }}>
            <div style={{ ...COLS, padding: '8px 0', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: '#57524D' }}>
              <span>#</span><span>KLUB · U15 JAKARTA</span><span style={{ textAlign: 'right' }}>M–K</span><span style={{ textAlign: 'right' }}>POIN</span>
            </div>
            {STANDINGS.map(([club, wl, pts], i) => {
              const own = club === OWN_CLUB;
              const look = { ...COLS, alignItems: 'center', height: 42, borderTop: '1px solid rgba(17,17,17,0.08)', fontSize: 14, fontWeight: own ? 700 : 500, color: own ? '#A3350F' : '#111111' } as const;
              const cells = <><span className="num">{i + 1}</span><span>{club}</span><span className="num" style={{ textAlign: 'right' }}>{wl}</span><span className="num" style={{ textAlign: 'right' }}>{pts}</span></>;
              return <Go key={club} href={own ? '/klub/statistik' : `/klub/liga/${clubSlug(club)}`} style={look}>{cells}</Go>;
            })}
          </div>
          <div className="mut" style={{ fontSize: 12 }}>4 klub teratas lolos ke babak final Maret 2027.</div>
        </>
      )}

      {tab === 'Jadwal' && GAMES.map((g) => (
        <Go key={g.result} href={g.href} className="card row" style={{ padding: '12px 16px' }}>
          <div style={{ width: 44, textAlign: 'center' }}><div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{g.day}</div><div className="num" style={{ fontSize: 18, fontWeight: 600 }}>{g.date}</div></div>
          <div className="grow"><div style={{ fontSize: 15, fontWeight: 600 }}>{g.vs}</div><div className="mut" style={{ fontSize: 12 }}>{g.meta}</div></div>
          <span className="num"><Pill tone={g.tone}>{g.result}</Pill></span>
        </Go>
      ))}

      {tab === 'Pendaftaran' && done && (() => {
        const l = LEAGUES.find((x) => x.id === done)!;
        return (
          <Done title="Pendaftaran tim terkirim" sub={`${l.title} · OBL memverifikasi dalam 3 hari kerja`}
            actions={<>
              <Go href="/klub/notifikasi" className="btn center" style={{ height: 42, fontSize: 13 }}>Pantau status</Go>
              <button type="button" className="chip" onClick={() => setDone(null)} style={{ height: 42 }}>Tutup</button>
            </>}>
            <KV k="Nomor pendaftaran" v={`TIM-${l.id.toUpperCase()}-GM`} strong />
            <KV k="Roster dikirim" v={`${SQUAD.length} pemain`} />
            <KV k="Biaya" v="Rp0" />
          </Done>
        );
      })()}

      {tab === 'Pendaftaran' && LEAGUES.map((o) => (
        <div key={o.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Go href={detail('event', LEAGUE_EVENT[o.id])} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="row" style={{ justifyContent: 'space-between' }}><span className="lbl">{o.code}</span><Icon name="chevron" size={16} /></span>
            <span style={{ fontSize: 17, fontWeight: 700 }}>{o.title}</span>
            <span className="mut" style={{ fontSize: 13 }}>{o.meta}</span>
          </Go>
          {joined[o.id]
            ? <span style={{ alignSelf: 'flex-start' }}><Pill tone="ok">Terdaftar · menunggu verifikasi OBL</Pill></span>
            : <ArrowButton onClick={() => setPick(o)} style={{ height: 44, padding: '0 6px 0 18px', fontSize: 13 }}>Daftarkan tim</ArrowButton>}
        </div>
      ))}

      <SectionHead lbl="Top skor liga" onClick={() => setTab('Klasemen')} action="KLASEMEN ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {SCORERS.map((p, i) => {
          const own = p.club.startsWith('Garuda');
          const href = own || p.name === 'Satya Mahendra' ? playerHref(p.name) : `/klub/liga/${clubSlug(p.club)}`;
          const look = { padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined };
          const cells = (
            <>
              <span className="num" style={{ width: 18, fontSize: 15, fontWeight: 600, color: i === 0 ? '#C94417' : '#57524D' }}>{i + 1}</span>
              {p.photo ? <Avatar src={p.photo} alt={p.name} size={36} /> : <Initials name={p.name} dark={!own} />}
              <span className="grow"><b style={{ display: 'block', fontSize: 14.5, color: own ? '#A3350F' : undefined }}>{p.name}</b><span className="mut" style={{ fontSize: 12 }}>{p.club}</span></span>
              <span style={{ textAlign: 'right' }}><b className="num" style={{ display: 'block', fontSize: 16 }}>{p.ppg.toLocaleString('id-ID')}</b><span className="mut" style={{ fontSize: 11 }}>PTS/laga</span></span>
            </>
          );
          return <Go key={p.name} href={href} className="row" style={look}>{cells}</Go>;
        })}
      </div>

      <SectionHead lbl="Statistik tim vs rata-rata liga" href="/klub/statistik" action="PER LAGA ↗" />
      <Go href="/klub/statistik" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {TEAM_STATS.map(([k, own, avg, note]) => (
          <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <b>{k}{note && <span className="mut" style={{ fontWeight: 500, fontSize: 11.5 }}> · {note}</span>}</b>
              <span className="num"><b style={{ color: '#A3350F' }}>{own.toLocaleString('id-ID')}</b><span className="mut"> / {avg.toLocaleString('id-ID')}</span></span>
            </div>
            <Bar value={own / 70} />
            <Bar value={avg / 70} color="#B9B3AC" />
          </div>
        ))}
        <div className="row mut" style={{ fontSize: 11.5, gap: 14 }}>
          <span className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#C94417' }} />Garuda Muda BC</span>
          <span className="row" style={{ gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: '#B9B3AC' }} />Rata-rata 6 klub</span>
        </div>
      </Go>

      <SectionHead lbl="Berita liga" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {NEWS.map((n) => (
          <Go key={n.id} href={detail('news', n.id)} className="ink" style={{ flex: 'none', scrollSnapAlign: 'start', width: 230, padding: 0, overflow: 'hidden' }}>
            <div style={{ position: 'relative', height: 110 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={n.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', display: 'block' }} />
              <span className="pill" style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(17,15,13,0.7)', color: '#F7C9B3' }}>{n.tag}</span>
            </div>
            <div style={{ padding: '12px 14px 14px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <b style={{ fontSize: 14, lineHeight: 1.3 }}>{n.title}</b>
              <span style={{ fontSize: 11.5, color: '#BDB7B0' }}>{n.date} · OBL Media</span>
            </div>
          </Go>
        ))}
      </div>
      <Sheet open={!!pick} onClose={() => setPick(null)} title="Daftarkan tim ke liga?"
        actions={<>
          <button type="button" className="btn center" onClick={join}>Kirim pendaftaran</button>
          <button type="button" className="chip" onClick={() => setPick(null)} style={{ height: 46 }}>Batal</button>
        </>}>
        {pick && <>
          <KV k="Liga" v={pick.title} />
          <KV k="Kode" v={pick.code} />
          <KV k="Klub" v={OWN_CLUB} />
          <KV k="Roster" v={`${SQUAD.length} pemain · ${PASSED} lolos cek skill`} />
          <KV k="Biaya" v="Rp0" strong />
          <span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>Setelah dikirim, OBL memverifikasi roster dan lisensi coach. Pendaftaran bisa dibatalkan lewat admin OBL sampai 15 Mar.</span>
        </>}
      </Sheet>
    </Screen>
  );
}
