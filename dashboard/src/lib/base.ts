/** Awalan alamat dashboard di domain yang sama dengan aplikasi mobile. Link dan router Next menambahkannya sendiri. */
export const BASE = '/dashboard';

/** Ganti alamat tanpa memuat ulang halaman, misalnya saat filter berubah. */
export const replaceUrl = (href: string) => window.history.replaceState(null, '', BASE + href);
