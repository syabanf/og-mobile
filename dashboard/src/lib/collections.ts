import { OWN_CLUB, OWN_TENANT } from './access';
import { TODAY, addDays, daysTo, find, fmt, rowsOf, rp, tgl } from './format';
import { playerFromReg } from './seed';
import { activeRegs, averages, scoreMismatch, seatsTaken } from './stats';
import { num, text, type Data, type Role, type Row, type Value } from './types';

export interface Field {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'money' | 'xp' | 'date' | 'month' | 'area' | 'bool';
  options?: string[];
  /** Nilainya id baris di koleksi lain; tampil sebagai tautan. */
  ref?: string;
  /** Judul daftar terkait di halaman koleksi `ref`. */
  rel?: string;
  req?: boolean;
  /** Tampil di detail, tidak bisa diisi lewat formulir. */
  ro?: boolean;
  calc?: (row: Row, d: Data) => Value;
}
export interface Action {
  label: string;
  tone?: 'accent' | 'plain';
  when: (r: Row) => boolean;
  /** Alasan tindakan belum bisa dijalankan. */
  blocked?: (r: Row, d: Data) => string;
  body: string;
  input?: { label: string; type: 'text' | 'number'; req?: boolean };
  bulk?: boolean;
  roles?: Role[];
  /** Mengubah draft data dan mengembalikan akhir kalimat log setelah nama baris. */
  run: (d: Data, r: Row, input: string) => string;
}
interface Coll {
  title: string;
  one: string;
  icon: string;
  intro: string;
  label: (r: Row, d: Data) => string;
  fields: Field[];
  columns: string[];
  filters?: string[];
  actions?: Action[];
  /** Nilai awal formulir tambah. */
  blank?: Partial<Row>;
  prefix: string;
  noCreate?: boolean;
  validate?: (r: Row, d: Data) => string;
}

const set = (patch: Partial<Row>, log: string) => (_: Data, r: Row) => { Object.assign(r, patch); return log; };
const nameOf = (r: Row) => text(r.name ?? r.title);
const refName = (d: Data, coll: string, id: unknown) => { const r = find(d, coll, id); return r ? COLLS[coll].label(r, d) : text(id as Value); };
const endAfterStart = (r: Row) => (text(r.end) < text(r.start) ? 'Tanggal selesai harus setelah tanggal mulai.' : '');
const missingDocs = (r: Row) => [['docAkta', 'akta lahir'], ['docFoto', 'pas foto'], ['docKK', 'kartu keluarga']].filter(([k]) => !r[k]).map(([, l]) => l);
const lockedClub = (r: Row, d: Data) => [r.from, r.to].map((id) => find(d, 'clubs', id)).find((c) => c?.locked);
const STATUS = (options: string[], ro = true): Field => ({ key: 'status', label: 'Status', options, ro });

