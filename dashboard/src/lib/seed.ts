import { BOX, type Line } from './box';
import { TODAY, addDays } from './format';
import type { Data, Row, State } from './types';

/*
 * Data demo. Nama, event, laga, kontrak, katalog dan harga diambil dari aplikasi mobile.
 * Jumlah yang di mobile hanya berupa angka (96 pendaftar trial, 86 penukaran, 38 anggota)
 * di sini diisi baris buatan dengan jumlah yang sama, supaya setiap angka bisa dibuka.
 * Pengacaknya memakai seed tetap: hasilnya selalu sama di server dan browser.
 */
let s = 20261213;
const rand = () => {
  s = (s * 1664525 + 1013904223) % 4294967296;
  return s / 4294967296;
};
const pick = <T,>(list: readonly T[]): T => list[Math.floor(rand() * list.length)];
const between = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pad = (n: number, w = 2) => String(n).padStart(w, '0');

const BOYS = ['Aditya', 'Bagus', 'Cakra', 'Daffa', 'Erlangga', 'Farhan', 'Galang', 'Hanif', 'Ibnu', 'Jovan', 'Krisna', 'Luthfan', 'Mahesa', 'Naufal', 'Oscar', 'Pandu', 'Rangga', 'Samuel', 'Taufik', 'Vino', 'Wira', 'Yusuf', 'Zidan', 'Arga', 'Bintang'];
const GIRLS = ['Anindya', 'Bella', 'Citra', 'Dinda', 'Elsa', 'Fiona', 'Ghea', 'Hana', 'Intan', 'Jasmine', 'Kirana', 'Laras', 'Maya', 'Nayla', 'Olivia'];
const LAST = ['Saputra', 'Wijaya', 'Nugroho', 'Pratama', 'Hidayat', 'Santoso', 'Kurniawan', 'Setiawan', 'Siregar', 'Halim', 'Permana', 'Ramadhan', 'Wibowo', 'Gunawan', 'Maulana', 'Simanjuntak', 'Hartono', 'Lesmana', 'Firdaus', 'Tanuwijaya'];
const PARENTS = ['Agung', 'Budi', 'Dewi', 'Eka', 'Fitri', 'Hendra', 'Indah', 'Joko', 'Lina', 'Maria', 'Nur', 'Rudi', 'Sinta', 'Tono', 'Yuni'];
const used = new Set<string>();
function person(pool: readonly string[]) {
  for (;;) {
    const name = `${pick(pool)} ${pick(LAST)}`;
    if (!used.has(name)) { used.add(name); return name; }
  }
}
const parentOf = (child: string) => `${pick(PARENTS)} ${child.split(' ').at(-1)}`;
const phone = () => `08${between(11, 59)}-xxxx-${pad(between(1000, 9999), 4)}`;

/* ---------- Kompetisi ---------- */

const seasons: Row[] = [
  { id: 'perdana', name: 'Musim Perdana 2026/27', start: '2026-11-22', end: '2027-04-30', status: 'Berjalan', note: 'Musim pertama OBL: U15 dan U16 Jakarta, lalu U12 Surabaya.' },
  { id: 'musim-2', name: 'Musim Kedua 2027', start: '2027-04-01', end: '2027-06-30', status: 'Draf', note: 'U15 Putra Jakarta. Pendaftaran tim sampai 15 Mar 2027.' }
];

const events: Row[] = [
  { id: 'TRIAL-JKT-2026', title: 'OBL U15 Open Trial Jakarta 2026', season: 'perdana', kind: 'Trial', city: 'Jakarta', venue: 'GOR Cempaka Putih', start: '2026-12-01', end: '2026-12-15', ages: 'Lahir 2011 sampai 2013', quota: 120, status: 'Dibuka', about: 'Trial terbuka untuk memilih 36 pemain U15 Jakarta yang masuk Musim Perdana.' },
  { id: 'CAMP-BDG-2026', title: 'OBL Youth Skills Camp Bandung 2026', season: 'perdana', kind: 'Camp', city: 'Bandung', venue: 'GOR Pajajaran', start: '2026-12-20', end: '2026-12-22', ages: 'Lahir 2010 sampai 2015', quota: 80, status: 'Dibuka', about: 'Tiga hari latihan teknik dan fisik bersama coach berlisensi Perbasi.' },
  { id: 'OBL-U16-JKT', title: 'Musim Perdana U16 Putra Jakarta', season: 'perdana', kind: 'Liga', city: 'Jakarta', venue: 'GOR Cempaka Putih', start: '2027-01-05', end: '2027-03-31', ages: 'Lahir 2010 sampai 2012', quota: 96, status: 'Dibuka', about: 'Liga 8 klub, 14 laga per tim. Cek skill wajib 05 Jan 2027 sebelum skuad dikunci.' },
  { id: 'OBL-U12-SBY', title: 'Musim Perdana U12 Putri Surabaya', season: 'perdana', kind: 'Liga', city: 'Surabaya', venue: 'DBL Arena Surabaya', start: '2027-02-01', end: '2027-04-30', ages: 'Lahir 2014 sampai 2016', quota: 72, status: 'Ditutup', about: 'Liga putri U12 pertama OBL di Surabaya. Pendaftaran dibuka Januari 2027.' }
];

