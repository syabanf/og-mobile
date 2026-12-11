/* Fixed demo data shared by several roles. Mutable demo state lives in store.tsx. */

export const RAKA = {
  name: 'Raka Pratama',
  first: 'Raka',
  no: 7,
  position: 'Point guard',
  age: 14,
  height: '168 cm',
  weight: '54 kg',
  team: 'Garuda Muda BC · U15',
  ogId: 'OG-7KQ4M2',
  photo: '/img/av-raka.jpg',
  score: 74,
  level: 'Development',
  stats: [
    { k: 'PTS', label: 'Poin / laga', v: '12.4', delta: '▲ 2.1', up: true, series: [8, 10, 14, 11, 15, 16] },
    { k: 'AST', label: 'Assist / laga', v: '5.3', delta: '▲ 0.8', up: true, series: [4, 5, 6, 4, 6, 7] },
    { k: 'REB', label: 'Rebound / laga', v: '4.1', delta: '▼ 0.4', up: false, series: [5, 4, 5, 3, 4, 3] },
    { k: 'FG', label: 'Akurasi FG', v: '38%', delta: '▲ 3%', up: true, series: [31, 35, 36, 34, 40, 42] }
  ],
  pointsPerGame: [8, 10, 14, 11, 15, 16],
  attrs: [{ k: 'ATLETIK', v: 72 }, { k: 'KARAKTER', v: 88 }, { k: 'IQ', v: 81 }, { k: 'SKILL', v: 76 }]
};

export const PEOPLE = {
  dimas: { name: 'Dimas Hartono', photo: '/img/av-dimas.jpg' },
  rina: { name: 'Rina Kartika', photo: '/img/av-rina.jpg' },
  yudha: { name: 'Yudha Pratama', photo: '/img/av-yudha.jpg' },
  sari: { name: 'Sari Pratama', photo: '/img/av-sari.jpg' },
  nadia: { name: 'Nadia Pratama', photo: '/img/av-nadia.jpg' },
  satya: { name: 'Satya Mahendra', photo: '/img/av-satya.jpg' }
};

export const GAMES = [
  { id: 'g4', wl: 'M', vs: 'vs Rajawali Utara', meta: 'Laga 4 · 12 Des · MVP', score: '68–61', line: '16 PTS · 7 AST' },
  { id: 'g3', wl: 'K', vs: 'vs Satria Selatan', meta: 'Laga 3 · 06 Des', score: '55–63', line: '9 PTS · 5 AST' },
  { id: 'g2', wl: 'M', vs: 'vs Banteng Barat', meta: 'Laga 2 · 29 Nov', score: '72–58', line: '14 PTS · 6 AST' },
  { id: 'g1', wl: 'M', vs: 'vs Merpati Pusat', meta: 'Laga 1 · 22 Nov', score: '64–50', line: '10 PTS · 4 AST' }
];

export type BadgeCat = 'ring' | 'shot' | 'pass' | 'def' | 'reb' | 'train';

export const BADGE_CATS: [BadgeCat, string][] = [
  ['ring', 'Dekat ring'], ['shot', 'Tembakan'], ['pass', 'Playmaking'],
  ['def', 'Bertahan'], ['reb', 'Rebound'], ['train', 'Latihan & karakter']
];

export const TIERS: [string, string][] = [['Terkunci', '#8A837C'], ['Perunggu', '#D99A6C'], ['Perak', '#C9D1D9'], ['Emas', '#E3B341']];

