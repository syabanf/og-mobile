/* Garis statistik U15 dari box score aplikasi mobile: [id, nama, nomor, menit, PTS, AST, REB, FGM, FGA]. */
export type Line = [string, string, number, number, number, number, number, number, number];

export const BOX: Record<string, { opp: string; home: Line[]; away: Line[] }> = {
  g1: {
    opp: 'Merpati Pusat',
    home: [
      ['raka', 'Raka Pratama', 7, 22, 10, 4, 4, 4, 11],
      ['bima', 'Bima Santoso', 9, 25, 13, 2, 8, 5, 11],
      ['kevin', 'Kevin Halim', 11, 24, 14, 1, 9, 6, 10],
      ['fajar', 'Fajar Nugroho', 4, 22, 9, 3, 5, 3, 9],
      ['gilang', 'Gilang Ramadhan', 3, 18, 8, 2, 3, 3, 8],
      ['yoga', 'Yoga Saputra', 23, 15, 6, 1, 5, 2, 6],
      ['rafi', 'Rafi Akbar', 21, 12, 4, 1, 3, 2, 5]
    ],
    away: [
      ['arkan', 'Arkan Maulana', 10, 29, 13, 2, 5, 5, 13],
      ['nico', 'Nico Hartanto', 4, 27, 11, 2, 6, 4, 12],
      ['evan', 'Evan Sitompul', 15, 25, 9, 1, 6, 4, 10],
      ['rendi', 'Rendi Kusuma', 8, 22, 8, 1, 5, 3, 9],
      ['wahyu', 'Wahyu Pratama', 6, 17, 5, 1, 4, 2, 6],
      ['zaki', 'Zaki Rahman', 12, 14, 4, 1, 3, 2, 5]
    ]
  },
  g2: {
    opp: 'Banteng Barat',
    home: [
      ['raka', 'Raka Pratama', 7, 27, 14, 6, 5, 5, 10],
      ['bima', 'Bima Santoso', 9, 28, 18, 2, 11, 7, 13],
      ['kevin', 'Kevin Halim', 11, 23, 12, 2, 9, 5, 9],
      ['fajar', 'Fajar Nugroho', 4, 22, 10, 5, 4, 4, 9],
      ['gilang', 'Gilang Ramadhan', 3, 16, 8, 2, 3, 3, 7],
      ['yoga', 'Yoga Saputra', 23, 14, 6, 1, 5, 2, 5],
      ['rafi', 'Rafi Akbar', 21, 10, 4, 1, 3, 2, 4]
    ],
    away: [
      ['yosua', 'Yosua Siregar', 7, 30, 16, 2, 5, 6, 15],
      ['kemal', 'Kemal Arif', 11, 26, 12, 2, 6, 5, 14],
      ['raihan', 'Raihan Akbar', 9, 24, 11, 1, 7, 4, 11],
      ['fikri', 'Fikri Hasan', 5, 22, 9, 2, 5, 3, 10],
      ['joko', 'Joko Susilo', 13, 18, 6, 1, 4, 2, 7],
      ['lutfi', 'Lutfi Ramadan', 3, 14, 4, 1, 3, 2, 6]
    ]
  },
  g3: {
    opp: 'Satria Selatan',
    home: [
      ['raka', 'Raka Pratama', 7, 26, 9, 5, 3, 3, 12],
      ['bima', 'Bima Santoso', 9, 27, 12, 1, 9, 5, 13],
      ['kevin', 'Kevin Halim', 11, 24, 11, 1, 8, 5, 9],
      ['fajar', 'Fajar Nugroho', 4, 22, 8, 2, 3, 3, 9],
      ['gilang', 'Gilang Ramadhan', 3, 18, 6, 1, 2, 2, 8],
      ['yoga', 'Yoga Saputra', 23, 14, 5, 0, 4, 2, 6],
      ['rafi', 'Rafi Akbar', 21, 9, 4, 0, 2, 2, 5]
    ],
    away: [
      ['rizal', 'Rizal Hakim', 6, 31, 21, 3, 6, 8, 16],
      ['teguh', 'Teguh Wirawan', 12, 27, 12, 4, 7, 5, 11],
      ['ilham', 'Ilham Saputra', 4, 25, 10, 2, 9, 4, 9],
      ['farel', 'Farel Gunawan', 9, 22, 9, 2, 6, 3, 8],
      ['aldi', 'Aldi Nugraha', 15, 18, 6, 2, 5, 2, 5],
      ['bagas', 'Bagas Pranata', 2, 14, 5, 1, 5, 2, 5]
    ]
  },
  g4: {
    opp: 'Rajawali Utara',
    home: [
      ['raka', 'Raka Pratama', 7, 28, 16, 7, 4, 6, 13],
      ['bima', 'Bima Santoso', 9, 26, 14, 2, 10, 6, 12],
      ['kevin', 'Kevin Halim', 11, 22, 10, 1, 9, 4, 8],
      ['fajar', 'Fajar Nugroho', 4, 24, 11, 4, 3, 4, 10],
      ['gilang', 'Gilang Ramadhan', 3, 16, 7, 2, 2, 3, 8],
      ['yoga', 'Yoga Saputra', 23, 14, 6, 1, 4, 2, 6],
      ['rafi', 'Rafi Akbar', 21, 10, 4, 0, 4, 2, 5]
    ],
    away: [
      ['satya', 'Satya Mahendra', 14, 30, 15, 4, 4, 6, 15],
      ['reza', 'Reza Pratama', 5, 27, 12, 3, 6, 5, 13],
      ['andra', 'Andra Wijaya', 10, 25, 10, 1, 8, 4, 9],
      ['bayu', 'Bayu Santika', 8, 22, 9, 2, 5, 4, 11],
      ['rio', 'Rio Firmansyah', 12, 20, 8, 1, 7, 3, 8],
      ['galih', 'Galih Putra', 3, 16, 7, 0, 3, 3, 7]
    ]
  }
};