const clubs: Row[] = [
  ['garuda', 'Garuda Muda BC', 'Jakarta Pusat', 'GOR Cempaka Putih', 'Andi Wijaya'],
  ['satria', 'Satria Selatan', 'Jakarta Selatan', 'GOR Bulungan', ''],
  ['elang', 'Elang Timur', 'Jakarta Timur', 'GOR Rawamangun', ''],
  ['rajawali', 'Rajawali Utara', 'Jakarta Utara', 'GOR Sunter', ''],
  ['banteng', 'Banteng Barat', 'Jakarta Barat', 'GOR Grogol', ''],
  ['merpati', 'Merpati Pusat', 'Jakarta Pusat', 'GOR Cempaka Putih', '']
].map(([id, name, city, court, owner]) => ({ id, name, city, court, owner, locked: false, status: 'Terverifikasi' }));
const clubId = (name: string) => clubs.find((c) => c.name === name)!.id;

const players: Row[] = [];
const lines: Row[] = [];
const POS = ['Guard', 'Forward', 'Center'] as const;
function addPlayer(id: string, name: string, extra: Partial<Row> = {}) {
  used.add(name);
  players.push({
    id, name, no: 0, position: pick(POS), club: '', age: 'U15', birth: `201${between(1, 3)}-${pad(between(1, 12))}-${pad(between(1, 28))}`,
    guardian: parentOf(name), phone: phone(), skill: 'Lulus', publicStats: true, mediaPhotos: rand() > 0.5, scouts: false, status: 'Aktif', ...extra
  });
}
const KNOWN: Record<string, Partial<Row>> = {
  raka: { position: 'Guard', birth: '2012-03-14', guardian: 'Sari Pratama', phone: '0812-xxxx-4410', photo: '/img/av-raka.jpg', mediaPhotos: false },
  bima: { position: 'Forward', birth: '2011-02-02', guardian: 'Hendra Santoso', phone: '0813-xxxx-2290' },
  kevin: { position: 'Center', birth: '2012-07-19', guardian: 'Lina Halim', phone: '0815-xxxx-7781', skill: 'Cek ulang' },
  fajar: { position: 'Guard', birth: '2012-01-11', guardian: 'Agus Nugroho', phone: '0811-xxxx-3345' },
  gilang: { position: 'Forward', skill: 'Cek ulang', status: 'Cedera' },
  satya: { position: 'Guard', photo: '/img/av-satya.jpg' }
};
function addLines(game: string, side: Line[], club: string) {
  for (const [id, name, no, min, pts, ast, reb, fgm, fga] of side) {
    if (!players.some((p) => p.id === id)) addPlayer(id, name, { no, club, ...KNOWN[id] });
    lines.push({ id: `${game}-${id}`, game, player: id, min, pts, ast, reb, fgm, fga });
  }
}
for (const [g, box] of Object.entries(BOX)) {
  addLines(g, box.home, 'garuda');
  addLines(g, box.away, clubId(box.opp));
}
([['tegar', 'Tegar Wibowo', 24, 'Forward'], ['arya', 'Arya Kusuma', 15, 'Center'], ['dimasp', 'Dimas Prakoso', 33, 'Center'], ['haikal', 'Haikal Fikri', 5, 'Guard'], ['rendis', 'Rendi Saputra', 12, 'Forward'], ['bagasp', 'Bagas Pratama', 44, 'Center']] as const)
  .forEach(([id, name, no, position]) => addPlayer(id, name, { no, position, club: 'garuda' }));
addPlayer('reza-m', 'Reza Maulana', { no: 8, club: 'satria' });
addPlayer('dafa', 'Dafa Prasetyo', { no: 1, club: 'elang' });
for (let i = 0; i < 7; i++) addPlayer(`elang-${i + 1}`, person(BOYS), { no: 10 + i, club: 'elang' });