/** tier is the tier once earned; a badge counts as earned when its id is in DemoState.badges. */
export const BADGES: { id: string; cat: BadgeCat; name: string; desc: string; tier: number; progress: string }[] = [
  { id: 'paint', cat: 'ring', name: 'Raja Paint', desc: 'Cetak angka efisien dari dalam area paint.', tier: 2, progress: '21/30 poin paint ke Emas' },
  { id: 'layup', cat: 'ring', name: 'Layup Dua Tangan', desc: 'Selesaikan layup dengan tangan kiri dan kanan.', tier: 1, progress: '6/15 layup kiri ke Perak' },
  { id: 'contact', cat: 'ring', name: 'Tahan Benturan', desc: 'Tetap mencetak angka saat dikontak lawan.', tier: 1, progress: '1/3 and-one' },
  { id: 'putback', cat: 'ring', name: 'Putback Kilat', desc: 'Skor dari rebound ofensif dalam 2 detik.', tier: 1, progress: '2/5 putback' },
  { id: 'corner', cat: 'shot', name: 'Sniper Sudut', desc: 'Akurat dari pojok garis 3 poin.', tier: 1, progress: '3/10 tripoin sudut' },
  { id: 'dingin', cat: 'shot', name: 'Darah Dingin', desc: 'Masukkan tembakan di 2 menit akhir laga ketat.', tier: 1, progress: '2/5 ke Perak' },
  { id: 'ft', cat: 'shot', name: 'Free Throw Stabil', desc: 'Jaga lemparan bebas di atas 75% semusim.', tier: 1, progress: '71% dari target 75%' },
  { id: 'me', cat: 'pass', name: 'Mata Elang', desc: 'Umpan yang membuka tembakan 3 poin.', tier: 3, progress: 'Tingkat tertinggi' },
  { id: 'pm', cat: 'pass', name: 'Playmaker', desc: '5+ assist di 3 laga atau sesi berturut-turut.', tier: 2, progress: '4/5 laga ke Emas' },
  { id: 'pass', cat: 'pass', name: 'Dribel Aman', desc: 'Turnover di bawah 2 per laga.', tier: 1, progress: '1,8 TO · 1,2 ke Perak' },
  { id: 'vision', cat: 'pass', name: 'Baca Permainan', desc: 'Diberikan coach lewat asesmen.', tier: 1, progress: 'Dari asesmen coach' },
  { id: 'tc', cat: 'def', name: 'Tangan Cepat', desc: 'Curi bola dari dribel atau umpan lawan.', tier: 3, progress: 'Tingkat tertinggi' },
  { id: 'tight', cat: 'def', name: 'Penjaga Ketat', desc: 'Tahan lawan langsung di bawah 30% FG.', tier: 1, progress: 'Lawan 38% · target 30%' },
  { id: 'block', cat: 'def', name: 'Penolak', desc: 'Blok tembakan tanpa pelanggaran.', tier: 1, progress: '0/5 blok' },
  { id: 'hunter', cat: 'reb', name: 'Pemburu Bola', desc: 'Ambil rebound di luar area paint.', tier: 1, progress: '4,1 REB · 6 ke Perak' },
  { id: 'boxout', cat: 'reb', name: 'Kotak Rebound', desc: 'Tahan lawan dengan box out sampai bola jatuh.', tier: 1, progress: '2/10 box out' },
  { id: 'rl', cat: 'train', name: 'Rajin Latih', desc: 'Hadir di kelas OBL berturut-turut.', tier: 2, progress: '5/10 sesi ke Emas' },
  { id: 'mvp', cat: 'train', name: 'Pilihan Tim', desc: 'Terpilih MVP lewat voting laga.', tier: 1, progress: '0/1 voting' },
  { id: 'fair', cat: 'train', name: 'Fair Play', desc: 'Satu musim tanpa technical foul.', tier: 1, progress: 'Dihitung akhir musim' }
];

export const BADGE_TOTAL = 34;

/** Items tenants sell for XP. Player Wallet hides an item the tenant switched off. */
export const CATALOG = [
  { id: 'v', tag: 'VOUCHER', name: 'Voucher kelas Rp10.000', cost: 10000, meta: 'Dipakai saat booking kelas', tenant: 'OBL' },
  { id: 's', tag: 'GRIP', name: 'Kaos kaki grip OBL', cost: 8000, meta: 'Stok 64 · ambil di booth atau kirim', tenant: 'Vibe Sportswear' },
  { id: 'b', tag: 'BAG', name: 'Tas sepatu Vibe', cost: 22000, meta: 'Stok habis', tenant: 'Vibe Sportswear' },
  { id: 'j', tag: 'JERSEY', name: 'Jersey latihan OBL', cost: 45000, meta: 'Stok 18 · S, M, L, XL', tenant: 'Vibe Sportswear' }
];

/** OBL events open for sign-up. Codes match registrations and Admin OBL eventOpen. */
export const EVENTS = [
  { code: 'TRIAL-JKT-2026', title: 'OBL U15 Open Trial Jakarta 2026', city: 'Jakarta', venue: 'GOR Cempaka Putih', dates: '01–15 Des 2026', format: 'Trial · U15', ages: 'Lahir 2011 sampai 2013', fee: 0, quota: 120, filled: 96, img: '/img/gym.jpg',
    about: 'Trial terbuka untuk memilih 36 pemain U15 Jakarta yang masuk Musim Perdana. Coach OBL menilai dribel, tembakan, defense dan kerja sama tim.' },
  { code: 'CAMP-BDG-2026', title: 'OBL Youth Skills Camp Bandung 2026', city: 'Bandung', venue: 'GOR Pajajaran', dates: '20–22 Des 2026', format: 'Camp · U12–U16', ages: 'Lahir 2010 sampai 2015', fee: 0, quota: 80, filled: 41, img: '/img/game.jpg',
    about: 'Tiga hari latihan teknik dan fisik bersama coach berlisensi Perbasi. Hari terakhir ada cek skill yang masuk ke Paspor OG.' },
  { code: 'OBL-U16-JKT', title: 'Musim Perdana U16 Putra Jakarta', city: 'Jakarta', venue: 'GOR Cempaka Putih', dates: 'Jan–Mar 2027', format: '5v5 FIBA · U16', ages: 'Lahir 2010 sampai 2012', fee: 0, quota: 96, filled: 58, img: '/img/game.jpg',
    about: 'Liga 8 klub, 14 laga per tim, statistik dicatat scorer resmi. Cek skill wajib 05 Jan 2027 sebelum skuad dikunci.' },
  { code: 'OBL-U12-SBY', title: 'Musim Perdana U12 Putri Surabaya', city: 'Surabaya', venue: 'DBL Arena Surabaya', dates: 'Feb–Apr 2027', format: '5v5 FIBA · U12', ages: 'Lahir 2014 sampai 2016', fee: 0, quota: 72, filled: 0, img: '/img/player.jpg',
    about: 'Liga putri U12 pertama OBL di Surabaya. Pendaftaran dibuka Januari 2027.' }
];

