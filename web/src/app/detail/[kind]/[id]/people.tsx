'use client';

import { useState } from 'react';
import { Avatar, CountUp, FlipCard, Go, KV, Pill, QR, Sheet, Spark, SwipeHint, SwipeRow } from '@/components/ui';
import { BADGES, CLASSES, COACHES, GAMES, PEOPLE, RAKA, TIERS, detail, fmt, rp } from '@/lib/data';
import { allRegistrations, rakaAttendance, useActions, useStore, type Role } from '@/lib/store';
import { BOX, opponentOf, seasonLines } from './games';
import { Bar, ContactSheet, Ent, activityHref, Facts, GoRow, Initials, Missing, Section, Shell, metricHref, parentFor } from './parts';

type P = { id: string };

/** Demo "today", matching the seed data (11 Des 2026). */
const TODAY = new Date(2026, 11, 11);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const parseDate = (s: string) => {
  const [d, m, y] = s.split(' ');
  return new Date(Number(y), MONTHS.indexOf(m), Number(d));
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);

function Photo({ name, photo, size }: { name: string; photo?: string; size: number }) {
  return photo ? <Avatar src={photo} alt={name} size={size} /> : <Initials name={name} size={size} />;
}

/* ================= player ================= */

type PlayerStatus = 'Aktif' | 'Cedera' | 'Izin' | 'Transfer';
interface PlayerProfile {
  name: string; photo?: string; no: number; pos: string; age: number; club: string; team: string; ogId: string; status: PlayerStatus; statusNote?: string;
  height: string; weight: string; stats: [string, string][]; series: number[]; attendance: [number, number]; badges: string[];
  notes: [keyof typeof PEOPLE, string][]; guardian: string; guardianName: string; phone: string; generic?: boolean;
}

const GARUDA = 'Garuda Muda BC';
const PLAYERS: Record<string, PlayerProfile> = {
  raka: { name: RAKA.name, photo: RAKA.photo, no: RAKA.no, pos: RAKA.position, age: RAKA.age, club: GARUDA, team: 'U15', ogId: RAKA.ogId, status: 'Aktif', height: RAKA.height, weight: RAKA.weight,
    stats: RAKA.stats.map((s) => [s.k, s.v]), series: RAKA.pointsPerGame, attendance: [0, 0], badges: [], guardian: 'sari', guardianName: 'Sari Pratama', phone: '0812-xxxx-4410',
    notes: [['dimas', 'Playmaker utama. Fokus musim ini: shot selection di kuarter 2.'], ['rina', 'Slide kaki lebih cepat dari bulan lalu. Tambah latihan core 2x seminggu.']] },
  nadia: { name: 'Nadia Pratama', photo: '/img/av-nadia.jpg', no: 5, pos: 'Guard', age: 11, club: GARUDA, team: 'U12', ogId: 'OG-4NP8T1', status: 'Aktif', height: '142 cm', weight: '34 kg',
    stats: [['PTS', '4.2'], ['AST', '2.1'], ['REB', '1.8'], ['FG', '29%']], series: [2, 3, 3, 4, 5, 6], attendance: [6, 6], badges: ['rl'], guardian: 'sari', guardianName: 'Sari Pratama', phone: '0812-xxxx-4410',
    notes: [['rina', 'Baru mulai Agustus. Dribel tangan kiri berkembang cepat.']] },
  bima: { name: 'Bima Santoso', no: 9, pos: 'Forward', age: 15, club: GARUDA, team: 'U15', ogId: 'OG-2BS7K9', status: 'Aktif', height: '176 cm', weight: '63 kg',
    stats: [['PTS', '11.2'], ['AST', '1.9'], ['REB', '8.4'], ['FG', '46%']], series: [9, 12, 10, 18, 11, 12], attendance: [11, 12], badges: ['paint', 'hunter', 'boxout'], guardian: 'hendra', guardianName: 'Hendra Santoso', phone: '0813-xxxx-2290',
    notes: [['dimas', 'Rebounder terkuat tim. Latih free throw, masih 58%.']] },
  kevin: { name: 'Kevin Halim', no: 11, pos: 'Center', age: 14, club: GARUDA, team: 'U15', ogId: 'OG-5KH1L3', status: 'Cedera', statusNote: 'Pergelangan kaki kiri, estimasi pulih 2 minggu', height: '181 cm', weight: '70 kg',
    stats: [['PTS', '9.8'], ['AST', '1.1'], ['REB', '7.6'], ['FG', '51%']], series: [14, 8, 9, 10, 7, 11], attendance: [9, 12], badges: ['paint', 'block'], guardian: 'lina', guardianName: 'Lina Halim', phone: '0815-xxxx-7781',
    notes: [['dimas', 'Izin cedera pergelangan. Cek kondisi sebelum laga Sabtu.'], ['rina', 'Program pemulihan: sepeda statis 20 menit, tanpa lompat.']] },
  gilang: { name: 'Gilang Ramadhan', no: 3, pos: 'Guard', age: 14, club: GARUDA, team: 'U15', ogId: 'OG-8GR4M6', status: 'Izin', statusNote: 'Absen 2 kali bulan ini', height: '165 cm', weight: '52 kg',
    stats: [['PTS', '6.5'], ['AST', '3.2'], ['REB', '2.4'], ['FG', '35%']], series: [5, 7, 6, 8, 4, 9], attendance: [8, 12], badges: ['tc'], guardian: 'rudi', guardianName: 'Rudi Ramadhan', phone: '0819-xxxx-5530',
    notes: [['dimas', 'Absen 2 kali bulan ini. Coach perlu bicara dengan wali.']] },
  yoga: { name: 'Yoga Saputra', no: 23, pos: 'Forward', age: 14, club: GARUDA, team: 'U15', ogId: 'OG-3YS9P2', status: 'Aktif', height: '172 cm', weight: '58 kg',
    stats: [['PTS', '6.1'], ['AST', '1.4'], ['REB', '4.2'], ['FG', '39%']], series: [4, 6, 5, 7, 6, 6], attendance: [12, 12], badges: ['rl', 'fair'], guardian: 'wati', guardianName: 'Wati Saputra', phone: '0821-xxxx-1904',
    notes: [['dimas', 'Lari transisi cepat. Layup tangan kiri 3/10 di latihan Rabu.']] },
  satya: { name: 'Satya Mahendra', photo: '/img/av-satya.jpg', no: 14, pos: 'Forward', age: 16, club: 'Rajawali Utara', team: 'U15', ogId: 'OG-6SM2R8', status: 'Transfer', statusNote: 'Permintaan pindah ke Garuda Muda BC sedang diproses', height: '170 cm', weight: '57 kg',
    stats: [['PTS', '13.6'], ['AST', '4.4'], ['REB', '3.9'], ['FG', '43%']], series: [12, 15, 11, 16, 13, 14], attendance: [10, 11], badges: ['corner', 'dingin', 'pm'], guardian: 'bambang', guardianName: 'Bambang Mahendra', phone: '0812-xxxx-6612',
    notes: [['dimas', 'Penembak sudut terbaik lawan di Laga 4. Forward cepat di transisi, cocok mengisi rotasi sayap U15.']] },
  rafi: { name: 'Rafi Akbar', no: 21, pos: 'Forward', age: 13, club: GARUDA, team: 'U15', ogId: 'OG-1RA5D4', status: 'Aktif', height: '163 cm', weight: '50 kg',
    stats: [['PTS', '3.8'], ['AST', '0.9'], ['REB', '3.1'], ['FG', '33%']], series: [2, 4, 3, 5, 4, 5], attendance: [10, 12], badges: ['rl'], guardian: 'yanti', guardianName: 'Yanti Akbar', phone: '0857-xxxx-3381',
    notes: [['yudha', 'Pindahan dari mini basket. Footwork dasar sudah rapi.']] },
  fajar: { name: 'Fajar Nugroho', no: 4, pos: 'Guard', age: 14, club: GARUDA, team: 'U15', ogId: 'OG-7FN3B5', status: 'Aktif', height: '167 cm', weight: '53 kg',
    stats: [['PTS', '8.3'], ['AST', '3.9'], ['REB', '2.6'], ['FG', '40%']], series: [7, 9, 8, 6, 10, 9], attendance: [11, 12], badges: ['pm', 'pass'], guardian: 'agus', guardianName: 'Agus Nugroho', phone: '0811-xxxx-3345',
    notes: [['dimas', 'Diterima di Trial U15. Visi umpan bagus, perlu tambah massa otot.']] },
  alya: { name: 'Alya Putri', no: 8, pos: 'Guard', age: 12, club: 'Pajajaran Hoops', team: 'U12 Putri', ogId: 'OG-9AP6W2', status: 'Aktif', height: '148 cm', weight: '38 kg',
    stats: [['PTS', '5.4'], ['AST', '2.8'], ['REB', '2.2'], ['FG', '31%']], series: [3, 5, 4, 6, 5, 7], attendance: [7, 8], badges: ['layup'], guardian: 'dewi', guardianName: 'Dewi Putri', phone: '0857-xxxx-1022',
    notes: [['yudha', 'Mendaftar Skills Camp Bandung. Menunggu izin wali.']] }
};