/*
 * 12 laga putaran 1 sampai 4. Empat laga Garuda memakai skor dari mobile; delapan lainnya
 * diberi skor yang menghasilkan klasemen mobile (Satria 4-0, Garuda 3-1, ..., Merpati 0-4).
 */
const game = (id: string, round: number, date: string, home: string, away: string, hs: number, as: number, status: string, time = '16.00'): Row =>
  ({ id, round, season: 'perdana', date, time, home, away, venue: String(clubs.find((c) => c.id === home)!.court), hs, as, status, scorer: status === 'Terjadwal' ? '' : 'Wulan Sari' });
const games: Row[] = [
  game('g1', 1, '2026-11-22', 'garuda', 'merpati', 64, 50, 'Terverifikasi'),
  game('g-s1', 1, '2026-11-22', 'satria', 'elang', 70, 62, 'Terverifikasi', '18.00'),
  game('g-r1', 1, '2026-11-22', 'rajawali', 'banteng', 59, 54, 'Terverifikasi', '14.00'),
  game('g2', 2, '2026-11-29', 'banteng', 'garuda', 58, 72, 'Terverifikasi'),
  game('g-m2', 2, '2026-11-29', 'merpati', 'satria', 47, 71, 'Terverifikasi', '18.00'),
  game('g-e2', 2, '2026-11-29', 'elang', 'rajawali', 66, 60, 'Terverifikasi', '14.00'),
  game('g3', 3, '2026-12-06', 'satria', 'garuda', 63, 55, 'Terverifikasi'),
  game('g-b3', 3, '2026-12-06', 'banteng', 'elang', 61, 57, 'Terverifikasi', '18.00'),
  game('g-r3', 3, '2026-12-06', 'rajawali', 'merpati', 60, 53, 'Menunggu verifikasi', '14.00'),
  game('g4', 4, '2026-12-12', 'garuda', 'rajawali', 68, 61, 'Terverifikasi'),
  game('g-s4', 4, '2026-12-12', 'satria', 'banteng', 74, 60, 'Menunggu verifikasi', '18.00'),
  game('g-e4', 4, '2026-12-12', 'elang', 'merpati', 65, 52, 'Menunggu verifikasi', '14.00'),
  game('g5', 5, '2026-12-19', 'garuda', 'elang', 0, 0, 'Terjadwal'),
  game('g-s5', 5, '2026-12-19', 'satria', 'rajawali', 0, 0, 'Terjadwal', '18.00'),
  game('g-b5', 5, '2026-12-20', 'banteng', 'merpati', 0, 0, 'Terjadwal'),
  game('g6', 6, '2026-12-27', 'satria', 'garuda', 0, 0, 'Terjadwal', '10.00'),
  game('g-r6', 6, '2026-12-27', 'rajawali', 'elang', 0, 0, 'Terjadwal'),
  game('g-m6', 6, '2026-12-27', 'merpati', 'banteng', 0, 0, 'Terjadwal', '18.00')
];

const transfers: Row[] = [
  { id: 'TR-2612-01', player: 'satya', from: 'rajawali', to: 'garuda', date: '2026-12-08', deadline: '2026-12-18', status: 'Menunggu review', reason: 'Pindah domisili ke Jakarta Pusat.' },
  { id: 'TR-2612-02', player: 'kevin', from: 'garuda', to: 'elang', date: '2026-12-10', deadline: '2026-12-18', status: 'Menunggu review', reason: 'Mencari menit main lebih banyak.' },
  { id: 'TR-2610-01', player: 'bagasp', from: 'banteng', to: 'garuda', date: '2026-10-28', deadline: '2026-11-04', status: 'Disetujui', reason: 'Dekat dengan sekolah baru.' },
  { id: 'TR-2609-01', player: 'haikal', from: 'merpati', to: 'garuda', date: '2026-09-02', deadline: '2026-09-09', status: 'Disetujui', reason: 'Lanjut dari akademi.' },
  { id: 'TR-2608-01', player: 'fajar', from: 'rajawali', to: 'garuda', date: '2026-08-19', deadline: '2026-08-26', status: 'Disetujui', reason: 'Ikut pindah bersama keluarga.' }
];

/* ---------- Pendaftaran ---------- */