export const COLLS: Record<string, Coll> = {
  registrations: {
    title: 'Pendaftaran', one: 'pendaftaran', icon: 'doc', prefix: 'REG-', label: nameOf,
    intro: 'Cek dokumen, lalu terima atau tolak. Pendaftaran masuk ke sini setelah wali memberi izin.',
    fields: [
      { key: 'name', label: 'Pemain', req: true }, { key: 'id', label: 'No. pendaftaran', ro: true }, { key: 'event', label: 'Event', ref: 'events', req: true }, STATUS([...['Ditinjau OBL', 'Menunggu izin wali', 'Diterima'], 'Ditolak OBL', 'Ditolak wali']),
      { key: 'submitted', label: 'Tanggal daftar', type: 'date', req: true }, { key: 'birth', label: 'Tanggal lahir', type: 'date', req: true }, { key: 'school', label: 'Sekolah', req: true },
      { key: 'position', label: 'Posisi', options: ['Guard', 'Forward', 'Center'] }, { key: 'size', label: 'Ukuran jersey', options: ['S', 'M', 'L', 'XL'] },
      { key: 'guardian', label: 'Wali', req: true }, { key: 'relation', label: 'Hubungan', options: ['Orang tua', 'Kakak', 'Wali sah'] }, { key: 'phone', label: 'No. HP wali', req: true }, { key: 'source', label: 'Sumber', ref: 'campaigns' },
      { key: 'docAkta', label: 'Akta lahir', type: 'bool' }, { key: 'docFoto', label: 'Pas foto', type: 'bool' }, { key: 'docKK', label: 'Kartu keluarga', type: 'bool' },
      { key: 'decided', label: 'Tanggal keputusan', type: 'date', ro: true }, { key: 'reminded', label: 'Wali diingatkan', type: 'date', ro: true }, { key: 'note', label: 'Catatan', type: 'area' }
    ],
    columns: ['name', 'event', 'submitted', 'school', 'guardian', 'source', 'status'], filters: ['event', 'source', 'position', 'size'],
    blank: { submitted: TODAY, status: 'Menunggu izin wali', docAkta: false, docFoto: false, docKK: false },
    validate: (r, d) => {
      const e = find(d, 'events', r.event);
      const isNew = !find(d, 'registrations', r.id);
      return isNew && e && activeRegs(d, e.id).length >= num(e.quota) ? `Kuota ${text(e.title)} sudah penuh.` : '';
    },
    actions: [
      {
        label: 'Terima', tone: 'accent', bulk: true, when: (r) => r.status === 'Ditinjau OBL', body: 'Pemain mendapat konfirmasi di aplikasi dan datanya masuk ke daftar Pemain.',
        blocked: (r) => { const m = missingDocs(r); return m.length ? `Dokumen kurang: ${m.join(', ')}.` : ''; },
        run: (d, r) => {
          Object.assign(r, { status: 'Diterima', decided: TODAY });
          const known = d.players.find((p) => p.name === r.name && p.birth === r.birth);
          if (known) known.reg = r.id; else d.players.unshift(playerFromReg(r));
          return 'diterima';
        }
      },
      { label: 'Tolak', bulk: true, when: (r) => r.status === 'Ditinjau OBL', body: 'Wali menerima alasan penolakan di aplikasi.', input: { label: 'Alasan untuk wali', type: 'text', req: true }, run: (_, r, note) => { Object.assign(r, { status: 'Ditolak OBL', decided: TODAY, note }); return `ditolak: ${note}`; } },
      { label: 'Ingatkan wali', bulk: true, tone: 'accent', when: (r) => r.status === 'Menunggu izin wali', blocked: (r) => (r.reminded === TODAY ? 'Wali sudah diingatkan hari ini.' : ''), body: 'Wali menerima pengingat untuk memberi izin. Izin hanya bisa diberikan dari akun wali.', run: set({ reminded: TODAY }, 'diingatkan lewat wali') },
      {
        label: 'Tinjau ulang', when: (r) => r.status === 'Diterima' || r.status === 'Ditolak OBL', body: 'Status kembali ke Ditinjau OBL dan keputusan sebelumnya dihapus.',
        blocked: (r, d) => (rowsOf(d, 'players').some((p) => p.reg === r.id && p.club) ? 'Pemain sudah masuk skuad klub.' : ''),
        run: (d, r) => { Object.assign(r, { status: 'Ditinjau OBL', decided: '', note: '' }); d.players = d.players.filter((p) => p.reg !== r.id); return 'ditinjau ulang'; }
      }
    ]
  },
  events: {
    title: 'Event', one: 'event', icon: 'trophy', prefix: 'EV-', label: nameOf, intro: 'Trial, camp dan liga yang bisa didaftari lewat aplikasi.',
    fields: [
      { key: 'title', label: 'Nama event', req: true }, { key: 'season', label: 'Musim', ref: 'seasons', req: true }, { key: 'kind', label: 'Jenis', options: ['Trial', 'Camp', 'Liga'] }, STATUS(['Dibuka', 'Ditutup']),
      { key: 'city', label: 'Kota', req: true }, { key: 'venue', label: 'Tempat', req: true }, { key: 'start', label: 'Mulai', type: 'date', req: true }, { key: 'end', label: 'Selesai', type: 'date', req: true }, { key: 'ages', label: 'Batas usia', req: true },
      { key: 'quota', label: 'Kuota', type: 'number', req: true }, { key: 'filled', label: 'Terisi', type: 'number', ro: true, calc: (r, d) => activeRegs(d, r.id).length }, { key: 'about', label: 'Keterangan', type: 'area' }
    ],
    columns: ['title', 'kind', 'city', 'start', 'filled', 'quota', 'status'], filters: ['kind', 'city', 'season'], blank: { status: 'Ditutup', kind: 'Trial', season: 'perdana' },
    validate: (r, d) => endAfterStart(r) || (num(r.quota) < activeRegs(d, r.id).length ? `Kuota tidak boleh di bawah ${activeRegs(d, r.id).length} pendaftar yang sudah ada.` : ''),
    actions: [
      { label: 'Buka pendaftaran', tone: 'accent', when: (r) => r.status === 'Ditutup', body: 'Event tampil di aplikasi dan bisa didaftari.', blocked: (r) => (text(r.end) < TODAY ? 'Tanggal event sudah lewat.' : ''), run: set({ status: 'Dibuka' }, 'dibuka untuk pendaftaran') },
      { label: 'Tutup pendaftaran', when: (r) => r.status === 'Dibuka', body: 'Pemain tidak bisa mendaftar lagi. Pendaftaran yang sudah masuk tetap bisa ditinjau.', run: set({ status: 'Ditutup' }, 'ditutup dari pendaftaran') }
    ]
  },
  seasons: {
    title: 'Musim', one: 'musim', icon: 'calendar', prefix: 'M-', label: nameOf, intro: 'Musim mengelompokkan event dan jadwal laga.',
    fields: [{ key: 'name', label: 'Nama musim', req: true }, STATUS(['Draf', 'Berjalan', 'Selesai']), { key: 'start', label: 'Mulai', type: 'date', req: true }, { key: 'end', label: 'Selesai', type: 'date', req: true }, { key: 'note', label: 'Keterangan', type: 'area' }],
    columns: ['name', 'start', 'end', 'status'], blank: { status: 'Draf' }, validate: endAfterStart,
    actions: [
      { label: 'Mulai musim', tone: 'accent', when: (r) => r.status === 'Draf', body: 'Musim berstatus Berjalan di aplikasi.', run: set({ status: 'Berjalan' }, 'dimulai') },
      { label: 'Tutup musim', when: (r) => r.status === 'Berjalan', body: 'Musim berstatus Selesai dan klasemen menjadi arsip.', blocked: (r, d) => { const n = rowsOf(d, 'games').filter((g) => g.season === r.id && g.status !== 'Terverifikasi').length; return n ? `Masih ada ${n} laga yang belum terverifikasi.` : ''; }, run: set({ status: 'Selesai' }, 'ditutup') }
    ]
  },
  players: {
    title: 'Pemain', one: 'pemain', icon: 'users', prefix: 'p-', label: nameOf, intro: 'Pemain terdaftar, klubnya, hasil cek skill dan izin privasi dari wali.',
    fields: [
      { key: 'name', label: 'Nama', req: true }, { key: 'club', label: 'Klub', ref: 'clubs' }, { key: 'no', label: 'Nomor', type: 'number' }, { key: 'position', label: 'Posisi', options: ['Guard', 'Forward', 'Center'] }, { key: 'age', label: 'Kelompok', options: ['U12', 'U15', 'U16', 'Camp'] },
      { key: 'birth', label: 'Tanggal lahir', type: 'date', req: true }, { key: 'guardian', label: 'Wali', req: true }, { key: 'phone', label: 'No. HP wali' }, { key: 'skill', label: 'Cek skill', options: ['Belum', 'Cek ulang', 'Lulus'] }, STATUS(['Aktif', 'Cedera', 'Nonaktif'], false),
      { key: 'ppg', label: 'Poin per laga', type: 'number', ro: true, calc: (r, d) => Number((averages({ lines: rowsOf(d, 'lines').filter((l) => l.player === r.id) })[0]?.pts ?? 0).toFixed(1)) },
      { key: 'publicStats', label: 'Izin: statistik publik', type: 'bool' }, { key: 'mediaPhotos', label: 'Izin: foto media', type: 'bool' }, { key: 'scouts', label: 'Izin: dilihat scout', type: 'bool' }, { key: 'reg', label: 'Pendaftaran', ref: 'registrations', ro: true }
    ],
    columns: ['name', 'club', 'no', 'position', 'age', 'skill', 'ppg', 'status'], filters: ['club', 'position', 'age', 'skill'], blank: { status: 'Aktif', skill: 'Belum', publicStats: false, mediaPhotos: false, scouts: false, age: 'U15' },
    validate: (r, d) => {
      const twin = r.club && num(r.no) > 0 && rowsOf(d, 'players').find((p) => p.id !== r.id && p.club === r.club && num(p.no) === num(r.no));
      return twin ? `Nomor ${text(r.no)} sudah dipakai ${text(twin.name)}.` : '';
    },
    actions: [{ label: 'Luluskan cek skill', bulk: true, tone: 'accent', when: (r) => r.skill !== 'Lulus', body: 'Pemain boleh masuk skuad dan bermain di laga resmi.', run: set({ skill: 'Lulus' }, 'lulus cek skill') }]
  },
  games: {
    title: 'Laga', one: 'laga', icon: 'ball', prefix: 'G-', label: (r, d) => `${refName(d, 'clubs', r.home)} vs ${refName(d, 'clubs', r.away)}`, intro: 'Jadwal dan hasil. Skor yang diisi scorer diperiksa sebelum berstatus Terverifikasi.',
    fields: [
      { key: 'match', label: 'Laga', ro: true, calc: (r, d) => COLLS.games.label(r, d) }, { key: 'season', label: 'Musim', ref: 'seasons', req: true }, { key: 'round', label: 'Putaran', type: 'number', req: true }, { key: 'date', label: 'Tanggal', type: 'date', req: true }, { key: 'time', label: 'Jam', req: true },
      { key: 'home', label: 'Kandang', ref: 'clubs', rel: 'Laga kandang', req: true }, { key: 'away', label: 'Tandang', ref: 'clubs', rel: 'Laga tandang', req: true }, { key: 'venue', label: 'Tempat', req: true },
      { key: 'score', label: 'Skor', ro: true, calc: (r) => (r.status === 'Terjadwal' ? '–' : `${num(r.hs)}–${num(r.as)}`) }, STATUS(['Terjadwal', 'Menunggu verifikasi', 'Terverifikasi']), { key: 'scorer', label: 'Scorer', ro: true }
    ],
    columns: ['match', 'round', 'date', 'time', 'venue', 'score', 'status'], filters: ['round', 'home', 'away'], blank: { season: 'perdana', status: 'Terjadwal', hs: 0, as: 0, scorer: '', time: '16.00' },
    validate: (r) => (r.home === r.away ? 'Klub kandang dan tandang harus berbeda.' : ''),
    actions: [
      { label: 'Verifikasi skor', tone: 'accent', bulk: true, when: (r) => r.status === 'Menunggu verifikasi', body: 'Skor dan statistik laga menjadi hasil resmi di aplikasi.', blocked: (r, d) => scoreMismatch(d, r), roles: ['admin'], run: set({ status: 'Terverifikasi' }, 'diverifikasi') },
      { label: 'Buka koreksi', when: (r) => r.status === 'Terverifikasi', body: 'Status kembali ke Menunggu verifikasi sampai skor diperiksa lagi.', input: { label: 'Alasan koreksi', type: 'text', req: true }, roles: ['admin'], run: (_, r, why) => { r.status = 'Menunggu verifikasi'; return `dibuka untuk koreksi: ${why}`; } }
    ]
  },
  lines: {
    title: 'Statistik pemain', one: 'baris statistik', icon: 'chart', prefix: 'L-', label: (r, d) => `${refName(d, 'players', r.player)}, ${num(r.pts)} poin`, intro: 'Box score per pemain per laga.',
    fields: [
      { key: 'game', label: 'Laga', ref: 'games', rel: 'Box score', req: true }, { key: 'player', label: 'Pemain', ref: 'players', rel: 'Riwayat laga', req: true }, { key: 'min', label: 'Menit', type: 'number' }, { key: 'pts', label: 'Poin', type: 'number', req: true },
      { key: 'ast', label: 'Assist', type: 'number' }, { key: 'reb', label: 'Rebound', type: 'number' }, { key: 'fgm', label: 'Tembakan masuk', type: 'number' }, { key: 'fga', label: 'Tembakan', type: 'number' }
    ],
    columns: ['player', 'game', 'min', 'pts', 'ast', 'reb', 'fgm', 'fga'], filters: ['game'],
    validate: (r, d) => (num(r.fgm) > num(r.fga) ? 'Tembakan masuk tidak boleh lebih dari jumlah tembakan.' : rowsOf(d, 'lines').some((l) => l.id !== r.id && l.game === r.game && l.player === r.player) ? 'Pemain ini sudah punya baris di laga tersebut.' : '')
  },
  clubs: {
    title: 'Klub', one: 'klub', icon: 'shield', prefix: 'C-', label: nameOf, intro: 'Klub peserta, skuad dan status kunci skuad.',
    fields: [
      { key: 'name', label: 'Nama klub', req: true }, { key: 'city', label: 'Wilayah', req: true }, { key: 'court', label: 'Lapangan', req: true }, { key: 'owner', label: 'Owner' }, STATUS(['Terverifikasi', 'Ditinjau'], false),
      { key: 'squad', label: 'Jumlah skuad', type: 'number', ro: true, calc: (r, d) => rowsOf(d, 'players').filter((p) => p.club === r.id).length }, { key: 'locked', label: 'Skuad dikunci', type: 'bool', ro: true }
    ],
    columns: ['name', 'city', 'court', 'squad', 'locked', 'status'], blank: { locked: false, status: 'Ditinjau' },
    actions: [
      { label: 'Kunci skuad', tone: 'accent', bulk: true, when: (r) => !r.locked, body: 'Transfer dari dan ke klub ini berhenti sampai kunci dibuka.', blocked: (r, d) => { const n = rowsOf(d, 'transfers').filter((t) => t.status === 'Menunggu review' && (t.from === r.id || t.to === r.id)).length; return n ? `${n} transfer klub ini masih menunggu review.` : ''; }, run: set({ locked: true }, 'dikunci skuadnya') },
      { label: 'Buka kunci skuad', when: (r) => !!r.locked, body: 'Klub bisa mengajukan transfer lagi.', run: set({ locked: false }, 'dibuka kunci skuadnya') }
    ]
  },
  transfers: {
    title: 'Transfer', one: 'transfer', icon: 'swap', prefix: 'TR-', label: (r, d) => refName(d, 'players', r.player), intro: 'Perpindahan pemain antar klub. OBL memutuskan sebelum tenggat.',
    fields: [
      { key: 'player', label: 'Pemain', ref: 'players', req: true }, { key: 'from', label: 'Klub asal', ref: 'clubs', rel: 'Transfer keluar', req: true }, { key: 'to', label: 'Klub tujuan', ref: 'clubs', rel: 'Transfer masuk', req: true },
      { key: 'date', label: 'Diajukan', type: 'date', req: true }, { key: 'deadline', label: 'Tenggat', type: 'date', req: true }, STATUS(['Menunggu review', 'Disetujui', 'Ditolak']), { key: 'reason', label: 'Alasan', type: 'area', req: true }, { key: 'note', label: 'Catatan OBL', ro: true }
    ],
    columns: ['player', 'from', 'to', 'date', 'deadline', 'status'], filters: ['from', 'to'], blank: { date: TODAY, deadline: addDays(TODAY, 7), status: 'Menunggu review' },
    validate: (r, d) => {
      const lock = lockedClub(r, d);
      if (r.from === r.to) return 'Klub asal dan tujuan harus berbeda.';
      if (find(d, 'players', r.player)?.club !== r.from && r.status === 'Menunggu review') return 'Klub asal tidak sama dengan klub pemain sekarang.';
      return lock ? `Skuad ${text(lock.name)} sedang dikunci.` : '';
    },
    actions: [
      { label: 'Setujui', tone: 'accent', roles: ['admin'], when: (r) => r.status === 'Menunggu review', body: 'Pemain langsung pindah ke skuad klub tujuan.', blocked: (r, d) => { const c = lockedClub(r, d); return c ? `Skuad ${text(c.name)} sedang dikunci.` : ''; }, run: (d, r) => { const p = find(d, 'players', r.player); if (p) Object.assign(p, { club: r.to, no: 0 }); r.status = 'Disetujui'; return `disetujui pindah ke ${refName(d, 'clubs', r.to)}`; } },
      { label: 'Tolak', roles: ['admin'], when: (r) => r.status === 'Menunggu review', body: 'Pemain tetap di klub asal.', input: { label: 'Alasan untuk klub', type: 'text', req: true }, run: (_, r, note) => { Object.assign(r, { status: 'Ditolak', note }); return `ditolak transfernya: ${note}`; } }
    ]
  },
  classes: {
    title: 'Kelas', one: 'kelas', icon: 'whistle', prefix: 'KL-', label: nameOf, intro: 'Kelas latihan, jadwal, harga dan sisa kursi.',
    fields: [
      { key: 'title', label: 'Nama kelas', req: true }, { key: 'coach', label: 'Coach', ref: 'coaches', req: true }, { key: 'level', label: 'Kelompok usia', req: true }, { key: 'schedule', label: 'Jadwal', req: true }, { key: 'venue', label: 'Tempat', req: true }, { key: 'sessions', label: 'Jumlah sesi', type: 'number', req: true },
      { key: 'price', label: 'Harga', type: 'money', req: true }, { key: 'seats', label: 'Kursi', type: 'number', req: true }, { key: 'taken', label: 'Terisi', type: 'number', ro: true, calc: (r, d) => seatsTaken(d, r.id) }, STATUS(['Dibuka', 'Ditutup'])
    ],
    columns: ['title', 'coach', 'schedule', 'venue', 'price', 'taken', 'seats', 'status'], filters: ['coach', 'venue'], blank: { status: 'Ditutup' },
    validate: (r, d) => (num(r.seats) < seatsTaken(d, r.id) ? `Kursi tidak boleh di bawah ${seatsTaken(d, r.id)} yang sudah terisi.` : ''),
    actions: [
      { label: 'Buka kelas', tone: 'accent', when: (r) => r.status === 'Ditutup', body: 'Kelas tampil di aplikasi dan bisa dibooking.', blocked: (r, d) => (find(d, 'coaches', r.coach)?.status === 'Disetujui' ? '' : 'Coach kelas ini belum disetujui OBL.'), run: set({ status: 'Dibuka' }, 'dibuka') },
      { label: 'Tutup kelas', when: (r) => r.status === 'Dibuka', body: 'Kelas tidak menerima booking baru. Booking yang ada tetap berlaku.', run: set({ status: 'Ditutup' }, 'ditutup') }
    ]
  },
  coaches: {
    title: 'Coach', one: 'coach', icon: 'star', prefix: 'CO-', label: nameOf, intro: 'Profil, lisensi dan persetujuan coach.',
    fields: [
      { key: 'name', label: 'Nama', req: true }, { key: 'club', label: 'Klub', ref: 'clubs' }, { key: 'license', label: 'Lisensi', req: true }, { key: 'licenseUntil', label: 'Lisensi berlaku sampai', type: 'date', req: true }, { key: 'years', label: 'Pengalaman (tahun)', type: 'number' }, { key: 'focus', label: 'Fokus', req: true },
      { key: 'rating', label: 'Rating', type: 'number', ro: true }, { key: 'reviews', label: 'Ulasan', type: 'number', ro: true }, STATUS(['Menunggu verifikasi', 'Disetujui', 'Ditolak'])
    ],
    columns: ['name', 'club', 'license', 'licenseUntil', 'focus', 'rating', 'status'], filters: ['club', 'license'], blank: { status: 'Menunggu verifikasi', rating: 0, reviews: 0 },
    actions: [
      { label: 'Setujui coach', tone: 'accent', roles: ['admin'], when: (r) => r.status !== 'Disetujui', body: 'Coach tampil di direktori dan kelasnya bisa dibuka.', blocked: (r) => (text(r.licenseUntil) < TODAY ? 'Lisensi sudah habis masa berlakunya.' : ''), run: set({ status: 'Disetujui' }, 'disetujui sebagai coach') },
      { label: 'Tolak', roles: ['admin'], when: (r) => r.status === 'Menunggu verifikasi', body: 'Coach tidak tampil di direktori.', input: { label: 'Alasan', type: 'text', req: true }, run: (_, r, why) => { r.status = 'Ditolak'; return `ditolak: ${why}`; } }
    ]
  },
  contracts: {
    title: 'Kontrak coach', one: 'kontrak', icon: 'clip', prefix: 'K-', label: (r, d) => `${refName(d, 'coaches', r.coach)}, ${text(r.role)}`, intro: 'Kontrak coach dengan klub, honor dan masa berlaku.',
    fields: [
      { key: 'coach', label: 'Coach', ref: 'coaches', req: true }, { key: 'club', label: 'Klub', ref: 'clubs', req: true }, { key: 'role', label: 'Peran', req: true }, { key: 'start', label: 'Mulai', type: 'date', req: true }, { key: 'end', label: 'Berakhir', type: 'date', req: true },
      { key: 'fee', label: 'Honor per bulan', type: 'money', req: true }, { key: 'sessions', label: 'Sesi per bulan', type: 'number' }, { key: 'left', label: 'Sisa hari', type: 'number', ro: true, calc: (r) => Math.max(0, daysTo(text(r.end))) }, STATUS(['Menunggu tanda tangan', 'Aktif', 'Segera berakhir', 'Berakhir'])
    ],
    columns: ['coach', 'club', 'role', 'end', 'left', 'fee', 'status'], filters: ['club', 'coach'], blank: { status: 'Menunggu tanda tangan', club: OWN_CLUB }, validate: endAfterStart,
    actions: [
      { label: 'Catat tanda tangan', tone: 'accent', when: (r) => r.status === 'Menunggu tanda tangan', body: 'Pakai setelah coach menandatangani. Kontrak menjadi Aktif.', blocked: (r, d) => (find(d, 'coaches', r.coach)?.status === 'Disetujui' ? '' : 'Coach belum disetujui OBL.'), run: set({ status: 'Aktif' }, 'ditandatangani') },
      { label: 'Perpanjang 12 bulan', tone: 'accent', when: (r) => r.status === 'Aktif' || r.status === 'Segera berakhir', body: 'Tanggal berakhir mundur 12 bulan dengan honor yang sama.', run: (_, r) => { const [y, rest] = [Number(text(r.end).slice(0, 4)) + 1, text(r.end).slice(4)]; Object.assign(r, { end: y + rest, status: 'Aktif' }); return `diperpanjang sampai ${tgl(r.end)}`; } },
      { label: 'Akhiri kontrak', when: (r) => r.status === 'Aktif' || r.status === 'Segera berakhir', body: 'Kontrak berakhir hari ini.', input: { label: 'Alasan', type: 'text', req: true }, run: (_, r, why) => { Object.assign(r, { end: TODAY, status: 'Berakhir' }); return `diakhiri: ${why}`; } }
    ]
  },
  assessments: {
    title: 'Asesmen', one: 'asesmen', icon: 'clip', prefix: 'AS-', label: (r, d) => refName(d, 'players', r.player), intro: 'Nilai coach dalam skala 1 sampai 5.',
    fields: [
      { key: 'player', label: 'Pemain', ref: 'players', req: true }, { key: 'coach', label: 'Coach', ref: 'coaches', req: true }, { key: 'date', label: 'Tanggal', type: 'date', req: true },
      ...[['shoot', 'Shooting'], ['handle', 'Ball handling'], ['defense', 'Defense'], ['physical', 'Fisik'], ['attitude', 'Sikap']].map(([key, label]): Field => ({ key, label, type: 'number', req: true })), STATUS(['Draf', 'Terkirim']), { key: 'note', label: 'Catatan coach', type: 'area' }
    ],
    columns: ['player', 'coach', 'date', 'shoot', 'handle', 'defense', 'physical', 'attitude', 'status'], filters: ['coach'], blank: { status: 'Draf', date: TODAY },
    validate: (r) => (['shoot', 'handle', 'defense', 'physical', 'attitude'].some((k) => num(r[k]) < 1 || num(r[k]) > 5) ? 'Nilai harus 1 sampai 5.' : ''),
    actions: [{ label: 'Kirim ke wali', tone: 'accent', bulk: true, when: (r) => r.status === 'Draf', body: 'Wali dan pemain bisa membaca hasil asesmen di aplikasi.', run: set({ status: 'Terkirim' }, 'dikirim asesmennya ke wali') }]
  },
  bookings: {
    title: 'Booking kelas', one: 'booking', icon: 'card', prefix: 'BK-', label: (r) => `${text(r.name)} (${r.id})`, intro: 'Pembayaran kelas, waitlist, refund dan pencocokan dana.',
    fields: [
      { key: 'name', label: 'Pemain', req: true }, { key: 'id', label: 'No. booking', ro: true }, { key: 'class', label: 'Kelas', ref: 'classes', req: true }, { key: 'date', label: 'Tanggal', type: 'date', req: true }, { key: 'amount', label: 'Nominal', type: 'money', req: true },
      { key: 'method', label: 'Metode', options: ['QRIS', 'Transfer bank', 'E-wallet'] }, STATUS(['Menunggu bayar', 'Refund diminta', 'Lunas', 'Waitlist', 'Direfund']), { key: 'recon', label: 'Pencocokan dana', options: ['Belum ada dana', 'Cocok', 'Selisih'], ro: true }, { key: 'note', label: 'Catatan', ro: true }
    ],
    columns: ['name', 'class', 'date', 'method', 'amount', 'recon', 'status'], filters: ['class', 'method', 'recon'], blank: { date: TODAY, status: 'Menunggu bayar', recon: 'Belum ada dana' },
    validate: (r, d) => { const c = find(d, 'classes', r.class); return c && !find(d, 'bookings', r.id) && seatsTaken(d, c.id) >= num(c.seats) ? `Kelas ${text(c.title)} penuh.` : ''; },
    actions: [
      { label: 'Catat pembayaran', tone: 'accent', when: (r) => r.status === 'Menunggu bayar', body: 'Booking menjadi Lunas dan kursi terkunci untuk pemain.', input: { label: 'No. referensi pembayaran', type: 'text', req: true }, run: (_, r, ref) => { Object.assign(r, { status: 'Lunas', recon: 'Cocok', method: r.method || 'Transfer bank', note: `Ref ${ref}` }); return `lunas, ref ${ref}`; } },
      { label: 'Beri kursi', tone: 'accent', when: (r) => r.status === 'Waitlist', body: 'Pemain keluar dari waitlist dan diminta membayar.', blocked: (r, d) => { const c = find(d, 'classes', r.class); return c && seatsTaken(d, c.id) >= num(c.seats) ? 'Kelas masih penuh.' : ''; }, run: set({ status: 'Menunggu bayar' }, 'mendapat kursi dari waitlist') },
      { label: 'Setujui refund', tone: 'accent', when: (r) => r.status === 'Refund diminta', body: 'Booking berstatus Direfund dan kursi dilepas. Transfer dana dilakukan di penyedia pembayaran.', run: set({ status: 'Direfund' }, 'direfund') },
      { label: 'Tolak refund', when: (r) => r.status === 'Refund diminta', body: 'Booking kembali berstatus Lunas.', input: { label: 'Alasan', type: 'text', req: true }, run: (_, r, note) => { Object.assign(r, { status: 'Lunas', note }); return `ditolak refundnya: ${note}`; } },
      { label: 'Cocokkan dana', when: (r) => r.recon === 'Selisih', body: 'Pakai setelah dana di rekening sama dengan nominal booking.', input: { label: 'Penjelasan selisih', type: 'text', req: true }, run: (_, r, note) => { Object.assign(r, { recon: 'Cocok', note }); return `dicocokkan dananya: ${note}`; } }
    ]
  },
  xp: {
    title: 'Riwayat XP', one: 'transaksi XP', icon: 'star', prefix: 'XP-', label: (r, d) => `${refName(d, 'players', r.player)}, ${fmt(num(r.amount))} XP`, intro: 'XP yang diterima pemain dari latihan, laga dan badge.',
    fields: [{ key: 'player', label: 'Pemain', ref: 'players', req: true }, { key: 'date', label: 'Tanggal', type: 'date', req: true }, { key: 'reason', label: 'Asal XP', options: ['Hadir latihan', 'Main laga resmi', 'Menang laga', 'Badge baru', 'Koreksi'], req: true }, { key: 'amount', label: 'Jumlah', type: 'xp', req: true }, STATUS(['Masuk', 'Dibatalkan']), { key: 'note', label: 'Catatan', ro: true }],
    columns: ['player', 'date', 'reason', 'amount', 'status'], filters: ['reason'], blank: { date: TODAY, status: 'Masuk' },
    actions: [{ label: 'Batalkan XP', when: (r) => r.status === 'Masuk', body: 'XP ditarik dari saldo pemain. Barisnya tetap tersimpan sebagai riwayat.', input: { label: 'Alasan', type: 'text', req: true }, run: (_, r, note) => { Object.assign(r, { status: 'Dibatalkan', note }); return `dibatalkan: ${note}`; } }]
  },
  products: {
    title: 'Produk & voucher', one: 'produk', icon: 'box', prefix: 'PR-', label: nameOf, intro: 'Barang dan voucher yang bisa ditukar dengan XP.',
    fields: [{ key: 'name', label: 'Nama', req: true }, { key: 'tenant', label: 'Tenant', options: [OWN_TENANT, 'OBL'], req: true }, { key: 'cost', label: 'Harga XP', type: 'xp', req: true }, { key: 'stock', label: 'Stok', type: 'number', req: true }, { key: 'target', label: 'Stok ideal', type: 'number' }, { key: 'sold', label: 'Ditukar', type: 'number', ro: true, calc: (r, d) => rowsOf(d, 'redemptions').filter((x) => x.product === r.id && x.status !== 'Dibatalkan').length }, STATUS(['Aktif', 'Nonaktif'])],
    columns: ['name', 'tenant', 'cost', 'stock', 'target', 'sold', 'status'], filters: ['tenant'], blank: { status: 'Nonaktif', tenant: OWN_TENANT },
    actions: [
      { label: 'Tambah stok', tone: 'accent', when: () => true, body: 'Jumlah ini ditambahkan ke stok sekarang.', input: { label: 'Jumlah masuk', type: 'number', req: true }, run: (_, r, n) => { r.stock = num(r.stock) + Number(n); return `ditambah stoknya ${n} menjadi ${r.stock}`; } },
      { label: 'Tampilkan', when: (r) => r.status === 'Nonaktif', body: 'Produk tampil di katalog penukaran.', blocked: (r) => (num(r.stock) ? '' : 'Stok masih 0. Tambah stok dulu.'), run: set({ status: 'Aktif' }, 'ditampilkan di katalog') },
      { label: 'Sembunyikan', when: (r) => r.status === 'Aktif', body: 'Produk hilang dari katalog. Kode yang sudah ditukar tetap berlaku.', run: set({ status: 'Nonaktif' }, 'disembunyikan dari katalog') }
    ]
  },
  redemptions: {
    title: 'Penukaran', one: 'penukaran', icon: 'qr', prefix: 'OG-', label: (r) => r.id, noCreate: true, intro: 'Kode dari aplikasi pemain yang ditukar di tenant.',
    fields: [{ key: 'id', label: 'Kode', ro: true }, { key: 'product', label: 'Produk', ref: 'products' }, { key: 'player', label: 'Pemain', ref: 'players' }, { key: 'tenant', label: 'Tenant' }, { key: 'date', label: 'Tanggal', type: 'date' }, { key: 'xp', label: 'XP', type: 'xp' }, STATUS(['Siap diambil', 'Diserahkan', 'Dibatalkan']), { key: 'note', label: 'Catatan' }],
    columns: ['id', 'product', 'player', 'date', 'xp', 'status'], filters: ['product', 'date'],
    actions: [
      { label: 'Serahkan', tone: 'accent', bulk: true, when: (r) => r.status === 'Siap diambil', body: 'Pakai setelah barang diterima pemain. Kode tidak bisa dipakai lagi.', run: set({ status: 'Diserahkan' }, 'diserahkan') },
      { label: 'Batalkan', when: (r) => r.status === 'Siap diambil', body: 'XP kembali ke pemain, stok bertambah 1 dan payout terjadwal berkurang.', input: { label: 'Alasan', type: 'text', req: true }, run: (d, r, note) => { const p = find(d, 'products', r.product); if (p) p.stock = num(p.stock) + 1; const due = d.payouts.find((x) => x.status === 'Dijadwalkan' && x.tenant === r.tenant && text(r.date).startsWith(text(x.period))); if (due) due.xp = num(due.xp) - num(r.xp); Object.assign(r, { status: 'Dibatalkan', note }); return `dibatalkan: ${note}`; } }
    ]
  },
  payouts: {
    title: 'Payout', one: 'payout', icon: 'wallet', prefix: 'PO-', label: (r) => r.id, noCreate: true, intro: 'Pembayaran ke tenant dari XP yang ditukar. 1 XP dibayar Rp1.',
    fields: [{ key: 'id', label: 'No. payout', ro: true }, { key: 'tenant', label: 'Tenant' }, { key: 'period', label: 'Periode', type: 'month' }, { key: 'xp', label: 'XP ditukar', type: 'xp' }, { key: 'total', label: 'Dibayar', type: 'money', calc: (r) => num(r.xp) }, { key: 'date', label: 'Tanggal bayar', type: 'date' }, STATUS(['Dijadwalkan', 'Ditransfer']), { key: 'note', label: 'Catatan' }],
    columns: ['id', 'tenant', 'period', 'xp', 'total', 'date', 'status'],
    actions: [{ label: 'Catat transfer', tone: 'accent', roles: ['admin', 'finance'], when: (r) => r.status === 'Dijadwalkan', body: 'Mencatat transfer yang sudah dilakukan di bank. Dashboard tidak mengirim uang.', input: { label: 'No. referensi bank', type: 'text', req: true }, blocked: (r, d) => { const n = rowsOf(d, 'redemptions').filter((x) => x.tenant === r.tenant && text(x.date).startsWith(text(r.period)) && x.status === 'Siap diambil').length; return n ? `${n} penukaran periode ini belum diserahkan.` : ''; }, run: (_, r, ref) => { Object.assign(r, { status: 'Ditransfer', date: TODAY, note: `Ref ${ref}` }); return `ditransfer, ref ${ref}`; } }]
  },
  dues: {
    title: 'Iuran klub', one: 'iuran', icon: 'wallet', prefix: 'IU-', label: nameOf, intro: 'Iuran bulanan anggota klub.',
    fields: [{ key: 'name', label: 'Anggota', req: true }, { key: 'club', label: 'Klub', ref: 'clubs', req: true }, { key: 'team', label: 'Tim', options: ['U12', 'U15', 'U16'] }, { key: 'period', label: 'Periode', type: 'month', req: true }, { key: 'amount', label: 'Nominal', type: 'money', req: true }, { key: 'due', label: 'Jatuh tempo', type: 'date', req: true }, { key: 'paid', label: 'Dibayar', type: 'date', ro: true }, { key: 'reminded', label: 'Diingatkan', type: 'date', ro: true }, STATUS(['Belum bayar', 'Lunas'])],
    columns: ['name', 'team', 'period', 'amount', 'due', 'paid', 'status'], filters: ['team', 'period'], blank: { club: OWN_CLUB, period: '2026-12', amount: 350_000, due: addDays(TODAY, 7), status: 'Belum bayar', team: 'U15' },
    actions: [
      { label: 'Catat lunas', tone: 'accent', bulk: true, when: (r) => r.status === 'Belum bayar', body: 'Pakai setelah uang diterima klub.', run: set({ status: 'Lunas', paid: TODAY }, 'lunas iurannya') },
      { label: 'Ingatkan', bulk: true, when: (r) => r.status === 'Belum bayar', blocked: (r) => (r.reminded === TODAY ? 'Sudah diingatkan hari ini.' : ''), body: 'Wali menerima pengingat iuran di aplikasi.', run: set({ reminded: TODAY }, 'diingatkan iurannya') }
    ]
  },
  campaigns: {
    title: 'Kampanye', one: 'kampanye', icon: 'megaphone', prefix: 'KP-', label: nameOf, intro: 'Tautan kampanye dan jumlah pendaftar yang datang darinya.',
    fields: [
      { key: 'name', label: 'Nama', req: true }, { key: 'channel', label: 'Kanal', options: ['Media sosial', 'Kunjungan', 'Rujukan', 'Iklan'] }, { key: 'link', label: 'Tautan', req: true }, { key: 'start', label: 'Mulai', type: 'date', req: true }, { key: 'end', label: 'Selesai', type: 'date', req: true }, { key: 'clicks', label: 'Klik', type: 'number' },
      { key: 'signups', label: 'Pendaftar', type: 'number', ro: true, calc: (r, d) => rowsOf(d, 'registrations').filter((x) => x.source === r.id).length }, { key: 'accepted', label: 'Diterima', type: 'number', ro: true, calc: (r, d) => rowsOf(d, 'registrations').filter((x) => x.source === r.id && x.status === 'Diterima').length }, STATUS(['Aktif', 'Dijeda'])
    ],
    columns: ['name', 'channel', 'clicks', 'signups', 'accepted', 'end', 'status'], filters: ['channel'], blank: { status: 'Aktif', start: TODAY, clicks: 0 }, validate: endAfterStart,
    actions: [{ label: 'Jeda', when: (r) => r.status === 'Aktif', body: 'Pendaftar baru dari tautan ini tidak dihitung ke kampanye.', run: set({ status: 'Dijeda' }, 'dijeda') }, { label: 'Aktifkan', tone: 'accent', when: (r) => r.status === 'Dijeda', body: 'Tautan menghitung pendaftar lagi.', run: set({ status: 'Aktif' }, 'diaktifkan') }]
  },
  contents: {
    title: 'Konten', one: 'konten', icon: 'megaphone', prefix: 'KT-', label: nameOf, intro: 'Pengumuman, berita dan aturan yang tampil di halaman OBL.',
    fields: [{ key: 'title', label: 'Judul', req: true }, { key: 'kind', label: 'Jenis', options: ['Berita', 'Pengumuman', 'Aturan'], req: true }, { key: 'date', label: 'Tanggal', type: 'date', req: true }, STATUS(['Draf', 'Tayang']), { key: 'body', label: 'Isi', type: 'area', req: true }],
    columns: ['title', 'kind', 'date', 'status'], filters: ['kind'], blank: { status: 'Draf', date: TODAY, kind: 'Berita' },
    actions: [{ label: 'Tayangkan', tone: 'accent', bulk: true, when: (r) => r.status === 'Draf', body: 'Konten tampil di halaman OBL untuk semua pengunjung.', run: set({ status: 'Tayang' }, 'ditayangkan') }, { label: 'Jadikan draf', when: (r) => r.status === 'Tayang', body: 'Konten hilang dari halaman OBL.', run: set({ status: 'Draf' }, 'dijadikan draf') }]
  },
  users: {
    title: 'Pengguna & akses', one: 'pengguna', icon: 'lock', prefix: 'U-', label: nameOf, intro: 'Siapa yang boleh masuk ke dashboard dan data apa yang bisa dibuka.',
    fields: [{ key: 'name', label: 'Nama', req: true }, { key: 'access', label: 'Peran', options: ['Admin OBL', 'Finance', 'Scorer', 'Owner klub', 'Coach', 'Tenant'], req: true }, { key: 'scope', label: 'Cakupan data', req: true }, { key: 'mfa', label: 'Verifikasi dua langkah', type: 'bool' }, { key: 'last', label: 'Terakhir masuk', type: 'date', ro: true }, STATUS(['Aktif', 'Nonaktif'])],
    columns: ['name', 'access', 'scope', 'mfa', 'last', 'status'], filters: ['access'], blank: { status: 'Aktif', mfa: false },
    actions: [{ label: 'Nonaktifkan', when: (r) => r.status === 'Aktif', blocked: (r) => (r.id === 'rizky' ? 'Ini akun yang sedang dipakai.' : ''), body: 'Pengguna tidak bisa masuk. Datanya tetap tersimpan.', run: set({ status: 'Nonaktif' }, 'dinonaktifkan') }, { label: 'Aktifkan', tone: 'accent', when: (r) => r.status === 'Nonaktif', body: 'Pengguna bisa masuk lagi.', run: set({ status: 'Aktif' }, 'diaktifkan') }]
  }
};

