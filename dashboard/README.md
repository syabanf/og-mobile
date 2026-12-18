# OurGames Dashboard

Dashboard operasional Our Basketball League (OBL) untuk Admin OBL, Finance, Owner klub dan Tenant. Isinya mengikuti PRD Our Games R2, gayanya mengikuti aplikasi mobile di `../web`.

## Menjalankan

```bash
npm install
npm run build
npm start
```

Buka http://localhost:3124/dashboard. Untuk pengembangan pakai `npm run dev`.

Di domain bersama, aplikasi mobile (`../web`) memegang `/` dan meneruskan `/dashboard` ke aplikasi ini. Isi `DASHBOARD_URL` saat build `web` dengan alamat asal dashboard, tanpa `/dashboard`. Nilai bawaannya `http://localhost:3124`.

## Isi

| Bagian | Modul |
| --- | --- |
| Kompetisi | Pendaftaran, event, musim, laga dan box score, pemain, klub, transfer |
| Pembinaan | Kelas, coach, kontrak, asesmen |
| Keuangan | Booking, iuran, XP, produk, penukaran, payout |
| Platform | Kampanye, konten, pengguna, rilis dan gate, log, sistem |

Angka, batang grafik dan nama membuka data di baliknya. Filter tersimpan di alamat halaman, jadi bisa dibagikan dan tombol kembali memulihkannya.

## Struktur

- `src/lib/collections.ts`: definisi tiap modul (kolom, formulir, tindakan, syarat). Halaman daftar dan detail dibuat dari sini.
- `src/lib/access.ts`: modul dan baris yang boleh dilihat tiap peran.
- `src/lib/gates.ts`: syarat G0 sampai G3 dan fitur berbayar.
- `src/lib/seed.ts`: data demo. Nama dan total sama dengan aplikasi mobile; baris pendukungnya buatan.
- `src/lib/store.ts`: state di `localStorage`. Setiap perubahan menulis satu baris log.

## Batasan demo

- Belum ada server. Login hanya memilih peran, dan pembatasan akses berjalan di browser, jadi belum bisa dipakai sebagai pengaman data asli.
- Data tidak tersambung ke aplikasi mobile.
- "Hari ini" dikunci di 13 Desember 2026.