const campaigns: Row[] = [
  { id: 'ig', name: 'Instagram OBL', channel: 'Media sosial', link: 'og.id/obl?utm_source=ig', start: '2026-11-16', end: '2026-12-31', clicks: 1840, status: 'Aktif' },
  { id: 'sekolah', name: 'Sekolah', channel: 'Kunjungan', link: 'og.id/obl?utm_source=sekolah', start: '2026-11-16', end: '2026-12-15', clicks: 410, status: 'Aktif' },
  { id: 'tiktok', name: 'TikTok OBL', channel: 'Media sosial', link: 'og.id/obl?utm_source=tiktok', start: '2026-11-23', end: '2026-12-31', clicks: 1325, status: 'Aktif' },
  { id: 'teman', name: 'Teman', channel: 'Rujukan', link: 'og.id/obl?utm_source=teman', start: '2026-11-16', end: '2026-12-31', clicks: 268, status: 'Aktif' },
  { id: 'klub', name: 'Klub mitra', channel: 'Rujukan', link: 'og.id/obl?utm_source=klub', start: '2026-11-16', end: '2026-12-31', clicks: 190, status: 'Aktif' }
];
const SOURCE_MIX = ['ig', 'ig', 'ig', 'ig', 'sekolah', 'sekolah', 'sekolah', 'tiktok', 'tiktok', 'teman', 'teman', 'klub'];
const SCHOOLS: Record<string, string[]> = {
  Jakarta: ['SMPN 216 Jakarta', 'SMPN 75 Jakarta', 'SMP Kanisius', 'SMPN 1 Depok', 'SMPN 115 Jakarta', 'SMP Labschool', 'SMPN 41 Jakarta'],
  Bandung: ['SDN Merdeka 5 Bandung', 'SMPN 2 Bandung', 'SMPN 5 Bandung', 'SMP Taruna Bakti', 'SDN Banjarsari']
};
const CODES = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const regNos = new Set<string>();
function regNo(): string {
  const id = 'REG-' + Array.from({ length: 4 }, () => pick([...CODES])).join('');
  return regNos.has(id) ? regNo() : (regNos.add(id), id);
}
const SIZES = ['S', 'M', 'L', 'XL'];
const reg = (r: Partial<Row> & { id: string }): Row => ({ docAkta: true, docFoto: true, docKK: true, note: '', relation: 'Orang tua', ...r });

const registrations: Row[] = [
  reg({ id: 'REG-7KQ4', name: 'Raka Pratama', event: 'TRIAL-JKT-2026', submitted: '2026-11-28', status: 'Ditinjau OBL', birth: '2012-03-14', school: 'SMPN 216 Jakarta', position: 'Guard', size: 'M', guardian: 'Sari Pratama', phone: '0812-xxxx-4410', source: 'ig' }),
  reg({ id: 'REG-5T1L', name: 'Kevin Halim', event: 'TRIAL-JKT-2026', submitted: '2026-12-05', status: 'Ditinjau OBL', birth: '2012-07-19', school: 'SMP Kanisius', position: 'Center', size: 'XL', guardian: 'Lina Halim', phone: '0815-xxxx-7781', source: 'ig', docFoto: false }),
  reg({ id: 'REG-1C6H', name: 'Fajar Nugroho', event: 'TRIAL-JKT-2026', submitted: '2026-11-30', status: 'Diterima', birth: '2012-01-11', school: 'SMPN 1 Depok', position: 'Guard', size: 'M', guardian: 'Agus Nugroho', phone: '0811-xxxx-3345', source: 'tiktok', note: 'Dokumen lengkap.', decided: '2026-12-02' }),
  reg({ id: 'REG-2M8D', name: 'Bima Santoso', event: 'OBL-U16-JKT', submitted: '2026-12-09', status: 'Ditinjau OBL', birth: '2011-02-02', school: 'SMPN 75 Jakarta', position: 'Forward', size: 'L', guardian: 'Hendra Santoso', phone: '0813-xxxx-2290', source: 'sekolah' }),
  reg({ id: 'REG-9P3W', name: 'Alya Putri', event: 'CAMP-BDG-2026', submitted: '2026-12-10', status: 'Menunggu izin wali', birth: '2014-10-30', school: 'SDN Merdeka 5 Bandung', position: 'Guard', size: 'S', guardian: 'Dewi Putri', phone: '0857-xxxx-1022', source: 'teman' })
];
registrations.forEach((r) => regNos.add(r.id));

