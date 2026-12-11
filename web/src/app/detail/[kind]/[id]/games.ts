/* Box scores for the four Musim Perdana U15 games. Team totals add up to the final scores in lib/data GAMES. */

/** [player id, full name, number, minutes, PTS, AST, REB, FGM, FGA] */
export type Line = [string, string, number, number, number, number, number, number, number];

export interface Box {
  opp: string;
  date: string;
  quarters: [number[], number[]];
  three: [string, string];
  turnovers: [number, number];
  home: Line[];
  away: Line[];
  log: string[][];
  highlights: [string, string, string][]; // [time, player id, text]
  mvp: [string, string, number][]; // [player id, name, vote %]
  shots: [number, number, boolean][]; // Raka: x 0..100, y 0..94 distance from the baseline, made
}

export const BOX: Record<string, Box> = {
  g4: {
    opp: 'Rajawali Utara', date: 'Sab 12 Des 2026',
    quarters: [[16, 18, 15, 19], [14, 17, 16, 14]], three: ['7/21', '5/19'], turnovers: [12, 15],
    home: [
      ['raka', 'Raka Pratama', 7, 28, 16, 7, 4, 6, 13], ['bima', 'Bima Santoso', 9, 26, 14, 2, 10, 6, 12], ['kevin', 'Kevin Halim', 11, 22, 10, 1, 9, 4, 8],
      ['fajar', 'Fajar Nugroho', 4, 24, 11, 4, 3, 4, 10], ['gilang', 'Gilang Ramadhan', 3, 16, 7, 2, 2, 3, 8], ['yoga', 'Yoga Saputra', 23, 14, 6, 1, 4, 2, 6], ['rafi', 'Rafi Akbar', 21, 10, 4, 0, 4, 2, 5]
    ],
    away: [
      ['satya', 'Satya Mahendra', 14, 30, 15, 4, 4, 6, 15], ['reza', 'Reza Pratama', 5, 27, 12, 3, 6, 5, 13], ['andra', 'Andra Wijaya', 10, 25, 10, 1, 8, 4, 9],
      ['bayu', 'Bayu Santika', 8, 22, 9, 2, 5, 4, 11], ['rio', 'Rio Firmansyah', 12, 20, 8, 1, 7, 3, 8], ['galih', 'Galih Putra', 3, 16, 7, 0, 3, 3, 7]
    ],
    log: [
      ['01:12 Raka buka laga dengan tripoin dari sayap kiri.', '04:30 Satya balas 2 tripoin beruntun, Rajawali unggul 9–7.', '08:45 Bima putback, Garuda pimpin 16–14.'],
      ['03:05 Fajar steal dan layup, 22–17.', '06:20 Timeout Rajawali setelah run 8–0 Garuda.', '09:58 Raka assist ke Kevin di buzzer, 34–31.'],
      ['02:40 Rajawali menyamakan 38–38 lewat Reza.', '07:10 Gilang tripoin pojok, 45–41.', '09:30 Andra and-one, 49–47.'],
      ['03:15 Raka steal dan fast break, 56–51.', '07:48 Raka tripoin step-back, 63–57.', '09:20 Bima rebound defensif terakhir, laga selesai 68–61.']
    ],
    highlights: [['K1 01:12', 'raka', 'Tripoin pembuka dari sayap kiri'], ['K1 04:30', 'satya', 'Dua tripoin beruntun untuk Rajawali'], ['K2 09:58', 'raka', 'Assist buzzer ke Kevin'], ['K4 03:15', 'raka', 'Steal lalu fast break, Garuda unggul 5'], ['K4 07:48', 'raka', 'Tripoin step-back penentu']],
    mvp: [['raka', 'Raka Pratama', 61], ['bima', 'Bima Santoso', 24], ['satya', 'Satya Mahendra', 15]],
    shots: [[18, 22, true], [82, 20, false], [50, 12, true], [30, 40, true], [70, 44, false], [50, 6, true], [12, 8, false], [88, 8, true], [44, 30, false], [60, 26, true], [24, 60, false], [76, 58, false], [50, 66, false]]
  },
  g3: {
    opp: 'Satria Selatan', date: 'Min 06 Des 2026',
    quarters: [[12, 15, 14, 14], [17, 16, 15, 15]], three: ['4/18', '8/20'], turnovers: [17, 11],
    home: [
      ['raka', 'Raka Pratama', 7, 26, 9, 5, 3, 3, 12], ['bima', 'Bima Santoso', 9, 27, 12, 1, 9, 5, 13], ['kevin', 'Kevin Halim', 11, 24, 11, 1, 8, 5, 9],
      ['fajar', 'Fajar Nugroho', 4, 22, 8, 2, 3, 3, 9], ['gilang', 'Gilang Ramadhan', 3, 18, 6, 1, 2, 2, 8], ['yoga', 'Yoga Saputra', 23, 14, 5, 0, 4, 2, 6], ['rafi', 'Rafi Akbar', 21, 9, 4, 0, 2, 2, 5]
    ],
    away: [
      ['rizal', 'Rizal Hakim', 6, 31, 21, 3, 6, 8, 16], ['teguh', 'Teguh Wirawan', 12, 27, 12, 4, 7, 5, 11], ['ilham', 'Ilham Saputra', 4, 25, 10, 2, 9, 4, 9],
      ['farel', 'Farel Gunawan', 9, 22, 9, 2, 6, 3, 8], ['aldi', 'Aldi Nugraha', 15, 18, 6, 2, 5, 2, 5], ['bagas', 'Bagas Pranata', 2, 14, 5, 1, 5, 2, 5]
    ],
    log: [
      ['02:10 Rizal tripoin pertama Satria.', '05:44 Bima layup, 6–8.', '09:30 Satria run 6–0, 12–17.'],
      ['01:50 Raka tembakan terburu-buru, gagal 3 kali beruntun.', '05:15 Kevin hook shot, 20–25.', '09:40 Rizal tripoin, 27–33.'],
      ['03:20 Fajar steal, 31–35.', '06:45 Turnover Garuda ke-12.', '09:10 Teguh layup, 41–48.'],
      ['02:30 Bima and-one, 46–51.', '06:00 Rizal 21 poin, Satria menjauh 50–58.', '09:45 Laga selesai 55–63.']
    ],
    highlights: [['K1 02:10', 'rizal', 'Rizal buka dengan tripoin'], ['K2 05:15', 'kevin', 'Hook shot Kevin memangkas jarak'], ['K3 03:20', 'fajar', 'Steal Fajar di tengah lapangan'], ['K4 02:30', 'bima', 'And-one Bima, selisih tinggal 5']],
    mvp: [['rizal', 'Rizal Hakim', 72], ['bima', 'Bima Santoso', 19], ['raka', 'Raka Pratama', 9]],
    shots: [[20, 24, false], [80, 22, true], [50, 8, true], [34, 44, false], [66, 46, false], [14, 10, false], [86, 10, true], [50, 30, false], [40, 62, false], [60, 60, false], [28, 18, false], [72, 16, false]]
  },
  g2: {
    opp: 'Banteng Barat', date: 'Min 29 Nov 2026',
    quarters: [[20, 17, 18, 17], [13, 15, 16, 14]], three: ['8/19', '4/17'], turnovers: [10, 16],
    home: [
      ['raka', 'Raka Pratama', 7, 27, 14, 6, 5, 5, 10], ['bima', 'Bima Santoso', 9, 28, 18, 2, 11, 7, 13], ['kevin', 'Kevin Halim', 11, 23, 12, 2, 9, 5, 9],
      ['fajar', 'Fajar Nugroho', 4, 22, 10, 5, 4, 4, 9], ['gilang', 'Gilang Ramadhan', 3, 16, 8, 2, 3, 3, 7], ['yoga', 'Yoga Saputra', 23, 14, 6, 1, 5, 2, 5], ['rafi', 'Rafi Akbar', 21, 10, 4, 1, 3, 2, 4]
    ],
    away: [
      ['yosua', 'Yosua Siregar', 7, 30, 16, 2, 5, 6, 15], ['kemal', 'Kemal Arif', 11, 26, 12, 2, 6, 5, 14], ['raihan', 'Raihan Akbar', 9, 24, 11, 1, 7, 4, 11],
      ['fikri', 'Fikri Hasan', 5, 22, 9, 2, 5, 3, 10], ['joko', 'Joko Susilo', 13, 18, 6, 1, 4, 2, 7], ['lutfi', 'Lutfi Ramadan', 3, 14, 4, 1, 3, 2, 6]
    ],
    log: [
      ['01:30 Bima dunk pertama musim ini.', '05:00 Raka 2 assist beruntun, 12–6.', '09:20 Garuda pimpin 20–13.'],
      ['03:10 Yosua tripoin, 25–19.', '07:40 Raka tripoin sudut, 32–24.', '09:55 Turun minum 37–28.'],
      ['02:20 Kevin block dan fast break, 42–31.', '06:30 Fajar tripoin, 49–37.', '09:40 55–44.'],
      ['04:00 Bima double-double terkunci, 64–50.', '07:15 Pemain cadangan masuk.', '09:50 Laga selesai 72–58.']
    ],
    highlights: [['K1 01:30', 'bima', 'Dunk pertama Garuda musim ini'], ['K2 07:40', 'raka', 'Tripoin sudut, unggul 8'], ['K3 02:20', 'kevin', 'Block Kevin berbuah fast break'], ['K4 04:00', 'bima', 'Double-double 18 poin 11 rebound']],
    mvp: [['bima', 'Bima Santoso', 54], ['raka', 'Raka Pratama', 31], ['kevin', 'Kevin Halim', 15]],
    shots: [[16, 20, true], [84, 22, true], [50, 10, true], [36, 42, false], [64, 40, true], [50, 4, true], [12, 10, false], [88, 12, false], [50, 62, false], [26, 58, false]]
  },
  g1: {
    opp: 'Merpati Pusat', date: 'Min 22 Nov 2026',
    quarters: [[15, 16, 17, 16], [12, 13, 12, 13]], three: ['6/20', '3/16'], turnovers: [13, 18],
    home: [
      ['raka', 'Raka Pratama', 7, 22, 10, 4, 4, 4, 11], ['bima', 'Bima Santoso', 9, 25, 13, 2, 8, 5, 11], ['kevin', 'Kevin Halim', 11, 24, 14, 1, 9, 6, 10],
      ['fajar', 'Fajar Nugroho', 4, 22, 9, 3, 5, 3, 9], ['gilang', 'Gilang Ramadhan', 3, 18, 8, 2, 3, 3, 8], ['yoga', 'Yoga Saputra', 23, 15, 6, 1, 5, 2, 6], ['rafi', 'Rafi Akbar', 21, 12, 4, 1, 3, 2, 5]
    ],
    away: [
      ['arkan', 'Arkan Maulana', 10, 29, 13, 2, 5, 5, 13], ['nico', 'Nico Hartanto', 4, 27, 11, 2, 6, 4, 12], ['evan', 'Evan Sitompul', 15, 25, 9, 1, 6, 4, 10],
      ['rendi', 'Rendi Kusuma', 8, 22, 8, 1, 5, 3, 9], ['wahyu', 'Wahyu Pratama', 6, 17, 5, 1, 4, 2, 6], ['zaki', 'Zaki Rahman', 12, 14, 4, 1, 3, 2, 5]
    ],
    log: [
      ['02:00 Laga perdana OBL U15 dimulai.', '05:30 Kevin 3 rebound ofensif beruntun.', '09:40 15–12.'],
      ['03:00 Raka tripoin gagal 3 kali.', '06:15 Gilang steal, 24–18.', '09:50 31–25.'],
      ['02:45 Kevin and-one, 37–28.', '06:20 Fajar assist ke Bima, 42–31.', '09:30 48–37.'],
      ['03:40 Kevin 14 poin, 55–42.', '07:00 Rafi debut di OBL.', '09:55 Laga selesai 64–50.']
    ],
    highlights: [['K1 05:30', 'kevin', 'Tiga rebound ofensif beruntun'], ['K2 06:15', 'gilang', 'Steal Gilang, unggul 6'], ['K3 02:45', 'kevin', 'And-one Kevin'], ['K4 07:00', 'rafi', 'Debut Rafi di OBL']],
    mvp: [['kevin', 'Kevin Halim', 58], ['bima', 'Bima Santoso', 27], ['raka', 'Raka Pratama', 15]],
    shots: [[20, 22, true], [80, 24, false], [50, 8, true], [32, 46, false], [68, 44, false], [50, 4, true], [14, 10, false], [86, 8, true], [44, 64, false], [56, 62, false], [30, 30, false]]
  }
};

export const GAME_ORDER = ['g1', 'g2', 'g3', 'g4'];

/** Season lines of one player across the box scores (home or away side). */
export function seasonLines(id: string) {
  return GAME_ORDER.flatMap((g) => {
    const row = [...BOX[g].home, ...BOX[g].away].find((l) => l[0] === id);
    return row ? [{ game: g, row }] : [];
  });
}

/** Opponent player profile basics, for player ids that only appear in an opponent box score. */
export function opponentOf(id: string) {
  for (const g of GAME_ORDER) {
    const row = BOX[g].away.find((l) => l[0] === id);
    if (row) return { team: BOX[g].opp, row };
  }
  return null;
}
