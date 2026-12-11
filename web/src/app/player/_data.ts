/* Player-only demo data and helpers shared by Beranda and the player sub-pages. */

import { SEED, useActions, useStore, type DemoState } from '@/lib/store';
import { detail } from '@/lib/data';

/** Game detail id for a label like "Laga 3 vs Satria Selatan" (GAMES ids are g1..g4). */
export function gameHref(label: string) {
  const n = label.match(/Laga (\d)/)?.[1];
  return n && +n <= 4 ? detail('game', 'g' + n) : '/player/riwayat';
}

/** Week of 14–20 Des. `href` is where the row drills down to. */
export const AGENDA = [
  { id: 'bh', day: 'SEN', date: '14', title: 'Ball handling · sesi 4/4', meta: '16.00 · GOR Cempaka Putih · Coach Dimas', kind: 'Latihan', href: detail('class', 'ball') },
  { id: 'df', day: 'RAB', date: '16', title: 'Defense & fisik', meta: '16.00 · GOR Cempaka Putih · Coach Rina', kind: 'Latihan', href: detail('class', 'def') },
  { id: 'l5', day: 'SAB', date: '19', title: 'Laga 5 vs Elang Timur', meta: '16.00 · GOR Rawamangun · kumpul 15.00', kind: 'Laga', href: '/player/jadwal#laga-5' }
];

/** U15 group A after 4 games. Points: win 2, loss 1 (FIBA). */
export const STANDINGS = [
  { team: 'Satria Selatan', w: 4, l: 0, pf: 268, pa: 221 },
  { team: 'Garuda Muda BC', w: 3, l: 1, pf: 259, pa: 232, me: true },
  { team: 'Elang Timur', w: 2, l: 2, pf: 240, pa: 236 },
  { team: 'Rajawali Utara', w: 1, l: 3, pf: 228, pa: 255 },
  { team: 'Banteng Barat', w: 1, l: 3, pf: 219, pa: 247 },
  { team: 'Merpati Pusat', w: 1, l: 3, pf: 203, pa: 226 }
];

export interface XpLine { title: string; when: string; xp: number; href: string }

/** Seeded XP history before this demo session, newest first. `seedBill` is the seeded bill's index in state.bills. */
const pastXp = (seedBill: number): XpLine[] => [
  { title: 'Voucher minuman Fueletics', when: '07 Des', xp: -6000, href: '/player/wallet' },
  { title: 'Kelas Shooting Form', when: '05 Des', xp: 4500, href: detail('bill', seedBill) },
  { title: 'Badge Free Throw Stabil', when: '05 Des', xp: 500, href: detail('badge', 'ft') },
  { title: 'Hadir Laga 2 vs Banteng Barat', when: '29 Nov', xp: 200, href: detail('game', 'g2') },
  { title: 'Badge Darah Dingin', when: '29 Nov', xp: 500, href: detail('badge', 'dingin') },
  { title: 'Bonus Paspor terverifikasi', when: '02 Nov', xp: 1000, href: '/player/paspor' }
];

/** Full XP history: this session's redemptions, assessment and paid classes, then the seeded lines. */
export function xpHistory(state: DemoState): XpLine[] {
  const added = Math.max(0, state.bills.length - SEED.bills.length);
  return [
    ...state.redemptions.map((r) => ({ title: 'Tukar ' + r.name, when: r.status, xp: -r.cost, href: '/player/wallet/voucher/' + r.code })),
    ...(state.assessment.sent ? [{ title: 'Asesmen Coach Dimas', when: 'Baru saja', xp: 500, href: '/player/statistik' }] : []),
    ...state.bills.slice(0, added).map((b, i) => ({ title: b.title, when: 'Dibayar Ibu Sari', xp: Math.round(b.amount * 0.03), href: detail('bill', i) })),
    ...pastXp(state.bills.length - 1)
  ];
}

/** Events Raka finished before Musim Perdana; each has a certificate in Dokumen. */
export const PAST_EVENTS = [
  { id: '3x3', title: 'OBL 3x3 Jakarta Timur', meta: 'Okt 2026 · peringkat 3 dari 16 tim', img: '/img/game.jpg', pos: '70% 50%' },
  { id: 'clinic', title: 'Coaching Clinic Point Guard', meta: 'Sep 2026 · sertifikat peserta', img: '/img/gym.jpg', pos: '20% 60%' },
  { id: 'mini', title: 'Festival Mini Basket U14', meta: 'Jul 2026 · MVP grup B', img: '/img/player.jpg', pos: 'center 30%' }
];

export type DocTone = 'ok' | 'warn' | 'muted';