const FIRST_DAY = '2026-11-16';
const SPAN = 27; // 16 Nov sampai 13 Des
/** Tanggal daftar: makin dekat hari ini makin ramai, akhir pekan lebih tinggi. */
function signupDay(): string {
  for (;;) {
    const i = between(0, SPAN);
    const weekend = [0, 6].includes(new Date(addDays(FIRST_DAY, i) + 'T00:00:00Z').getUTCDay());
    if (rand() < (0.3 + (0.45 * i) / SPAN) * (weekend ? 1.3 : 0.9)) return addDays(FIRST_DAY, i);
  }
}
/** Jumlah aktif per event sama dengan kuota terisi di aplikasi mobile. */
const FILLED: [string, number, number][] = [['TRIAL-JKT-2026', 96, 5], ['CAMP-BDG-2026', 41, 2], ['OBL-U16-JKT', 58, 3]];
for (const [event, active, rejected] of FILLED) {
  const have = registrations.filter((r) => r.event === event).length;
  const camp = event === 'CAMP-BDG-2026';
  for (let i = 0; i < active - have + rejected; i++) {
    const submitted = signupDay();
    const recent = submitted >= '2026-12-08';
    const out = i >= active - have;
    const roll = rand();
    const status = out ? (roll < 0.6 ? 'Ditolak OBL' : 'Ditolak wali') : recent ? (roll < 0.4 ? 'Ditinjau OBL' : roll < 0.65 ? 'Menunggu izin wali' : 'Diterima') : roll < 0.06 ? 'Menunggu izin wali' : 'Diterima';
    const name = person(camp && rand() > 0.5 ? GIRLS : BOYS);
    const pending = status === 'Ditinjau OBL';
    registrations.push(reg({
      id: regNo(), name, event, submitted, status, birth: `${camp ? between(2010, 2015) : between(2010, 2012)}-${pad(between(1, 12))}-${pad(between(1, 28))}`,
      school: pick(SCHOOLS[camp ? 'Bandung' : 'Jakarta']), position: pick(POS), size: pick(SIZES), guardian: parentOf(name), phone: phone(), source: pick(SOURCE_MIX),
      docAkta: !pending || rand() > 0.15, docKK: !pending || rand() > 0.2,
      decided: status === 'Diterima' || status === 'Ditolak OBL' ? [addDays(submitted, between(1, 3)), TODAY].sort()[0] : '',
      note: status === 'Ditolak OBL' ? 'Tahun lahir di luar batas usia event.' : ''
    }));
  }
}
registrations.sort((a, b) => String(b.submitted).localeCompare(String(a.submitted)));

/** Data pemain dari pendaftaran yang diterima. Dipakai juga saat admin menerima pendaftar baru. */
export const playerFromReg = (r: Row): Row => ({
  id: 'p-' + r.id.slice(4).toLowerCase(), name: r.name, no: 0, position: r.position, club: '', age: r.event === 'CAMP-BDG-2026' ? 'Camp' : r.event === 'OBL-U16-JKT' ? 'U16' : 'U15',
  birth: r.birth, guardian: r.guardian, phone: r.phone, skill: 'Belum', publicStats: false, mediaPhotos: false, scouts: false, status: 'Aktif', reg: r.id
});
for (const r of registrations) {
  const known = players.find((p) => p.name === r.name);
  if (known) known.reg = r.id;
  else if (r.status === 'Diterima') players.push(playerFromReg(r));
}

/* ---------- Pembinaan ---------- */