export const fieldOf = (coll: string, key: string) => COLLS[coll].fields.find((f) => f.key === key);
export const rawOf = (f: Field, r: Row, d: Data): Value | undefined => (f.calc ? f.calc(r, d) : r[f.key]);

/** Teks yang tampil untuk satu nilai. `all` data penuh, supaya nama rujukan terbaca walau barisnya di luar akses. */
export function show(f: Field, r: Row, all: Data): string {
  const v = rawOf(f, r, all);
  if (f.type === 'bool') return v ? 'Ya' : 'Tidak';
  if (v === undefined || v === '') return '–';
  if (f.ref) return refName(all, f.ref, v);
  if (f.type === 'money') return rp(num(v));
  if (f.type === 'xp') return `${fmt(num(v))} XP`;
  if (f.type === 'number') return fmt(num(v));
  if (f.type === 'date') return tgl(v);
  if (f.type === 'month') return tgl(`${v}-01`).slice(3);
  return String(v);
}

interface Related { coll: string; key: string; title: string; rows: Row[] }
/** Daftar di koleksi lain yang menunjuk ke baris ini. */
export function relatedTo(coll: string, id: string, d: Data): Related[] {
  return Object.entries(COLLS).flatMap(([c, def]) =>
    def.fields.filter((f) => f.ref === coll && d[c]).map((f) => ({ coll: c, key: f.key, title: f.rel ?? def.title, rows: rowsOf(d, c).filter((r) => r[f.key] === id) })));
}