const POS = ['Guard', 'Forward', 'Center', 'Point guard'];
const SURNAME = ['Saputra', 'Wibowo', 'Lestari', 'Hidayat', 'Kurniawan', 'Permana'];

/** Plausible profile for any lowercase first name, so no player link ends in a 404. */
function genericPlayer(id: string): PlayerProfile {
  const h = hash(id);
  const opp = opponentOf(id);
  const pts = opp ? opp.row[4] : 4 + (h % 90) / 10;
  return {
    name: opp ? opp.row[1] : `${cap(id)} ${SURNAME[h % SURNAME.length]}`, no: opp ? opp.row[2] : 2 + (h % 30), pos: POS[h % POS.length], age: 13 + (h % 3), club: opp ? opp.team : GARUDA, team: 'U15',
    ogId: `OG-${id.slice(0, 2).toUpperCase()}${h.toString(36).toUpperCase().padStart(4, '0')}`, status: 'Aktif', height: `${160 + (h % 20)} cm`, weight: `${48 + (h % 15)} kg`,
    stats: [['PTS', pts.toFixed(1)], ['AST', (1 + (h % 30) / 10).toFixed(1)], ['REB', (2 + (h % 50) / 10).toFixed(1)], ['FG', `${30 + (h % 15)}%`]],
    series: [0, 1, 2, 3, 4, 5].map((i) => Math.round(pts + ((h >> i) % 5) - 2)), attendance: [9 + (h % 4), 12], badges: ['rl'],
    notes: [['dimas', opp ? `Pemain lawan dari ${opp.team}. Catatan scouting Coach Dimas sebelum laga berikutnya.` : 'Profil dibuat dari data latihan klub. Statistik laga lengkap muncul setelah scorer resmi mencatat.']],
    guardian: `wali-${id}`, guardianName: `Wali ${cap(id)}`, phone: '08xx-xxxx-0000', generic: true
  };
}

const STATUS_TONE: Record<PlayerStatus, 'ok' | 'warn' | 'muted' | 'ink'> = { Aktif: 'ok', Cedera: 'warn', Izin: 'warn', Transfer: 'ink' };

const HOT_ZONES: [string, number, number][] = [['Paint', 58, 31], ['Mid kiri', 41, 17], ['Mid kanan', 36, 14], ['Tripoin sudut', 33, 12], ['Tripoin atas', 29, 26]];
const zoneColor = (pct: number) => (pct >= 50 ? '#C94417' : pct >= 38 ? '#E58A5F' : pct >= 32 ? '#F2B99A' : '#F3E3D3');