const coaches: Row[] = [
  { id: 'dimas', name: 'Dimas Hartono', photo: '/img/av-dimas.jpg', license: 'Lisensi B Perbasi', licenseUntil: '2028-06-30', years: 9, focus: 'Shooting dan ball handling', rating: 4.8, reviews: 46, club: 'garuda', status: 'Disetujui' },
  { id: 'rina', name: 'Rina Kartika', photo: '/img/av-rina.jpg', license: 'Lisensi B Perbasi', licenseUntil: '2027-02-28', years: 7, focus: 'Defense dan kondisi fisik', rating: 4.7, reviews: 31, club: 'garuda', status: 'Disetujui' },
  { id: 'yudha', name: 'Yudha Pratama', photo: '/img/av-yudha.jpg', license: 'Lisensi C Perbasi', licenseUntil: '2027-11-30', years: 3, focus: 'Mini basket dan dasar', rating: 4.6, reviews: 12, club: 'garuda', status: 'Menunggu verifikasi' }
];
const contracts: Row[] = [
  { id: 'K-2025-01', coach: 'dimas', club: 'garuda', role: 'Head coach U15', start: '2025-07-01', end: '2027-06-30', fee: 6_500_000, sessions: 12, status: 'Aktif' },
  { id: 'K-2026-01', coach: 'rina', club: 'garuda', role: 'Coach fisik U12 & U15', start: '2026-01-01', end: '2026-12-31', fee: 4_200_000, sessions: 10, status: 'Segera berakhir' },
  { id: 'K-2027-01', coach: 'yudha', club: 'garuda', role: 'Coach mini basket', start: '2027-01-01', end: '2027-12-31', fee: 3_000_000, sessions: 8, status: 'Menunggu tanda tangan' }
];
const classes: Row[] = [
  { id: 'shoot', title: 'Shooting Form & Footwork', coach: 'dimas', level: 'U12–U15', venue: 'GOR Cempaka Putih', schedule: 'Sabtu 08.00', sessions: 4, price: 540_000, seats: 16, status: 'Dibuka' },
  { id: 'ball', title: 'Ball Handling', coach: 'dimas', level: 'U12–U15', venue: 'GOR Cempaka Putih', schedule: 'Jumat 16.00', sessions: 4, price: 480_000, seats: 14, status: 'Dibuka' },
  { id: 'def', title: 'Defense & Fisik', coach: 'rina', level: 'U14–U16', venue: 'GOR Rawamangun', schedule: 'Rabu 16.00', sessions: 6, price: 660_000, seats: 18, status: 'Dibuka' },
  { id: 'mini', title: 'Mini Basket Ceria', coach: 'yudha', level: 'U8–U11', venue: 'GOR Rawamangun', schedule: 'Minggu 09.00', sessions: 4, price: 400_000, seats: 20, status: 'Dibuka' }
];
const METHODS = ['QRIS', 'QRIS', 'Transfer bank', 'E-wallet'];
const bookings: Row[] = [];
const roster = players.filter((p) => p.club === 'garuda' && p.id !== 'raka');
([['shoot', 13, 0], ['ball', 14, 3], ['def', 18, 2], ['mini', 11, 0]] as const).forEach(([cls, taken, wait]) => {
  const price = Number(classes.find((c) => c.id === cls)!.price);
  for (let i = 0; i < taken + wait; i++) {
    const known = cls === 'shoot' && i === 0 ? 'Raka Pratama' : cls !== 'mini' && i < 5 ? String(roster[(i * 2 + taken) % roster.length].name) : person(cls === 'mini' && i % 2 ? GIRLS : BOYS);
    const roll = rand();
    const status = i >= taken ? 'Waitlist' : known === 'Raka Pratama' || roll < 0.82 ? 'Lunas' : roll < 0.92 ? 'Menunggu bayar' : 'Refund diminta';
    bookings.push({
      id: `BK-${1001 + bookings.length}`, class: cls, name: known, date: addDays(FIRST_DAY, between(0, SPAN)), amount: price, method: status === 'Waitlist' || status === 'Menunggu bayar' ? '' : pick(METHODS), status,
      recon: status === 'Waitlist' || status === 'Menunggu bayar' ? 'Belum ada dana' : rand() < 0.1 ? 'Selisih' : 'Cocok'
    });
  }
});
bookings.sort((a, b) => String(b.date).localeCompare(String(a.date)));

const assessments: Row[] = (['raka', 'bima', 'kevin', 'fajar', 'gilang', 'yoga', 'rafi'] as const).map((player, i) => {
  const [shoot, handle, defense, physical, attitude] = player === 'raka' ? [3, 4, 4, 3, 5] : [between(2, 5), between(2, 5), between(2, 5), between(2, 5), between(3, 5)];
  return { id: `AS-${201 + i}`, player, coach: i % 3 === 2 ? 'rina' : 'dimas', date: addDays('2026-12-12', -i), shoot, handle, defense, physical, attitude, status: i < 2 ? 'Draf' : 'Terkirim', note: player === 'raka' ? 'Siku kanan sudah lurus. Lanjut tembakan 3 poin.' : '' };
});

/* ---------- Keuangan ---------- */

