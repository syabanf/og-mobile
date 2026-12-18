import type { Data, Row } from './types';

/** "Hari ini" di data demo, sama dengan rentang cerita di aplikasi mobile. */
export const TODAY = '2026-12-13';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** 2026-12-13 → 13 Des 2026 */
export function tgl(iso: unknown, year = true) {
  const [y, m, d] = String(iso ?? '').split('-');
  return d ? `${d} ${MONTHS[Number(m) - 1]}${year ? ' ' + y : ''}` : '–';
}
export function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const daysTo = (iso: string) => Math.round((Date.parse(iso) - Date.parse(TODAY)) / 86_400_000);
export const fmt = (n: number) => n.toLocaleString('id-ID');
/** Angka dengan jumlah desimal tetap, pemisah koma. */
export const dec = (n: number, digits = 1) => n.toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const rp = (n: number) => 'Rp' + fmt(n);

export const rowsOf = (data: Data, coll: string): Row[] => data[coll] ?? [];
export const find = (data: Data, coll: string, id: unknown) => rowsOf(data, coll).find((r) => r.id === id);

/** Kembali ke halaman sebelumnya di dashboard, atau ke `fallback` kalau halaman ini dibuka langsung. */
export function goBack(router: { back: () => void; push: (href: string) => void }, fallback: string) {
  const nav = (window as { navigation?: { canGoBack: boolean } }).navigation;
  if (nav?.canGoBack) router.back(); else router.push(fallback);
}
export const addHref = (coll: string, preset: Record<string, string> = {}) => `/${coll}/tambah${Object.keys(preset).length ? '?' + new URLSearchParams(preset) : ''}`;
export const listHref = (coll: string, params: Record<string, string> = {}) => {
  const q = new URLSearchParams(params).toString();
  return `/${coll}${q ? '?' + q : ''}`;
};
export const rowHref = (coll: string, id: unknown) => `/${coll}/${encodeURIComponent(String(id))}`;
