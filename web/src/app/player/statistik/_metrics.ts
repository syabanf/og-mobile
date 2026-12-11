/* Per-metric detail for Statistik. Series follow league games g1..g4 (GAMES), oldest first. */

import { GAMES } from '@/lib/data';

export interface Metric {
  id: string;
  label: string;
  short: string;
  unit: string;
  /** Season average (or current rating) and last month's value. */
  value: number;
  last: number;
  series: [number, number, number, number];
  seriesLabel: string;
  league: number;
  top: { name: string; v: number };
  teamRank: [number, number];
  leagueRank: [number, number];
  how: string;
  coach: string;
  badges: string[];
}

export const METRICS: Metric[] = [
  { id: 'poin', label: 'Poin per laga', short: 'PTS', unit: '', value: 12.4, last: 10.3, series: [10, 14, 9, 16], seriesLabel: 'Poin', league: 8.7, top: { name: 'Bima Santoso', v: 15.1 }, teamRank: [2, 14], leagueRank: [6, 84],
    how: 'Total poin dari box score scorer resmi OBL dibagi jumlah laga yang dimainkan. Free throw 1 poin, tembakan di dalam garis 2 poin, di luar garis 3 poin.',
    coach: 'Target 14 poin per laga di Januari. Kurangi tembakan terburu-buru di kuarter 2, cari kaki yang siap dulu.', badges: ['paint', 'corner', 'dingin'] },
  { id: 'assist', label: 'Assist per laga', short: 'AST', unit: '', value: 5.3, last: 4.5, series: [4, 6, 5, 7], seriesLabel: 'Assist', league: 2.9, top: { name: 'Dio Saputra · Satria Selatan', v: 6.1 }, teamRank: [1, 14], leagueRank: [3, 84],
    how: 'Umpan yang langsung berbuah poin, dicatat scorer resmi OBL. Dihitung per laga lalu dirata-rata semusim.',
    coach: 'Pertahankan. Latih umpan pantul ke pemain yang cut dari sisi lemah.', badges: ['me', 'pm', 'pass'] },
  { id: 'rebound', label: 'Rebound per laga', short: 'REB', unit: '', value: 4.1, last: 4.5, series: [5, 3, 4, 4], seriesLabel: 'Rebound', league: 4.8, top: { name: 'Kevin Halim', v: 8.2 }, teamRank: [5, 14], leagueRank: [41, 84],
    how: 'Rebound ofensif ditambah defensif dari box score scorer resmi OBL, dirata-rata per laga.',
    coach: 'Masih di bawah rata-rata. Drill box out tiap Rabu, target 5 rebound per laga.', badges: ['hunter', 'boxout', 'putback'] },
  { id: 'fg', label: 'Akurasi tembakan (FG)', short: 'FG', unit: '%', value: 38, last: 35, series: [30, 52, 26, 50], seriesLabel: 'FG%', league: 35, top: { name: 'Bima Santoso', v: 49 }, teamRank: [4, 14], leagueRank: [22, 84],
    how: 'Tembakan masuk dibagi tembakan dicoba (tanpa free throw), dari catatan scorer resmi OBL.',
    coach: 'Paint sudah bagus. Tembakan 3 poin sudut perlu 50 repetisi tambahan di rumah tiap hari.', badges: ['corner', 'ft', 'paint'] },
  { id: 'skor', label: 'Skor OBL', short: 'OVR', unit: '', value: 74, last: 68, series: [68, 71, 70, 74], seriesLabel: 'Skor', league: 61, top: { name: 'Bima Santoso', v: 79 }, teamRank: [3, 14], leagueRank: [9, 84],
    how: 'Gabungan statistik laga (50%), asesmen coach (30%) dan kehadiran latihan (20%). Dihitung ulang setelah tiap laga.',
    coach: 'Skor 80 membuka kelas Advanced. Kuncinya rebound dan tembakan 3 poin.', badges: ['rl', 'vision', 'pm'] },
  { id: 'atletik', label: 'Atletik', short: 'ATL', unit: '', value: 72, last: 70, series: [69, 70, 71, 72], seriesLabel: 'Nilai', league: 66, top: { name: 'Kevin Halim', v: 84 }, teamRank: [6, 14], leagueRank: [30, 84],
    how: 'Nilai coach per laga untuk kecepatan, lompatan dan daya tahan, ditambah tes fisik bulanan.',
    coach: 'Tambah latihan lompat tali 3 x 5 menit sebelum sesi.', badges: ['hunter', 'block'] },
  { id: 'karakter', label: 'Karakter', short: 'KAR', unit: '', value: 88, last: 85, series: [85, 86, 87, 88], seriesLabel: 'Nilai', league: 70, top: { name: 'Raka Pratama', v: 88 }, teamRank: [1, 14], leagueRank: [2, 84],
    how: 'Nilai coach per laga untuk sikap, kepemimpinan dan fair play, ditambah kehadiran latihan.',
    coach: 'Contoh baik untuk tim. Mulai pimpin pemanasan di sesi Sabtu.', badges: ['fair', 'rl'] },
  { id: 'iq', label: 'IQ basket', short: 'IQ', unit: '', value: 81, last: 78, series: [77, 79, 80, 81], seriesLabel: 'Nilai', league: 68, top: { name: 'Dio Saputra · Satria Selatan', v: 84 }, teamRank: [1, 14], leagueRank: [4, 84],
    how: 'Nilai coach per laga untuk keputusan, membaca pertahanan lawan dan posisi tanpa bola.',
    coach: 'Baca permainan sudah matang. Lanjut belajar memanggil set play dari lapangan.', badges: ['vision', 'me'] },
  { id: 'skill', label: 'Skill', short: 'SKL', unit: '', value: 76, last: 73, series: [72, 74, 75, 76], seriesLabel: 'Nilai', league: 67, top: { name: 'Bima Santoso', v: 80 }, teamRank: [3, 14], leagueRank: [15, 84],
    how: 'Nilai coach per laga untuk dribel, layup dua tangan dan teknik tembakan.',
    coach: 'Layup tangan kiri masih ragu. Ulang 20 kali tiap akhir sesi.', badges: ['layup', 'pass'] }
];

export const metric = (id: string) => METRICS.find((m) => m.id === id);

/** Map an attribute key from RAKA.attrs (ATLETIK, KARAKTER, IQ, SKILL) to its metric id. */
export const attrId = (k: string) => k.toLowerCase();

/** Games g1..g4 oldest first, aligned with Metric.series. */
export const SERIES_GAMES = [...GAMES].reverse();

export const num = (v: number, unit = '') => v.toLocaleString('id-ID') + unit;