const products: Row[] = [
  { id: 'v', name: 'Voucher kelas Rp10.000', tenant: 'OBL', cost: 10_000, stock: 500, target: 100, status: 'Aktif' },
  { id: 's', name: 'Kaos kaki grip OBL', tenant: 'Vibe Sportswear', cost: 8_000, stock: 64, target: 100, status: 'Aktif' },
  { id: 'j', name: 'Jersey latihan OBL', tenant: 'Vibe Sportswear', cost: 45_000, stock: 18, target: 60, status: 'Aktif' },
  { id: 'b', name: 'Tas sepatu Vibe', tenant: 'Vibe Sportswear', cost: 22_000, stock: 0, target: 30, status: 'Nonaktif' },
  { id: 'v20', name: 'Diskon 20% belanja online', tenant: 'Vibe Sportswear', cost: 15_000, stock: 82, target: 50, status: 'Aktif' }
];
/** 86 penukaran Desember: 41 kaos kaki, 27 jersey, 18 voucher diskon. */
const redemptions: Row[] = [];
const bag = [...Array(41).fill('s'), ...Array(27).fill('j'), ...Array(18).fill('v20')].sort(() => rand() - 0.5) as string[];
([['01', 10], ['02', 11], ['03', 11], ['04', 12], ['05', 9], ['06', 12], ['07', 3], ['08', 4], ['09', 5], ['10', 6], ['11', 3]] as [string, number][]).forEach(([day, n]) => {
  for (let i = 0; i < n; i++) {
    const product = bag.pop()!;
    redemptions.push({
      id: `OG-${regNo().slice(4)}`, product, tenant: 'Vibe Sportswear', player: pick(players).id, date: `2026-12-${day}`, xp: Number(products.find((p) => p.id === product)!.cost),
      status: Number(day) >= 10 && rand() < 0.75 ? 'Siap diambil' : 'Diserahkan'
    });
  }
});
redemptions.reverse();

const xp: Row[] = [];
const REASONS = ['Hadir latihan', 'Main laga resmi', 'Badge baru', 'Menang laga'];
for (let i = 0; i < 150; i++) {
  const reason = pick(REASONS);
  xp.push({ id: `XP-${3001 + i}`, player: pick(players).id, date: addDays(FIRST_DAY, between(0, SPAN)), reason, amount: { 'Hadir latihan': 10_000, 'Main laga resmi': 25_000, 'Badge baru': 20_000, 'Menang laga': 15_000 }[reason]!, status: 'Masuk' });
}
xp.sort((a, b) => String(b.date).localeCompare(String(a.date)));

const payouts: Row[] = [
  { id: 'PO-2612-VB', tenant: 'Vibe Sportswear', period: '2026-12', xp: redemptions.reduce((n, r) => n + Number(r.xp), 0), date: '2026-12-31', status: 'Dijadwalkan' },
  { id: 'PO-2611-VB', tenant: 'Vibe Sportswear', period: '2026-11', xp: 2_640_000, date: '2026-11-30', status: 'Ditransfer' },
  { id: 'PO-2610-VB', tenant: 'Vibe Sportswear', period: '2026-10', xp: 2_115_000, date: '2026-10-31', status: 'Ditransfer' },
  { id: 'PO-2609-VB', tenant: 'Vibe Sportswear', period: '2026-09', xp: 1_480_000, date: '2026-09-30', status: 'Ditransfer' }
];

/** Iuran Desember 38 anggota Garuda Muda BC; 6 belum bayar. */
const LATE = ['Kevin Halim', 'Gilang Ramadhan', 'Rendi Saputra', 'Arya Kusuma', 'Alya Putri', 'Danu Wirawan'];
const memberNames = [...players.filter((p) => p.club === 'garuda').map((p) => String(p.name)), 'Alya Putri', 'Danu Wirawan'];
while (memberNames.length < 38) memberNames.push(person(rand() > 0.4 ? BOYS : GIRLS));
const dues: Row[] = memberNames.map((name, i) => {
  const late = LATE.includes(name);
  return { id: `IU-2612-${pad(i + 1)}`, name, club: 'garuda', team: i < 13 ? 'U15' : name === 'Alya Putri' || i % 2 ? 'U12' : 'U15', period: '2026-12', amount: 350_000, due: '2026-12-10', paid: late ? '' : `2026-12-${pad(between(1, 10))}`, status: late ? 'Belum bayar' : 'Lunas' };
});

/* ---------- Platform ---------- */