export function PlayerView({ id }: P) {
  const { state } = useStore();
  const [info, setInfo] = useState<'fisik' | 'status' | 'og' | null>(null);
  const role = state.role;
  if (!/^[a-z]+$/.test(id)) return <Missing kind="player" />;
  const p = PLAYERS[id] ?? genericPlayer(id);
  const isRaka = id === 'raka';
  const ra = rakaAttendance(state);
  const [present, total] = isRaka ? [ra.present, ra.total] : p.attendance;
  const badges = BADGES.filter((b) => (isRaka ? state.badges : p.badges).includes(b.id));
  const statsHidden = isRaka && !state.privacy.publicStats && !(['wali', 'coach', 'player'] as (Role | null)[]).includes(role);
  const statHref = (k: string) => (isRaka ? metricHref(k) : parentFor('player', role));
  const child = id === 'raka' ? 'Raka' : id === 'nadia' ? 'Nadia' : null;
  const regs = state.registrations.filter(() => isRaka).concat(state.queue.filter((r) => r.player.toLowerCase().startsWith(id + ' ')));
  const consents = child ? state.consents.filter((c) => c.child === child) : [];
  const lines = seasonLines(id);
  const tot = lines.reduce((a, { row }) => [a[0] + row[4], a[1] + row[5], a[2] + row[6], a[3] + row[7], a[4] + row[8], a[5] + row[3]], [0, 0, 0, 0, 0, 0]);
  const avg = (n: number) => (lines.length ? (n / lines.length).toFixed(1) : '0');
  const featured = BADGES.filter((b) => state.featuredBadges.includes(b.id));
  const closeInfo = () => setInfo(null);
  const attHref = role === 'coach' ? '/coach/absensi' : role === 'wali' ? '/wali/perkembangan' : isRaka ? '/player/riwayat' : parentFor('player', role);

  return (
    <Shell kind="player" lbl={`Pemain · ${p.club} ${p.team}`} title={p.name}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="row">
          <Photo name={p.name} photo={p.photo} size={76} />
          <div className="grow">
            <b style={{ fontSize: 22, display: 'block', lineHeight: 1.1 }}>#{p.no} · {p.pos}</b>
            <span className="mut" style={{ fontSize: 13 }}>{p.age} tahun · {p.club} · {p.team}</span>
          </div>
          {isRaka && <Go href={metricHref('SKOR')} label={`Skor OBL ${RAKA.score}, lihat rincian`} style={{ textAlign: 'center' }}><span className="num" style={{ fontSize: 30, fontWeight: 700, color: '#F29A74', display: 'block' }}><CountUp value={RAKA.score} /></span><span className="mut" style={{ fontSize: 10, fontWeight: 600 }}>SKOR ↗</span></Go>}
        </div>
        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
          <button type="button" onClick={() => setInfo('status')} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }} aria-label={`Status ${p.status}, lihat rincian`}><Pill tone={STATUS_TONE[p.status]}>{p.status} ↗</Pill></button>
          {isRaka ? <Go href="/player/paspor" className="glass-dark num" style={{ padding: '6px 12px', fontSize: 13 }}>{p.ogId} ↗</Go> : <button type="button" onClick={() => setInfo('og')} className="glass-dark num" style={{ padding: '6px 12px', fontSize: 13, color: 'inherit', cursor: 'pointer' }}>{p.ogId} ↗</button>}
          {isRaka && <Go href="/player/wallet" className="glass-dark num" style={{ padding: '6px 12px', fontSize: 13 }}>{fmt(state.xp)} XP ↗</Go>}
        </div>
        {p.statusNote && <span className="mut" style={{ fontSize: 13 }}>{p.statusNote}</span>}
        <div className="grid3">
          {[['Tinggi', p.height], ['Berat', p.weight], ['Usia', `${p.age} th`]].map(([k, v]) => (
            <button key={k} type="button" onClick={() => setInfo('fisik')} className="glass-dark" style={{ padding: 10, textAlign: 'center', color: 'inherit', cursor: 'pointer', fontFamily: 'inherit' }}><div className="num" style={{ fontSize: 16, fontWeight: 600 }}>{v}</div><div className="mut" style={{ fontSize: 11 }}>{k} ↗</div></button>
          ))}
        </div>
      </div>

      <Section title="Statistik musim ini">
        {statsHidden ? (
          <p className="mut" style={{ fontSize: 14 }}>Wali Raka menutup statistik publik. Statistik hanya terlihat oleh wali, coach dan Raka sendiri.</p>
        ) : (
          <>
            <div className="grid4">
              {p.stats.map(([k, v]) => (
                <Go key={k} href={statHref(k)} style={{ textAlign: 'center' }} label={`${k} ${v}, lihat rincian`}><div className="num" style={{ fontSize: 20, fontWeight: 700 }}>{/^\d+(\.\d+)?%?$/.test(v) ? <><CountUp value={parseFloat(v)} />{v.endsWith('%') ? '%' : ''}</> : v}</div><div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{k} ↗</div></Go>
              ))}
            </div>
            <Go href={statHref('PTS')} style={{ display: 'flex', flexDirection: 'column', gap: 6 }} label="Poin per laga, 6 laga terakhir. Lihat rincian">
              <span className="mut" style={{ fontSize: 12 }}>Poin per laga, 6 laga terakhir ↗</span>
              <Spark values={p.series} color="#C94417" />
            </Go>
          </>
        )}
      </Section>

      {lines.length > 0 && !statsHidden && (
        <Section title={`Riwayat laga · ${lines.length}`}>
          {[...lines].reverse().map(({ game, row }, i) => {
            const g = GAMES.find((x) => x.id === game)!;
            const away = BOX[game].away.includes(row);
            const won = away ? g.wl === 'K' : g.wl === 'M';
            const [h, o] = g.score.split('–');
            return (
              <GoRow key={game} href={detail('game', game)} first={i === 0}>
                <Pill tone={won ? 'ok' : 'warn'}>{won ? 'M' : 'K'}</Pill>
                <span className="grow">
                  <b style={{ display: 'block', fontSize: 14 }}>{away ? 'vs Garuda Muda BC' : g.vs}</b>
                  <span className="mut num" style={{ fontSize: 12 }}>{BOX[game].date} · {row[4]} PTS · {row[5]} AST · {row[6]} REB · FG {row[7]}/{row[8]}</span>
                </span>
                <span className="num" style={{ fontSize: 13 }}>{away ? `${o}–${h}` : g.score}</span>
              </GoRow>
            );
          })}
          <div className="grid4" style={{ borderTop: '2px solid rgba(17,17,17,0.14)', paddingTop: 10 }}>
            {([['PTS', tot[0], avg(tot[0])], ['AST', tot[1], avg(tot[1])], ['REB', tot[2], avg(tot[2])], ['FG', `${tot[3]}/${tot[4]}`, `${tot[4] ? Math.round((tot[3] / tot[4]) * 100) : 0}%`]] as const).map(([k, t, a]) => (
              <Go key={k} href={statHref(k)} style={{ textAlign: 'center' }} label={`${k} total ${t}, rata-rata ${a}`}>
                <div className="num" style={{ fontSize: 17, fontWeight: 700 }}>{a}</div>
                <div className="mut num" style={{ fontSize: 11 }}>{k} · total {t}</div>
              </Go>
            ))}
          </div>
          <span className="mut" style={{ fontSize: 12 }}>Rata-rata per laga dari {lines.length} laga Musim Perdana U15 · {tot[5]} menit bermain</span>
        </Section>
      )}

      {isRaka && !statsHidden && (
        <Section title="Hot zone">
          <Go href="/player/statistik/zona" label="Buka zona tembakan Raka" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 4 }}>
              {HOT_ZONES.map(([z, pct, n]) => (
                <div key={z} style={{ background: zoneColor(pct), borderRadius: 10, padding: '10px 2px', textAlign: 'center', color: pct >= 38 ? '#ffffff' : '#111111' }}>
                  <div className="num" style={{ fontSize: 15, fontWeight: 700 }}>{pct}%</div>
                  <div style={{ fontSize: 10, fontWeight: 600 }}>{z}</div>
                  <div className="num" style={{ fontSize: 10, opacity: 0.8 }}>{n} tembakan</div>
                </div>
              ))}
            </div>
            <span className="mut" style={{ fontSize: 12 }}>Paint paling panas, tripoin atas paling dingin · buka peta zona ↗</span>
          </Go>
        </Section>
      )}

      {isRaka && (
        <Section title="Badge pajangan">
          <div className="grid3">
            {featured.map((b) => (
              <Go key={b.id} href={detail('badge', b.id)} className="glass-dark" style={{ padding: 10, textAlign: 'center', background: 'rgba(17,17,17,0.04)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: TIERS[b.tier][1], fontWeight: 700, color: '#111111' }}>{b.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                <b style={{ fontSize: 12, lineHeight: 1.1 }}>{b.name}</b>
                <span className="mut" style={{ fontSize: 11 }}>{TIERS[b.tier][0]}</span>
              </Go>
            ))}
          </div>
          {featured.length === 0 && <p className="mut" style={{ fontSize: 13 }}>Belum ada badge yang dipajang.</p>}
          {role === 'player' && <Go href="/player/badge/pajang" className="chip" style={{ alignSelf: 'flex-start' }}>Atur pajangan</Go>}
        </Section>
      )}

      <Section title="Kehadiran latihan">
        <Go href={attHref} style={{ display: 'flex', flexDirection: 'column', gap: 8 }} label={`Hadir ${present} dari ${total} sesi, lihat rincian`}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="num" style={{ fontSize: 28, fontWeight: 700 }}>{present}<span className="mut" style={{ fontSize: 16 }}>/{total} sesi</span></span>
            <span className="mut" style={{ fontSize: 13 }}>{total ? Math.round((present / total) * 100) : 0}% ↗</span>
          </div>
          <Bar value={total ? (present / total) * 100 : 0} color="#1E6B3A" label={`${present} dari ${total} sesi`} />
        </Go>
      </Section>

      <Section title={`Badge · ${badges.length}`}>
        {badges.length ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {badges.map((b) => (
              <Go key={b.id} href={detail('badge', b.id)} className="chip">
                <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: '50%', background: TIERS[b.tier][1] }} />{b.name}
              </Go>
            ))}
          </div>
        ) : <p className="mut" style={{ fontSize: 14 }}>Belum ada badge. Badge pertama biasanya Rajin Latih setelah 5 sesi berturut-turut.</p>}
      </Section>

      <Section title="Catatan coach">
        {p.notes.map(([c, text], i) => (
          <GoRow key={c + i} href={detail('coach', c)} first={i === 0}>
            <Avatar src={PEOPLE[c].photo} alt="" size={36} />
            <span className="grow"><b style={{ display: 'block', fontSize: 13 }}>Coach {PEOPLE[c].name.split(' ')[0]}</b><span style={{ fontSize: 14 }}>{text}</span></span>
          </GoRow>
        ))}
      </Section>

      <Section title="Wali">
        <GoRow href={detail('person', p.guardian)} first>
          <Photo name={p.guardianName} photo={p.guardian === 'sari' ? '/img/av-sari.jpg' : undefined} size={40} />
          <span className="grow"><b style={{ display: 'block' }}>{p.guardianName}</b><span className="mut" style={{ fontSize: 12 }}>Wali terverifikasi · menyetujui izin</span></span>
        </GoRow>
        <ContactSheet name={p.guardianName} role={`Wali ${p.name}`} phone={p.phone} className="chip" style={{ alignSelf: 'flex-start' }}>Hubungi wali</ContactSheet>
      </Section>

      {(regs.length > 0 || consents.length > 0) && (
        <Section title="Pendaftaran dan izin">
          {regs.map((r, i) => (
            <GoRow key={r.regNo} href={detail('registration', r.regNo)} first={i === 0}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.title}</b><span className="mut" style={{ fontSize: 12 }}>{r.regNo} · {r.submittedAt}</span></span>
              <Pill tone={r.status === 'Diterima' ? 'ok' : r.status.startsWith('Ditolak') ? 'warn' : 'muted'}>{r.status}</Pill>
            </GoRow>
          ))}
          {consents.map((c, i) => (
            <GoRow key={c.id} href={detail('consent', c.id)} first={regs.length === 0 && i === 0}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{c.title}</b><span className="mut" style={{ fontSize: 12 }}>Izin dari {c.from}</span></span>
              <Pill tone={c.status === 'approved' ? 'ok' : c.status === 'declined' ? 'warn' : 'muted'}>{{ pending: 'Menunggu', approved: 'Disetujui', declined: 'Ditolak' }[c.status]}</Pill>
            </GoRow>
          ))}
        </Section>
      )}

      <Section title="Privasi">
        {isRaka ? (
          <GoRow href={role === 'wali' || role === 'player' ? '/akun' : detail('person', 'sari')} first>
            <span className="grow mut" style={{ fontSize: 13 }}>
              Statistik publik: {state.privacy.publicStats ? 'diizinkan' : 'tertutup'} · Foto media: {state.privacy.mediaPhotos ? 'diizinkan' : 'tertutup'} · Akses scout: {state.privacy.scouts ? 'diizinkan' : 'tertutup'}
            </span>
          </GoRow>
        ) : <p className="mut" style={{ fontSize: 13 }}>{p.generic ? 'Profil ini dibuat dari data klub. Wali bisa melengkapi data dan mengatur privasi lewat akun OG wali.' : `Wali ${p.name.split(' ')[0]} mengatur siapa yang bisa melihat statistik dan foto. Data latihan tetap terlihat oleh coach dan admin OBL.`}</p>}
      </Section>
      <Sheet open={info === 'fisik'} onClose={closeInfo} title="Data fisik" actions={<button type="button" className="btn ink-btn center" onClick={closeInfo}>Tutup</button>}>
        <KV k="Tinggi" v={p.height} />
        <KV k="Berat" v={p.weight} />
        <KV k="Usia" v={`${p.age} tahun`} />
        <KV k="Diukur" v="Cek skill OBL · 01 Des 2026" />
        <KV k="Cek berikutnya" v="05 Jan 2027 · GOR Cempaka Putih" />
        <span className="mut" style={{ fontSize: 12 }}>Diukur petugas OBL saat cek skill, bukan isian mandiri.</span>
      </Sheet>
      <Sheet open={info === 'status'} onClose={closeInfo} title={`Status: ${p.status}`} actions={<button type="button" className="btn ink-btn center" onClick={closeInfo}>Tutup</button>}>
        <KV k="Klub" v={p.club} />
        <KV k="Tim" v={p.team} />
        <KV k="Status" v={p.status} strong />
        <p className="mut" style={{ fontSize: 13 }}>{p.statusNote ?? (p.status === 'Aktif' ? 'Boleh dimainkan di laga dan latihan. Tidak ada izin atau cedera tercatat.' : 'Coach mencatat status ini di absensi.')}</p>
      </Sheet>
      <Sheet open={info === 'og'} onClose={closeInfo} title="OG ID" actions={<button type="button" className="btn ink-btn center" onClick={closeInfo}>Tutup</button>}>
        <div style={{ alignSelf: 'center', background: '#ffffff', padding: 10, borderRadius: 14 }}><QR value={p.ogId} size={160} /></div>
        <KV k="Pemain" v={p.name} />
        <KV k="OG ID" v={p.ogId} strong />
      </Sheet>
    </Shell>
  );
}

