/** Gate, target dan syarat dari PRD R2 (halaman 4, 7, 14 dan 15). */
export const GATES = [
  { id: 'G0', title: 'Sepakati scope dan tim', date: '2026-11-13', items: ['Scope Desember dan Maret disetujui', 'Product owner OG dan tiga lead ditunjuk', 'Keputusan legal dan izin wali', 'Ukuran tim dikonfirmasi'] },
  { id: 'G1', title: 'Pendaftaran gratis dibuka', date: '2026-12-23', items: ['Alur daftar OBL dan izin wali berjalan', 'Status, konfirmasi dan pelacakan kampanye berjalan', 'Alat admin, unduhan dan hak akses lolos uji', 'Uji privasi lolos', 'Uji klien disetujui', 'Pemantauan, cara rollback dan catatan rilis disetujui'] },
  { id: 'G2', title: 'Versi uji basket lengkap', date: '2027-02-26', items: ['Pembayaran ulang, kelas penuh, refund dan voucher tidak terhitung dua kali', 'Wallet, reservasi, payout dan pencocokan dana diperiksa', 'Sumber data laga dan batas privasi diuji', 'Model pembayaran, harga dan aturan pajak disetujui Finance'] },
  { id: 'G3', title: 'Serah terima Basketball V1', date: '2027-03-31', items: ['Semua kasus uji utama lolos tanpa bug serius', 'Bukti finance, keamanan, backup dan operasional siap', 'Coach dan staf selesai dilatih', 'Kompetisi, Pembinaan, Platform dan product owner menandatangani'] }
];
export const gateDone = (gates: Record<string, boolean>, id: string) => GATES.find((g) => g.id === id)!.items.filter((_, i) => gates[`${id}:${i}`]).length;

export const PAID: Record<string, { title: string; note: string; colls: string[] }> = {
  kelas: { title: 'Kelas berbayar dan booking', note: 'Checkout kelas, refund dan waitlist', colls: ['bookings'] },
  wallet: { title: 'XP dan wallet', note: 'Saldo XP pemain dan koreksinya', colls: ['xp'] },
  voucher: { title: 'Voucher dan penukaran', note: 'Katalog tenant, kode penukaran dan payout', colls: ['products', 'redemptions', 'payouts'] }
};
export const paidFor = (coll: string) => Object.keys(PAID).find((k) => PAID[k].colls.includes(coll));