/** Rules shown on the public OBL page and event detail. */
export const RULES = [
  ['Siapa yang boleh ikut', 'Pemain sesuai tahun lahir di tiap event. Satu pemain hanya boleh terdaftar di satu klub per musim.'],
  ['Izin wali', 'Pemain di bawah 18 tahun butuh izin wali lewat akun OG wali. Tanpa izin, pendaftaran tidak diteruskan ke OBL.'],
  ['Dokumen', 'Akta lahir atau kartu pelajar untuk cek usia. Admin OBL memeriksa sebelum menerima pendaftaran.'],
  ['Biaya', 'Pendaftaran semua event OBL musim ini gratis. Kelas latihan dibayar terpisah.'],
  ['Data anak', 'Statistik anak hanya tampil publik bila wali mengizinkan. Wali bisa mengubahnya kapan saja di Akun.']
] as const;

/** Classes for the coach list, class previews and waitlist. */
export const CLASSES = [
  { id: 'shoot', title: 'Shooting Form & Footwork', coach: 'dimas', level: 'U12–U15', venue: 'GOR Cempaka Putih', schedule: 'Sabtu 08.00 · 4 sesi', price: 540000, seats: 16, taken: 13, img: '/img/gym.jpg' },
  { id: 'ball', title: 'Ball Handling', coach: 'dimas', level: 'U12–U15', venue: 'GOR Cempaka Putih', schedule: 'Jumat 16.00 · 4 sesi', price: 480000, seats: 14, taken: 14, img: '/img/game.jpg' },
  { id: 'def', title: 'Defense & Fisik', coach: 'rina', level: 'U14–U16', venue: 'GOR Rawamangun', schedule: 'Rabu 16.00 · 6 sesi', price: 660000, seats: 18, taken: 18, img: '/img/player.jpg' },
  { id: 'mini', title: 'Mini Basket Ceria', coach: 'yudha', level: 'U8–U11', venue: 'GOR Rawamangun', schedule: 'Minggu 09.00 · 4 sesi', price: 400000, seats: 20, taken: 11, img: '/img/gym.jpg' }
];

/** Coach directory (keys match PEOPLE). */
export const COACHES = {
  dimas: { license: 'Lisensi B Perbasi', years: 9, focus: 'Shooting dan ball handling', rating: 4.8, reviews: 46, bio: 'Mantan guard IBL. Melatih U15 Garuda Muda BC sejak 2021.' },
  rina: { license: 'Lisensi B Perbasi', years: 7, focus: 'Defense dan kondisi fisik', rating: 4.7, reviews: 31, bio: 'Pelatih fisik tim putri DKI di Porprov 2023.' },
  yudha: { license: 'Lisensi C Perbasi', years: 3, focus: 'Mini basket dan dasar', rating: 4.6, reviews: 12, bio: 'Guru olahraga SD, fokus pada anak 8 sampai 11 tahun.' }
} as const;

export const NEWS = [
  { id: 'jadwal-u16', tag: 'Jadwal', title: 'Jadwal cek skill U16 Jakarta keluar', date: '10 Des 2026', img: '/img/gym.jpg', body: 'Cek skill Musim Perdana U16 Putra Jakarta digelar 05 Jan 2027 di GOR Cempaka Putih, mulai 07.00. Bawa sepatu basket, botol minum dan kartu pelajar.' },
  { id: 'mvp-laga4', tag: 'Laga', title: 'Raka Pratama MVP laga 4', date: '12 Des 2026', img: '/img/game.jpg', body: 'Garuda Muda BC menang 68–61 atas Rajawali Utara. Raka mencetak 16 poin dan 7 assist dan terpilih MVP lewat voting.' },
  { id: 'camp-bdg', tag: 'Event', title: 'Skills Camp Bandung tersisa 39 kursi', date: '09 Des 2026', img: '/img/player.jpg', body: 'Youth Skills Camp Bandung 20–22 Des masih menerima 39 pemain. Gratis untuk pemain terdaftar OBL.' }
];

/** Drill-down target for any tappable item. kind: event, game, badge, coach, class, news, product, training, consent, bill, redemption, registration, player. */
export const detail = (kind: string, id: string | number) => `/detail/${kind}/${encodeURIComponent(String(id))}`;

export const rp = (n: number) => 'Rp' + n.toLocaleString('id-ID');
export const fmt = (n: number) => n.toLocaleString('id-ID');