/* ================= person ================= */

interface Person { name: string; photo?: string; role: string; about: string; phone: string; email: string; children: string[]; match: RegExp; activityRole?: Role; generic?: boolean }

const PERSONS: Record<string, Person> = {
  sari: { name: 'Sari Pratama', photo: '/img/av-sari.jpg', role: 'Wali Raka dan Nadia', about: 'Ibu dua anak yang ikut OBL. Menyetujui izin, membayar kelas dan mengatur privasi data anak.', phone: '0812-xxxx-4410', email: 'sari.pratama@gmail.com', children: ['raka', 'nadia'], match: /Sari/, activityRole: 'wali' },
  andi: { name: 'Andi Wijaya', role: 'Pemilik Garuda Muda BC', about: 'Mendirikan Garuda Muda BC tahun 2019. Mengelola skuad, kontrak coach dan pendaftaran liga.', phone: '0811-xxxx-5002', email: 'andi@garudamuda.id', children: [], match: /Klub|Andi/, activityRole: 'klub' },
  rizky: { name: 'Rizky Ananda', role: 'Admin OBL Jakarta', about: 'Meninjau pendaftaran, membuka event dan menulis pengumuman OBL Jakarta.', phone: '0817-xxxx-3091', email: 'rizky@obl.id', children: [], match: /Admin OBL/, activityRole: 'admin' },
  hendra: { name: 'Hendra Santoso', role: 'Wali Bima Santoso', about: 'Mendaftarkan Bima ke Musim Perdana U16 Jakarta.', phone: '0813-xxxx-2290', email: 'hendra.s@gmail.com', children: ['bima'], match: /Hendra|Bima/ },
  lina: { name: 'Lina Halim', role: 'Wali Kevin Halim', about: 'Mengirim izin cedera Kevin dan mengikuti program pemulihan dari Coach Rina.', phone: '0815-xxxx-7781', email: 'lina.halim@gmail.com', children: ['kevin'], match: /Lina|Kevin/ },
  dewi: { name: 'Dewi Putri', role: 'Wali Alya Putri', about: 'Mendaftarkan Alya ke Youth Skills Camp Bandung 2026.', phone: '0857-xxxx-1022', email: 'dewi.putri@gmail.com', children: ['alya'], match: /Dewi|Alya/ },
  wulan: { name: 'Wulan Sari', role: 'Wali pemain U15 Garuda Muda BC', about: 'Anaknya ikut kelas Shooting Form Coach Dimas sejak Oktober. Menulis ulasan kelas di OBL.', phone: '0812-xxxx-9031', email: 'wulan.sari@gmail.com', children: [], match: /Wulan/ },
  ratna: { name: 'Ratna Dewi', role: 'Wali pemain U12 dan U15', about: 'Dua anak di kelas OBL: Mini Basket Ceria dan Shooting Form. Rutin datang Sabtu pagi.', phone: '0813-xxxx-4478', email: 'ratna.dewi@gmail.com', children: [], match: /Ratna/ },
  agus: { name: 'Agus Nugroho', role: 'Wali Fajar Nugroho', about: 'Fajar diterima di OBL U15 Open Trial Jakarta 2026.', phone: '0811-xxxx-3345', email: 'agus.n@gmail.com', children: ['fajar'], match: /Agus|Fajar/ }
};