/** Raka's identity documents and guardian consents, with live consent status. */
export function passportDocs(state: DemoState) {
  const look = (id: string): [DocTone, string] => {
    const s = state.consents.find((c) => c.id === id)?.status;
    return s === 'approved' ? ['ok', 'Disetujui'] : s === 'declined' ? ['muted', 'Ditolak'] : ['warn', 'Menunggu'];
  };
  const trial = state.consents.find((c) => c.id === 'trial-raka');
  const [tTone, tStatus] = look('trial-raka');
  const [mTone, mStatus] = look('media-raka');
  return [
    { name: 'Akta kelahiran', meta: 'Diverifikasi OBL · 02 Nov 2026', tone: 'ok' as DocTone, status: 'Valid', href: '/player/dokumen#identitas' },
    { name: 'Kartu Keluarga', meta: 'Diverifikasi OBL · 02 Nov 2026', tone: 'ok' as DocTone, status: 'Valid', href: '/player/dokumen#identitas' },
    { name: 'Foto wajah', meta: 'Diambil di GOR Cempaka Putih · 18 Nov', tone: 'ok' as DocTone, status: 'Valid', href: '/player/dokumen#identitas' },
    { name: 'Izin wali untuk trial', meta: 'Ibu Sari · ' + (trial?.meta ?? 'TRIAL-JKT-2026'), tone: tTone, status: tStatus, href: detail('consent', 'trial-raka') },
    { name: 'Izin foto di media klub', meta: 'Ibu Sari · Garuda Muda BC', tone: mTone, status: mStatus, href: detail('consent', 'media-raka') }
  ];
}

export interface Variant { v: string; stock: number }
export interface Review { who: string; stars: number; text: string; date: string; variant?: string }
export interface QA { q: string; who: string; a: string; date: string }

export interface ProductInfo {
  desc: string;
  specs: [string, string][];
  /** Size options with stock; empty for one-size items. */
  sizes: Variant[];
  colors: { name: string; hex: string }[];
  sold: number;
  reviews: Review[];
  qa: QA[];
  sizeGuide?: { head: string[]; rows: string[][] };
  imgs: { src: string; pos: string }[];
}

