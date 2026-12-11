# OurGames PWA (frontend demo)

Next.js 16 app that turns the OBL canvas mockups (`../project/*.dc.html`) into an installable mobile web app for five roles: Player, Wali, Coach, Club Owner and Tenant. There is no backend. All demo data sits in `localStorage` (`obl-demo-v1`), so an action in one role shows up in the others.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. The service worker registers only in a production build:

```bash
npm run build && npm start
```

## Structure

- `src/lib/store.tsx`: demo state, seed data and the cross-role actions (`register`, `decide`, `offerClinic`, `saveRoll`, `sendFeedback`, `sendAssessment`, `payClass`, `redeem`, `handOver`).
- `src/lib/data.ts`: fixed data (Raka's stats, badges, catalog, photos).
- `src/components/ui.tsx`: phone shell, tab bar, icons and small shared parts.
- `src/app/<role>/`: one folder per role. `/onboarding`, `/` (pick a role) and `/akun` (switch role, reset demo) sit at the top level.
- `public/sw.js`, `src/app/manifest.ts`, `public/icon-*.png`: PWA install and offline support.

## End-to-end flows to try

1. Player › Kompetisi › Daftar. Wali › Izin shows the OBL request. Approve it and Player › Beranda moves to "Ditinjau OBL".
2. Coach › Training › Kirim permintaan izin. Wali › Izin approves. Coach › Asesmen › Raka › profile shows the approval.
3. Coach › Training › Absensi › Simpan. Player › Statistik › Riwayat and Wali › Anak show the new session.
4. Coach › Game › Kirim feedback for Raka. Player › Beranda and Wali › Anak show it.
5. Coach › Asesmen › Kirim. Player › Badge gains "Baca Permainan" and +500 XP.
6. Wali › Kelas › Bayar. Wali › Beranda lists the bill, Player › Wallet gains XP.
7. Player › Wallet › Tukar. Tenant › Tukar checks the code and hands the item over; the Wallet shows "Diserahkan".

Akun › Reset data demo puts everything back to the seed state.

Photos come from Unsplash (free license) and are placeholders.