/** Guardians named on player profiles without their own record: wali-<child> or a first name. */
function genericPerson(id: string): Person {
  const childId = id.startsWith('wali-') ? id.slice(5) : (Object.entries(PLAYERS).find(([, p]) => p.guardian === id)?.[0] ?? '');
  const child = childId ? (PLAYERS[childId] ?? genericPlayer(childId)) : null;
  const name = child && id.startsWith('wali-') ? child.guardianName : child ? child.guardianName : cap(id);
  return { name, role: child ? `Wali ${child.name}` : 'Wali pemain U15 Garuda Muda BC', about: child ? `Wali ${child.name} di ${child.club}.` : `Orang tua pemain U15 Garuda Muda BC. Mengikuti kelas OBL dan menulis ulasan coach.`, phone: child?.phone ?? '08xx-xxxx-0000', email: `${id.replace('wali-', '')}@gmail.com`, children: childId ? [childId] : [], match: new RegExp(cap(id.replace('wali-', ''))), generic: true };
}

export function PersonView({ id }: P) {
  const { state } = useStore();
  const { decide } = useActions();
  const [ask, setAsk] = useState<{ id: string; title: string; decision: 'approved' | 'declined' } | null>(null);
  if (!/^[a-z-]+$/.test(id)) return <Missing kind="person" />;
  const p = PERSONS[id] ?? genericPerson(id);
  const activity = state.activity.filter((a) => (p.activityRole && a.role === p.activityRole) || p.match.test(a.text)).slice(0, 6);
  const decided = id === 'sari' ? state.consents.filter((c) => c.status !== 'pending') : [];
  const pending = id === 'sari' ? state.consents.filter((c) => c.status === 'pending') : [];
  const reviewed = id === 'rizky' ? allRegistrations(state).filter((r) => r.status === 'Diterima' || r.status === 'Ditolak OBL') : [];
  return (
    <Shell kind="person" lbl={p.role} title={p.name}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row">
          <Photo name={p.name} photo={p.photo} size={72} />
          <div className="grow">
            <b style={{ fontSize: 20, display: 'block' }}>{p.name}</b>
            <span className="mut" style={{ fontSize: 13 }}>{p.role}</span>
          </div>
        </div>
        <p className="mut" style={{ fontSize: 14 }}>{p.about}</p>
        <ContactSheet name={p.name} role={p.role} phone={p.phone} email={p.email} className="btn center">Hubungi {p.name.split(' ')[0]}</ContactSheet>
      </div>

      {p.children.length > 0 && (
        <Section title="Anak">
          {p.children.map((c, i) => {
            const kid = PLAYERS[c] ?? genericPlayer(c);
            return (
              <GoRow key={c} href={detail('player', c)} first={i === 0}>
                <Photo name={kid.name} photo={kid.photo} size={40} />
                <span className="grow"><b style={{ display: 'block' }}>{kid.name}</b><span className="mut" style={{ fontSize: 12 }}>{kid.club} · {kid.team} · #{kid.no}</span></span>
                <Pill tone={STATUS_TONE[kid.status]}>{kid.status}</Pill>
              </GoRow>
            );
          })}
        </Section>
      )}

      {id === 'andi' && (
        <Section title="Garuda Muda BC">
          {state.contracts.map((c, i) => (
            <GoRow key={c.coach} href={detail('coach', c.coach)} first={i === 0}>
              <Avatar src={PEOPLE[c.coach as keyof typeof PEOPLE].photo} alt="" size={36} />
              <span className="grow"><b style={{ display: 'block' }}>{PEOPLE[c.coach as keyof typeof PEOPLE].name}</b><span className="mut" style={{ fontSize: 12 }}>{c.role}</span></span>
              <Pill tone={c.status === 'Aktif' ? 'ok' : 'warn'}>{c.status}</Pill>
            </GoRow>
          ))}
          {['raka', 'bima', 'kevin', 'gilang', 'yoga', 'fajar'].map((k) => (
            <GoRow key={k} href={detail('player', k)}>
              <Photo name={PLAYERS[k].name} photo={PLAYERS[k].photo} size={36} />
              <span className="grow"><b style={{ display: 'block' }}>{PLAYERS[k].name}</b><span className="mut" style={{ fontSize: 12 }}>U15 · #{PLAYERS[k].no} · {PLAYERS[k].pos}</span></span>
            </GoRow>
          ))}
        </Section>
      )}

      {(pending.length > 0 || decided.length > 0) && (
        <Section title={`Izin · ${pending.length} menunggu, ${decided.length} dijawab`}>
          {[...pending, ...decided].map((c, i) => {
            const row = (
              <GoRow href={detail('consent', c.id)} first={i === 0}>
                <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{c.title}</b><span className="mut" style={{ fontSize: 12 }}>{c.child} · dari {c.from}</span></span>
                <Pill tone={c.status === 'approved' ? 'ok' : c.status === 'declined' ? 'warn' : 'muted'}>{{ pending: 'Menunggu', approved: 'Disetujui', declined: 'Ditolak' }[c.status]}</Pill>
              </GoRow>
            );
            return state.role === 'wali' && c.status === 'pending' ? (
              <SwipeRow key={c.id} left={{ label: 'Setujui', icon: 'check', tone: 'ok', onAction: () => setAsk({ id: c.id, title: c.title, decision: 'approved' }) }} right={{ label: 'Tolak', tone: 'danger', onAction: () => setAsk({ id: c.id, title: c.title, decision: 'declined' }) }}>{row}</SwipeRow>
            ) : <div key={c.id}>{row}</div>;
          })}
          {state.role === 'wali' && pending.length > 0 && <SwipeHint text="geser kanan setujui, kiri tolak" />}
        </Section>
      )}

      {id === 'sari' && state.bills.length > 0 && (
        <Section title="Pembayaran">
          {state.bills.map((b, i) => (
            <GoRow key={i} href={detail('bill', i)} first={i === 0}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{b.title}</b><span className="mut" style={{ fontSize: 12 }}>{b.meta}</span></span>
              <span className="num">{rp(b.amount)}</span>
            </GoRow>
          ))}
        </Section>
      )}

      {reviewed.length > 0 && (
        <Section title="Pendaftaran yang sudah diputuskan">
          {reviewed.map((r, i) => (
            <GoRow key={r.regNo} href={detail('registration', r.regNo)} first={i === 0}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.player}</b><span className="mut" style={{ fontSize: 12 }}>{r.title}</span></span>
              <Pill tone={r.status === 'Diterima' ? 'ok' : 'warn'}>{r.status}</Pill>
            </GoRow>
          ))}
        </Section>
      )}

      <Section title="Aktivitas terbaru">
        {activity.length ? activity.map((a, i) => (
          <GoRow key={a.at + a.text} href={activityHref(a)} first={i === 0}>
            <span className="num mut" style={{ fontSize: 12, width: 78, flex: 'none' }}>{a.at}</span>
            <span className="grow" style={{ fontSize: 14 }}>{a.text}</span>
          </GoRow>
        )) : <p className="mut" style={{ fontSize: 14 }}>Belum ada aktivitas tercatat atas nama {p.name.split(' ')[0]} di sesi demo ini.</p>}
      </Section>

      <Sheet open={!!ask} onClose={() => setAsk(null)} title={ask?.decision === 'approved' ? 'Setujui izin ini?' : 'Tolak izin ini?'}
        actions={<>
          <button type="button" className={ask?.decision === 'approved' ? 'btn ok center' : 'btn center'} onClick={() => { if (ask) decide(ask.id, ask.decision); setAsk(null); }}>{ask?.decision === 'approved' ? 'Ya, setujui' : 'Ya, tolak'}</button>
          <button type="button" className="btn ink-btn center" onClick={() => setAsk(null)}>Batal</button>
        </>}>
        <KV k="Permintaan" v={ask?.title ?? ''} />
        <p className="mut" style={{ fontSize: 13 }}>Pengirim langsung menerima jawabanmu. Pendaftaran yang terkait ikut lanjut atau berhenti.</p>
      </Sheet>
    </Shell>
  );
}