/** Pekerjaan yang menunggu keputusan, dihitung dari data yang boleh dilihat peran ini. */
const TODO: [coll: string, key: string, value: string, title: string, roles: Role[]][] = [
  ['registrations', 'status', 'Ditinjau OBL', 'Pendaftaran menunggu review', ['admin']],
  ['games', 'status', 'Menunggu verifikasi', 'Skor laga belum diverifikasi', ['admin']],
  ['transfers', 'status', 'Menunggu review', 'Transfer menunggu keputusan OBL', ['admin', 'klub']],
  ['coaches', 'status', 'Menunggu verifikasi', 'Coach menunggu verifikasi OBL', ['admin', 'klub']],
  ['players', 'skill', 'Cek ulang', 'Pemain perlu cek skill ulang', ['klub']],
  ['dues', 'status', 'Belum bayar', 'Iuran Desember belum dibayar', ['klub']],
  ['contracts', 'status', 'Segera berakhir', 'Kontrak coach segera berakhir', ['klub', 'admin']],
  ['contracts', 'status', 'Menunggu tanda tangan', 'Kontrak menunggu tanda tangan', ['klub']],
  ['assessments', 'status', 'Draf', 'Asesmen masih draf', ['klub']],
  ['bookings', 'status', 'Refund diminta', 'Refund menunggu keputusan', ['finance', 'admin']],
  ['bookings', 'recon', 'Selisih', 'Dana booking belum cocok', ['finance']],
  ['bookings', 'status', 'Menunggu bayar', 'Booking belum dibayar', ['finance']],
  ['redemptions', 'status', 'Siap diambil', 'Penukaran siap diserahkan', ['tenant', 'finance']],
  ['payouts', 'status', 'Dijadwalkan', 'Payout terjadwal', ['finance', 'tenant']],
  ['products', 'stock', '0', 'Produk kehabisan stok', ['tenant']],
  ['contents', 'status', 'Draf', 'Konten belum tayang', ['admin']]
];
export const todos = (d: Data, role: Role) =>
  TODO.filter(([c, , , , roles]) => roles.includes(role) && d[c])
    .map(([coll, key, value, title]) => ({ coll, key, value, title, n: d[coll].filter((r) => text(r[key]) === value).length }))
    .filter((t) => t.n > 0);