/** Marketplace detail per CATALOG id. Tenant-added products get productInfo()'s generic fallback. */
export const PRODUCT_INFO: Record<string, ProductInfo> = {
  v: {
    desc: 'Potongan Rp10.000 untuk satu kelas OBL Academy, berlaku untuk semua kelas 4 sesi atau lebih. Kode voucher dimasukkan Ibu Sari saat booking kelas di aplikasi wali. Satu kode untuk satu booking, tidak bisa digabung dengan promo lain.',
    specs: [['Jenis', 'Voucher digital'], ['Nilai', 'Rp10.000'], ['Berlaku untuk', 'Kelas OBL Academy'], ['Penerbit', 'OBL']],
    sizes: [], colors: [], sold: 214,
    reviews: [
      { who: 'Kevin Halim', stars: 5, text: 'Langsung kepakai buat kelas Ball Handling. Mama tinggal masukin kode.', date: '02 Des' },
      { who: 'Bima Santoso', stars: 5, text: 'Paling worth it buat XP kecil.', date: '27 Nov' },
      { who: 'Gilang Ramadhan', stars: 4, text: 'Bagus, cuma tidak bisa digabung promo early bird.', date: '20 Nov' }
    ],
    qa: [{ q: 'Bisa dipakai untuk kelas Mini Basket adik?', who: 'Nadia', a: 'Bisa, selama booking dari akun wali yang sama.', date: '05 Des' }],
    imgs: [{ src: '/img/gym.jpg', pos: 'center' }, { src: '/img/game.jpg', pos: '30% 40%' }]
  },
  s: {
    desc: 'Kaos kaki basket dengan grip silikon di telapak supaya kaki tidak bergeser di dalam sepatu saat cut dan stop mendadak. Bantalan tebal di tumit dan ujung jari, bahan katun campur nilon yang cepat kering. Satu penukaran untuk satu pasang.',
    specs: [['Bahan', '70% katun, 25% nilon, 5% elastane'], ['Tinggi', 'Crew, 18 cm'], ['Berat', '60 g per pasang'], ['Asal', 'Bandung, Indonesia']],
    sizes: [{ v: '38–40', stock: 22 }, { v: '41–43', stock: 39 }, { v: '44–46', stock: 3 }],
    colors: [{ name: 'Hitam', hex: '#111111' }, { name: 'Putih', hex: '#F4F2EF' }],
    sold: 386,
    reviews: [
      { who: 'Yoga Saputra', stars: 5, text: 'Grip-nya kerasa banget, kaki tidak geser waktu crossover.', date: '08 Des', variant: '41–43 · Hitam' },
      { who: 'Fajar Nugroho', stars: 4, text: 'Enak dipakai, tapi warna putih cepat kotor kena lantai GOR.', date: '03 Des', variant: '41–43 · Putih' },
      { who: 'Kevin Halim', stars: 5, text: 'Ukuran 44–46 pas buat kaki besar.', date: '29 Nov', variant: '44–46 · Hitam' }
    ],
    qa: [{ q: 'Boleh dicuci mesin?', who: 'Bima', a: 'Boleh, air dingin dan dibalik dulu supaya grip awet.', date: '01 Des' }],
    sizeGuide: { head: ['Ukuran', 'Ukuran sepatu', 'Panjang kaki'], rows: [['38–40', '38 sampai 40', '24–25,5 cm'], ['41–43', '41 sampai 43', '26–27,5 cm'], ['44–46', '44 sampai 46', '28–29,5 cm']] },
    imgs: [{ src: '/img/player.jpg', pos: 'center 85%' }, { src: '/img/gym.jpg', pos: '70% 60%' }, { src: '/img/game.jpg', pos: 'center bottom' }]
  },
  b: {
    desc: 'Tas sepatu Vibe dengan panel jaring untuk sirkulasi udara supaya sepatu tidak lembap setelah latihan. Tali serut dan kantong kecil untuk kaos kaki. Muat sepatu sampai ukuran 46.',
    specs: [['Bahan', 'Polyester 600D dan jaring'], ['Ukuran', '38 x 30 cm'], ['Berat', '180 g'], ['Asal', 'Bandung, Indonesia']],
    sizes: [], colors: [{ name: 'Hitam', hex: '#111111' }, { name: 'Oranye', hex: '#E5582B' }], sold: 97,
    reviews: [{ who: 'Bima Santoso', stars: 4, text: 'Kuat, tapi talinya agak tipis.', date: '15 Nov', variant: 'Hitam' }],
    qa: [{ q: 'Kapan restock?', who: 'Raka', a: 'Restock Januari 2027, ikuti toko untuk kabar.', date: '06 Des' }],
    imgs: [{ src: '/img/gym.jpg', pos: '20% 70%' }, { src: '/img/player.jpg', pos: 'center' }]
  },
  j: {
    desc: 'Jersey latihan resmi OBL Musim Perdana dari bahan dry-fit berlubang mikro. Nomor punggung dan nama dicetak sesuai Paspor OG, jadi tiap jersey hanya untuk pemiliknya. Potongan longgar untuk bergerak bebas, jahitan rata supaya tidak lecet di bahu.',
    specs: [['Bahan', 'Polyester dry-fit 140 gsm'], ['Potongan', 'Regular, tanpa lengan'], ['Berat', '160 g'], ['Cetak', 'Sablon plastisol, nama dan nomor Paspor'], ['Asal', 'Bandung, Indonesia']],
    sizes: [{ v: 'S', stock: 4 }, { v: 'M', stock: 7 }, { v: 'L', stock: 5 }, { v: 'XL', stock: 0 }],
    colors: [{ name: 'Oranye kandang', hex: '#E5582B' }, { name: 'Hitam tandang', hex: '#111111' }],
    sold: 142,
    reviews: [
      { who: 'Bima Santoso', stars: 5, text: 'Bahannya adem, nomor 11 dicetak rapi. Dipakai tiap latihan.', date: '09 Des', variant: 'L · Oranye kandang' },
      { who: 'Kevin Halim', stars: 4, text: 'Ukuran XL cepat habis, untung masih dapat L.', date: '04 Des', variant: 'L · Hitam tandang' },
      { who: 'Gilang Ramadhan', stars: 5, text: 'Keren buat foto tim.', date: '28 Nov', variant: 'M · Oranye kandang' },
      { who: 'Yoga Saputra', stars: 3, text: 'Cetakan butuh 3 hari, jadi tidak bisa langsung dibawa.', date: '22 Nov', variant: 'M · Hitam tandang' }
    ],
    qa: [
      { q: 'Nama di punggung bisa diganti panggilan?', who: 'Gilang', a: 'Bisa, tulis di catatan saat ambil di booth. Maksimal 10 huruf.', date: '07 Des' },
      { q: 'XL kapan ada lagi?', who: 'Kevin', a: 'Batch kedua datang 08 Jan 2027.', date: '03 Des' }
    ],
    sizeGuide: { head: ['Ukuran', 'Lebar dada', 'Panjang', 'Tinggi badan'], rows: [['S', '48 cm', '68 cm', '145–155 cm'], ['M', '51 cm', '71 cm', '155–165 cm'], ['L', '54 cm', '74 cm', '165–175 cm'], ['XL', '57 cm', '77 cm', '175–185 cm']] },
    imgs: [{ src: '/img/player.jpg', pos: 'center 30%' }, { src: '/img/game.jpg', pos: '60% 40%' }, { src: '/img/gym.jpg', pos: 'center' }]
  }
};