/* ================= coach ================= */

const COACH_REVIEWS: Record<string, [string, string][]> = {
  dimas: [['Ibu Wulan', 'Anak saya berani ambil tripoin setelah 4 sesi.'], ['Pak Hendra', 'Catatan dikirim tiap selesai sesi, jelas apa yang dilatih di rumah.']],
  rina: [['Ibu Lina', 'Program fisiknya terukur, Kevin tidak gampang capek lagi di kuarter 4.'], ['Pak Agus', 'Tegas tapi sabar ke anak yang baru mulai.']],
  yudha: [['Ibu Ratna', 'Anak umur 9 tahun senang ikut, banyak permainan.'], ['Pak Dodi', 'Cocok untuk yang belum pernah pegang bola basket.']]
};
const COACHED: Record<string, string[]> = { dimas: ['raka', 'bima', 'kevin', 'gilang', 'yoga', 'fajar'], rina: ['raka', 'kevin', 'nadia', 'fajar'], yudha: ['rafi', 'alya'] };
const TEAM_SESSIONS: Record<string, [string, string][]> = {
  dimas: [['Selasa 16.00', 'Latihan tim U15 · GOR Cempaka Putih'], ['Kamis 16.00', 'Latihan tim U15 · GOR Cempaka Putih'], ['Sabtu 13.00', 'Laga liga U15']],
  rina: [['Senin 16.00', 'Fisik U15 · GOR Rawamangun'], ['Kamis 15.00', 'Fisik U12 · GOR Rawamangun']],
  yudha: [['Sabtu 10.00', 'Dasar U12 · GOR Rawamangun']]
};
const CONTRACT_TONE: Record<string, 'ok' | 'warn' | 'muted' | 'ink'> = { Aktif: 'ok', 'Segera berakhir': 'warn', 'Menunggu tanda tangan': 'ink', Berakhir: 'muted', Diputus: 'warn' };

