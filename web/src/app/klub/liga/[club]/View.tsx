'use client';

import { useParams } from 'next/navigation';
import { Avatar, BackLink, Go, Icon, Pill, Screen } from '@/components/ui';
import { detail } from '@/lib/data';
import { Bar, FIXTURES, Initials, OWN_CLUB, SCORERS, STANDINGS, SectionHead, clubSlug, playerHref } from '../../_parts';

/** Short profile per rival club. */
const PROFILE: Record<string, { coach: string; home: string; style: string }> = {
  'Satria Selatan': { coach: 'Coach Bayu Aditya', home: 'GOR Bulungan', style: 'Tempo cepat, press penuh lapangan' },
  'Elang Timur': { coach: 'Coach Wahyu Setiawan', home: 'GOR Rawamangun', style: 'Zona 2-3, tembakan tiga angka' },
  'Rajawali Utara': { coach: 'Coach Hendro Lim', home: 'GOR Kelapa Gading', style: 'Bermain lewat center, rebound ofensif' },
  'Banteng Barat': { coach: 'Coach Ilham Fauzi', home: 'GOR Kebon Jeruk', style: 'Man-to-man, banyak rotasi pemain' },
  'Merpati Pusat': { coach: 'Coach Tomi Hartanto', home: 'GOR Cempaka Putih', style: 'Tim muda, rata-rata usia 14 tahun' },
  [OWN_CLUB]: { coach: 'Coach Dimas Hartono', home: 'GOR Cempaka Putih', style: 'Pick and roll, transisi cepat' }
};

export default function View() {
  const { club } = useParams<{ club: string }>();
  const idx = STANDINGS.findIndex(([name]) => clubSlug(name) === club);

  if (idx < 0) {
    return (
      <Screen role="klub" tab="/klub/liga">
        <div className="row"><BackLink href="/klub/liga" /><div className="grow"><span className="lbl">Liga</span><h1 className="h1" style={{ fontSize: 26 }}>Data tidak ditemukan</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>Klub ini tidak ada di klasemen U15 Jakarta.</span>
          <Go href="/klub/liga" className="btn ink-btn center">Kembali ke klasemen</Go>
        </div>
      </Screen>
    );
  }

  const [name, wl, pts] = STANDINGS[idx];
  const [won, lost] = wl.split('–').map(Number);
  const profile = PROFILE[name];
  const games = FIXTURES.filter((f) => f.vs === name);
  const scorers = SCORERS.filter((s) => s.club === name);

  return (
    <Screen role="klub" tab="/klub/liga">
      <div className="row"><BackLink href="/klub/liga" /><div className="grow"><span className="lbl">Peringkat {idx + 1} · U15 Jakarta</span><h1 className="h1" style={{ fontSize: 26 }}>{name}</h1></div></div>

      <div className="ink grid3" style={{ padding: '16px 18px' }}>
        <div><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>#{idx + 1}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>dari {STANDINGS.length} klub</div></div>
        <div><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{wl}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>menang–kalah</div></div>
        <div><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{pts}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>poin</div></div>
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>Rasio menang</b><span className="num">{Math.round((won / (won + lost)) * 100)}%</span></div>
        <Bar value={won / (won + lost)} />
        <div className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>{profile.coach} · kandang {profile.home}. {profile.style}.</div>
      </div>

      <SectionHead lbl={`Laga melawan ${OWN_CLUB}`} href="/klub/statistik" action="SEMUA LAGA ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {games.map((g, i) => (
          <Go key={g.n} href={g.id ? detail('game', g.id) : '/klub/kalender'} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14.5 }}>Laga {g.n} · {g.home ? 'kandang' : 'tandang'}</b><span className="mut" style={{ fontSize: 12 }}>{g.date}</span></span>
            {g.score ? <Pill tone={g.wl === 'M' ? 'ok' : 'warn'}>{g.wl} {g.score}</Pill> : <Pill tone="ink">Akan datang</Pill>}
          </Go>
        ))}
        {games.length === 0 && (
          <Go href="/klub/liga" className="row" style={{ padding: '12px 0' }}>
            <span className="grow mut" style={{ fontSize: 13 }}>{name === OWN_CLUB ? 'Ini klubmu. Lihat statistik per laga.' : 'Belum dijadwalkan bertemu di putaran pertama. Lihat jadwal liga.'}</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </div>

      <SectionHead lbl="Pencetak angka teratas" href="/klub/liga" action="TOP SKOR ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {scorers.map((p, i) => {
          const href = playerHref(p.name);
          return (
            <Go key={p.name} href={href} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              {p.photo ? <Avatar src={p.photo} alt={p.name} size={36} /> : <Initials name={p.name} dark />}
              <span className="grow"><b style={{ display: 'block', fontSize: 14.5 }}>{p.name}</b><span className="mut" style={{ fontSize: 12 }}>{p.club}</span></span>
              <b className="num" style={{ fontSize: 16 }}>{p.ppg.toLocaleString('id-ID')}</b>
            </Go>
          );
        })}
        {scorers.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Tidak ada pemain klub ini di 5 besar pencetak angka.</div>}
      </div>

      <SectionHead lbl="Klasemen" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {STANDINGS.map(([c, w, p], i) => (
          <Go key={c} href={c === OWN_CLUB ? '/klub/statistik' : `/klub/liga/${clubSlug(c)}`} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined, fontWeight: c === name ? 700 : 500, color: c === name ? '#A3350F' : undefined }}>
            <span className="num" style={{ width: 20 }}>{i + 1}</span>
            <span className="grow" style={{ fontSize: 14 }}>{c}</span>
            <span className="num" style={{ fontSize: 13 }}>{w} · {p}</span>
          </Go>
        ))}
      </div>
    </Screen>
  );
}