const contents: Row[] = [
  { id: 'pengumuman', kind: 'Pengumuman', title: 'Pendaftaran U16 Jakarta ditutup 31 Des', body: 'Pendaftaran Musim Perdana U16 Jakarta ditutup 31 Des 2026. Cek skill 05 Jan di GOR Cempaka Putih.', date: '2026-12-08', status: 'Tayang' },
  { id: 'jadwal-u16', kind: 'Berita', title: 'Jadwal cek skill U16 Jakarta keluar', body: 'Cek skill Musim Perdana U16 Putra Jakarta digelar 05 Jan 2027 di GOR Cempaka Putih, mulai 07.00. Bawa sepatu basket, botol minum dan kartu pelajar.', date: '2026-12-10', image: '/img/gym.jpg', status: 'Tayang' },
  { id: 'mvp-laga4', kind: 'Berita', title: 'Raka Pratama MVP laga 4', body: 'Garuda Muda BC menang 68–61 atas Rajawali Utara. Raka mencetak 16 poin dan 7 assist dan terpilih MVP lewat voting.', date: '2026-12-12', image: '/img/game.jpg', status: 'Tayang' },
  { id: 'camp-bdg', kind: 'Berita', title: 'Skills Camp Bandung tersisa 39 kursi', body: 'Youth Skills Camp Bandung 20–22 Des masih menerima 39 pemain. Gratis untuk pemain terdaftar OBL.', date: '2026-12-09', image: '/img/player.jpg', status: 'Tayang' },
  { id: 'aturan-usia', kind: 'Aturan', title: 'Siapa yang boleh ikut', body: 'Pemain sesuai tahun lahir di tiap event. Satu pemain hanya boleh terdaftar di satu klub per musim.', date: '2026-11-16', status: 'Tayang' },
  { id: 'aturan-izin', kind: 'Aturan', title: 'Izin wali', body: 'Pemain di bawah 18 tahun butuh izin wali lewat akun OG wali. Tanpa izin, pendaftaran tidak diteruskan ke OBL.', date: '2026-11-16', status: 'Tayang' },
  { id: 'aturan-dokumen', kind: 'Aturan', title: 'Dokumen', body: 'Akta lahir atau kartu pelajar untuk cek usia. Admin OBL memeriksa sebelum menerima pendaftaran.', date: '2026-11-16', status: 'Tayang' },
  { id: 'u12-sby', kind: 'Berita', title: 'U12 Putri Surabaya dibuka Januari', body: 'Liga putri U12 pertama OBL digelar di DBL Arena Surabaya mulai Februari 2027.', date: '2026-12-13', image: '/img/player.jpg', status: 'Draf' }
];
const users: Row[] = [
  { id: 'rizky', name: 'Rizky Ananda', access: 'Admin OBL', scope: 'Semua data', last: '2026-12-13', mfa: true, status: 'Aktif' },
  { id: 'maya', name: 'Maya Lestari', access: 'Finance', scope: 'Booking, XP, payout', last: '2026-12-12', mfa: true, status: 'Aktif' },
  { id: 'wulan', name: 'Wulan Sari', access: 'Scorer', scope: 'Skor laga', last: '2026-12-12', mfa: false, status: 'Aktif' },
  { id: 'andi', name: 'Andi Wijaya', access: 'Owner klub', scope: 'Garuda Muda BC', last: '2026-12-13', mfa: false, status: 'Aktif' },
  { id: 'vibe', name: 'Vibe Sportswear', access: 'Tenant', scope: 'Vibe Sportswear', last: '2026-12-11', mfa: false, status: 'Aktif' },
  { id: 'dimas', name: 'Dimas Hartono', access: 'Coach', scope: 'U15 Garuda Muda BC', last: '2026-12-12', mfa: false, status: 'Aktif' }
];

const data: Data = { registrations, events, seasons, players, games, lines, clubs, transfers, classes, bookings, coaches, contracts, assessments, products, redemptions, xp, payouts, dues, campaigns, contents, users };

export const SEED: State = {
  role: null,
  data,
  log: [
    { at: '2026-12-13 08.10', role: 'admin', text: 'Rizky menyimpan draf berita U12 Putri Surabaya.', coll: 'contents', row: 'u12-sby' },
    { at: '2026-12-12 20.45', role: 'admin', text: 'Wulan mengisi skor laga Satria Selatan vs Banteng Barat.', coll: 'games', row: 'g-s4' },
    { at: '2026-12-12 18.02', role: 'admin', text: 'Box score Garuda Muda BC vs Rajawali Utara diverifikasi.', coll: 'games', row: 'g4' },
    { at: '2026-12-10 11.20', role: 'klub', text: 'Andi mengirim draf kontrak ke Yudha Pratama.', coll: 'contracts', row: 'K-2027-01' },
    { at: '2026-12-08 09.30', role: 'klub', text: 'Andi mengajukan transfer masuk Satya Mahendra.', coll: 'transfers', row: 'TR-2612-01' },
    { at: '2026-12-02 14.15', role: 'admin', text: 'Rizky menerima pendaftaran Fajar Nugroho.', coll: 'registrations', row: 'REG-1C6H' },
    { at: '2026-11-30 10.00', role: 'finance', text: 'Maya mentransfer payout November ke Vibe Sportswear.', coll: 'payouts', row: 'PO-2611-VB' }
  ],
  gates: { 'G0:0': true, 'G0:1': true, 'G0:2': true, 'G1:0': true, 'G1:1': true, 'G1:2': true },
  paid: {},
  lastBackup: '2026-12-13 02.00'
};