export function CoachView({ id }: P) {
  const { state } = useStore();
  const { signContract } = useActions();
  const [signing, setSigning] = useState(false);
  const [sheet, setSheet] = useState<string | null>(null);
  const key = id as keyof typeof COACHES;
  const c = Object.hasOwn(COACHES, id) ? COACHES[key] : null;
  if (!c) return <Missing kind="coach" />;
  const person = PEOPLE[key];
  const k = state.contracts.find((x) => x.coach === id);
  const classes = CLASSES.filter((x) => x.coach === key);
  const role = state.role;
  const seesFee = role === 'klub' || role === 'coach';
  const canSign = role === 'coach' && id === 'dimas' && k?.status === 'Menunggu tanda tangan';
  const progress = k ? Math.max(0, Math.min(100, ((TODAY.getTime() - parseDate(k.start).getTime()) / (parseDate(k.end).getTime() - parseDate(k.start).getTime())) * 100)) : 0;
  const daysLeft = k ? Math.round((parseDate(k.end).getTime() - TODAY.getTime()) / 86400000) : 0;
  const close = () => setSheet(null);
  const team = sheet?.startsWith('team:') ? sheet.slice(5) : null;
  const roster = (t: string) => (t === 'U12' ? ['nadia', 'rafi'] : COACHED[key].filter((pid) => PLAYERS[pid].team === t));
  const trainingIdx = Math.max(0, state.training.findIndex((t) => t.meta.includes(person.name.split(' ')[0])));
  const LINKISH = { background: 'none', border: 0, padding: 0, color: '#A3350F', textDecoration: 'underline', textUnderlineOffset: 3, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' } as const;
  const teamLinks = (teams: readonly string[]) => teams.length
    ? <span style={{ display: 'inline-flex', gap: 8 }}>{teams.map((t) => <button key={t} type="button" style={LINKISH} onClick={() => setSheet('team:' + t)}>{t}</button>)}</span>
    : 'Belum ditentukan';

  return (
    <Shell kind="coach" lbl={`Coach · ${k?.role ?? c.focus}`} title={person.name}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row">
          <Avatar src={person.photo} alt={person.name} size={76} />
          <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start' }}>
            <button type="button" onClick={() => setSheet('license')} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }} aria-label={`${c.license}, lihat detail lisensi`}><Pill tone="warn">{c.license} ↗</Pill></button>
            {k && <a href="#kontrak" aria-label={`Kontrak ${k.status}, lihat kontrak`}><Pill tone={CONTRACT_TONE[k.status]}>{k.status} ↓</Pill></a>}
            <span className="mut" style={{ fontSize: 13 }}>{c.focus}</span>
          </div>
        </div>
        <div className="grid3">
          <button type="button" onClick={() => setSheet('rating')} className="glass-dark" style={{ padding: 10, textAlign: 'center', color: 'inherit', cursor: 'pointer', fontFamily: 'inherit' }}><div className="num" style={{ fontSize: 20, fontWeight: 700 }}><CountUp value={c.rating} /></div><div className="mut" style={{ fontSize: 11 }}>Rating ↗</div></button>
          <a href="#ulasan" className="glass-dark" style={{ padding: 10, textAlign: 'center' }}><div className="num" style={{ fontSize: 20, fontWeight: 700 }}><CountUp value={c.reviews} /></div><div className="mut" style={{ fontSize: 11 }}>Ulasan ↓</div></a>
          <a href="#tentang" className="glass-dark" style={{ padding: 10, textAlign: 'center' }}><div className="num" style={{ fontSize: 20, fontWeight: 700 }}><CountUp value={c.years} /> th</div><div className="mut" style={{ fontSize: 11 }}>Pengalaman ↓</div></a>
        </div>
      </div>

      <Section title="Tentang" id="tentang">
        <p style={{ fontSize: 14 }}>{c.bio}</p>
        <Facts rows={[['Lisensi', <button key="l" type="button" style={LINKISH} onClick={() => setSheet('license')}>{c.license}</button>], ['Fokus', c.focus], ['Klub', k ? <Ent key="k" href={detail('person', 'andi')}>Garuda Muda BC</Ent> : 'Freelance OBL'], ['Peran', k?.role ?? 'Coach kelas OBL'], ['Tim', teamLinks(k?.teams ?? [])]]} />
      </Section>

      {k && (
        <Section title="Kontrak dengan Garuda Muda BC" id="kontrak">
          <FlipCard height={176} label="Balik kartu kontrak" front={
            <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10, borderRadius: 24 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}><Pill tone={CONTRACT_TONE[k.status]}>{k.status}</Pill><span className="mut" style={{ fontSize: 12 }}>Balik untuk syarat</span></div>
              <button type="button" onClick={() => setSheet('period')} style={{ ...LINKISH, color: '#ffffff', textAlign: 'left' }}>{k.start} sampai {k.end}</button>
              <Bar value={progress} color={k.status === 'Segera berakhir' ? '#C94417' : '#1E6B3A'} label={`Masa kontrak berjalan ${Math.round(progress)} persen`} />
              <span className="mut" style={{ fontSize: 12 }}>{k.status === 'Menunggu tanda tangan' ? 'Kontrak mulai setelah ditandatangani.' : daysLeft > 0 ? `${Math.round(progress)}% berjalan · sisa ${daysLeft} hari` : 'Masa kontrak sudah lewat.'}</span>
            </div>
          } back={
            <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 8, borderRadius: 24, fontSize: 14 }}>
              <KV k="Peran" v={k.role} />
              <KV k="Tim" v={k.teams.length ? <span style={{ display: 'inline-flex', gap: 8 }}>{k.teams.map((t) => <button key={t} type="button" style={{ ...LINKISH, color: '#F29A74' }} onClick={() => setSheet('team:' + t)}>{t}</button>)}</span> : 'Belum ditentukan'} />
              <KV k="Sesi per bulan" v={<a href="#jadwal" style={{ color: '#F29A74', textDecoration: 'underline' }}>{k.sessionsPerMonth} sesi</a>} />
              <KV k="Fee bulanan" v={seesFee ? <button type="button" style={{ ...LINKISH, color: '#F29A74' }} onClick={() => setSheet('fee')}>{rp(k.fee)}</button> : 'Kontrak klub · rahasia'} />
              <KV k="Ditandatangani" v={k.signedAt ?? 'Belum'} />
            </div>
          } />
          {role === 'klub' && <Go href={`/klub/coach/${id}`} className="btn ink-btn center">Kelola kontrak</Go>}
          {canSign && <button type="button" className="btn ok center" onClick={() => setSigning(true)}>Tanda tangani kontrak</button>}
        </Section>
      )}

      {k && (
        <Section title="Riwayat kontrak">
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {k.history.map((h, i) => (
              <li key={h.at + i} className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
                <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: '50%', marginTop: 5, flex: 'none', background: i === 0 ? '#C94417' : 'rgba(17,17,17,0.2)' }} />
                <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{h.text}</b><span className="mut num" style={{ fontSize: 12 }}>{h.at}</span></span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section title="Jadwal mingguan" id="jadwal">
        {TEAM_SESSIONS[key].map(([when, what]) => (
          <Go key={when + what} href={/Laga/.test(what) ? detail('game', 'g4') : detail('training', trainingIdx)} className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}>
            <span className="mut">{when}</span><b style={{ textAlign: 'right' }}>{what} ↗</b>
          </Go>
        ))}
        {classes.map((x) => (
          <Go key={x.id} href={detail('class', x.id)} className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}>
            <span className="mut">{x.schedule.split(' · ')[0]}</span><b>{x.title} ↗</b>
          </Go>
        ))}
      </Section>

      <Section title={`Kelas yang diajar · ${classes.length}`}>
        {classes.map((x, i) => (
          <GoRow key={x.id} href={detail('class', x.id)} first={i === 0}>
            <span className="grow"><b style={{ display: 'block' }}>{x.title}</b><span className="mut" style={{ fontSize: 12 }}>{x.schedule} · {rp(x.price)}</span></span>
            <Pill tone={x.taken >= x.seats ? 'warn' : 'ok'}>{x.taken >= x.seats ? 'Penuh' : `${x.seats - x.taken} kursi`}</Pill>
          </GoRow>
        ))}
      </Section>

      <Section title={`Pemain yang dilatih · ${COACHED[key].length}`}>
        {COACHED[key].map((pid, i) => {
          const pl = PLAYERS[pid];
          return (
            <GoRow key={pid} href={detail('player', pid)} first={i === 0}>
              <Photo name={pl.name} photo={pl.photo} size={36} />
              <span className="grow"><b style={{ display: 'block' }}>{pl.name}</b><span className="mut" style={{ fontSize: 12 }}>{pl.team} · #{pl.no} · {pl.pos}</span></span>
              <Pill tone={STATUS_TONE[pl.status]}>{pl.status}</Pill>
            </GoRow>
          );
        })}
      </Section>

      <Section title={`Ulasan wali · ${c.rating} dari ${c.reviews} ulasan`} id="ulasan">
        {COACH_REVIEWS[key].map(([who, text], i) => (
          <GoRow key={who} href={detail('person', who.split(' ')[1].toLowerCase())} first={i === 0}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{who} · 5/5</b><span className="mut" style={{ fontSize: 13 }}>{text}</span></span>
          </GoRow>
        ))}
      </Section>

      <ContactSheet name={person.name} role={`Coach · ${c.license}`} phone="0813-xxxx-1186" email={`${key}@og.id`} className="btn ink-btn center">Hubungi coach</ContactSheet>

      <Sheet open={sheet === 'license'} onClose={close} title={c.license} actions={<button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>}>
        <KV k="Pemegang" v={person.name} />
        <KV k="Nomor lisensi" v={`PBS-${c.license.includes('B') ? 'B' : 'C'}-${String(hash(id)).padStart(5, '0')}`} strong />
        <KV k="Penerbit" v="Perbasi DKI Jakarta" />
        <KV k="Berlaku sampai" v={c.license.includes('B') ? '31 Mar 2028' : '30 Sep 2027'} />
        <KV k="Pengalaman melatih" v={`${c.years} tahun`} />
        <span className="mut" style={{ fontSize: 12 }}>Admin OBL memverifikasi lisensi sebelum coach boleh membuka kelas.</span>
      </Sheet>
      <Sheet open={sheet === 'rating'} onClose={close} title={`Rating ${c.rating} dari ${c.reviews} ulasan`} actions={<a href="#ulasan" className="btn ink-btn center" onClick={close}>Baca ulasan</a>}>
        {[[5, 0.78], [4, 0.17], [3, 0.05], [2, 0], [1, 0]].map(([star, share]) => (
          <div key={star} className="row" style={{ fontSize: 13 }}>
            <span className="num" style={{ width: 24 }}>{star}★</span>
            <span className="grow"><Bar value={share * 100} label={`${Math.round(share * c.reviews)} ulasan bintang ${star}`} /></span>
            <span className="num mut" style={{ width: 28, textAlign: 'right' }}>{Math.round(share * c.reviews)}</span>
          </div>
        ))}
      </Sheet>
      {k && (
        <Sheet open={sheet === 'period'} onClose={close} title="Masa kontrak" actions={<button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>}>
          <KV k="Mulai" v={k.start} />
          <KV k="Berakhir" v={k.end} />
          <KV k="Berjalan" v={`${Math.round(progress)}%`} strong />
          {k.history.map((h, i) => <KV key={h.at + i} k={h.at} v={h.text} />)}
        </Sheet>
      )}
      {k && seesFee && (
        <Sheet open={sheet === 'fee'} onClose={close} title="Fee bulanan" actions={<button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>}>
          <KV k="Fee per bulan" v={rp(k.fee)} strong />
          <KV k="Sesi per bulan" v={`${k.sessionsPerMonth} sesi`} />
          <KV k="Per sesi" v={rp(Math.round(k.fee / k.sessionsPerMonth))} />
          <KV k="Dibayar" v="Tanggal 25 tiap bulan · transfer klub" />
          <span className="mut" style={{ fontSize: 12 }}>Hanya klub dan coach yang bersangkutan yang melihat angka ini.</span>
        </Sheet>
      )}
      <Sheet open={!!team} onClose={close} title={`Skuad ${team ?? ''}`} actions={<button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>}>
        {team && roster(team).map((pid) => (
          <Go key={pid} href={detail('player', pid)} className="row" style={{ fontSize: 14 }}>
            <Photo name={PLAYERS[pid].name} photo={PLAYERS[pid].photo} size={32} />
            <span className="grow"><b>{PLAYERS[pid].name}</b> <span className="mut">#{PLAYERS[pid].no} · {PLAYERS[pid].pos}</span></span>
            <span aria-hidden="true">↗</span>
          </Go>
        ))}
      </Sheet>
      {k && (
        <Sheet open={signing} onClose={() => setSigning(false)} title="Tanda tangani kontrak?"
          actions={<>
            <button type="button" className="btn ok center" onClick={() => { signContract(id); setSigning(false); }}>Tanda tangani</button>
            <button type="button" className="btn ink-btn center" onClick={() => setSigning(false)}>Batal</button>
          </>}>
          <KV k="Klub" v="Garuda Muda BC" />
          <KV k="Peran" v={k.role} />
          <KV k="Periode" v={`${k.start} sampai ${k.end}`} />
          <KV k="Fee bulanan" v={rp(k.fee)} strong />
          <KV k="Sesi per bulan" v={`${k.sessionsPerMonth} sesi`} />
          <p className="mut" style={{ fontSize: 13 }}>Setelah ditandatangani, status jadi Aktif dan Andi Wijaya menerima salinannya.</p>
        </Sheet>
      )}
    </Shell>
  );
}