/** Detail for any catalog product; tenant-added products get a generic page from their own fields. */
export function productInfo(p: { id: string; name: string; meta: string; tenant: string }, stock?: number): ProductInfo {
  return PRODUCT_INFO[p.id] ?? {
    desc: p.meta ? `${p.name}. ${p.meta}` : `${p.name} dari ${p.tenant}. Ambil di booth atau minta dikirim ke rumah.`,
    specs: [['Mitra', p.tenant], ['Stok', stock !== undefined ? `${stock} tersedia` : 'Tanya mitra'], ['Asal', 'Indonesia']],
    sizes: [], colors: [], sold: 0, reviews: [], qa: [],
    imgs: [{ src: '/img/gym.jpg', pos: 'center' }, { src: '/img/game.jpg', pos: 'center' }]
  };
}

export interface Tenant { slug: string; name: string; initials: string; color: string; rating: number; reviews: number; location: string; hours: string; about: string; since: string }

export const TENANTS: Tenant[] = [
  { slug: 'vibe', name: 'Vibe Sportswear', initials: 'VS', color: '#111111', rating: 4.8, reviews: 312, location: 'Booth B2, GOR Cempaka Putih, Jakarta Pusat', hours: 'Sab–Min 08.00–18.00 dan tiap hari laga', about: 'Apparel basket lokal dari Bandung. Mitra resmi jersey dan perlengkapan OBL Musim Perdana.', since: 'Mitra sejak Okt 2026' },
  { slug: 'obl', name: 'OBL', initials: 'OBL', color: '#C94417', rating: 4.9, reviews: 188, location: 'Meja OBL, GOR Cempaka Putih, Jakarta Pusat', hours: 'Sen–Sab 09.00–17.00', about: 'Voucher kelas dan klinik OBL Academy. Kode langsung masuk ke akun wali.', since: 'Penyelenggara liga' },
  { slug: 'fueletics', name: 'Fueletics', initials: 'FU', color: '#1E6B3A', rating: 4.6, reviews: 74, location: 'Booth A1, setiap laga OBL', hours: 'Hari laga 14.00–20.00', about: 'Minuman isotonik untuk atlet muda. Voucher minuman ditukar langsung di booth.', since: 'Mitra sejak Nov 2026' }
];

export const tenantOf = (name: string) => TENANTS.find((t) => t.name === name) ?? { ...TENANTS[0], slug: encodeURIComponent(name), name, initials: name.slice(0, 2).toUpperCase(), rating: 0, reviews: 0 };
export const WISHLIST = 'playerWishlist';
export const REVIEWS = 'productReviews';
export const QUESTIONS_P = 'productQuestions';

/** Delivery fee in XP when the item is sent home instead of collected at the booth. */
export const SHIP_XP = 2000;
export const VOUCHER_VALID = '10 Jan 2027';
export const BOOTH = 'Booth OBL, GOR Cempaka Putih · Sab 19 Des, 14.00–18.00';

/** Collection in state.items for Raka's agenda reminders. Rows: agendaId (AGENDA id or ''), title, day, time, note. */
export const REMINDERS = 'playerReminders';

/** Reminder records plus a toggle for agenda rows. Custom reminders (agendaId '') come from the Jadwal form. */
export function useReminders() {
  const { state } = useStore();
  const actions = useActions();
  const list = state.items[REMINDERS] ?? [];
  const find = (agendaId: string) => list.find((r) => r.agendaId === agendaId);
  const toggle = (a: { id: string; title: string; day: string; date: string; meta: string }) => {
    const r = find(a.id);
    if (r) actions.removeItem(REMINDERS, r.id, 'player', 'Pengingat ' + a.title);
    else actions.addItem(REMINDERS, { agendaId: a.id, title: a.title, day: `${a.day} ${a.date} Des`, time: a.meta.split(' · ')[0], note: 'H-1 dan 2 jam sebelum' }, 'player', 'Pengingat ' + a.title);
  };
  return { list, find, toggle };
}

/** Raka's box score per league game (GAMES ids). */
export const GAME_BOX: Record<string, { min: number; pts: number; reb: number; ast: number; stl: number; to: number; fg: string; tp: string; ft: string }> = {
  g4: { min: 28, pts: 16, reb: 4, ast: 7, stl: 3, to: 2, fg: '6/12', tp: '2/5', ft: '2/2' },
  g3: { min: 25, pts: 9, reb: 4, ast: 5, stl: 1, to: 3, fg: '3/11', tp: '1/5', ft: '2/4' },
  g2: { min: 27, pts: 14, reb: 3, ast: 6, stl: 2, to: 1, fg: '6/12', tp: '1/4', ft: '1/2' },
  g1: { min: 22, pts: 10, reb: 5, ast: 4, stl: 1, to: 2, fg: '4/10', tp: '0/3', ft: '2/2' }
};
