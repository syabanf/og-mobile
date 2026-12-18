import { canView } from './access';
import { COLLS } from './collections';
import type { Role } from './types';

type Entry = { href: string; label: string; icon: string };
const GROUPS: [string, string[]][] = [
  ['Kompetisi', ['registrations', 'events', 'seasons', 'games', 'players', 'clubs', 'transfers']],
  ['Pembinaan', ['classes', 'coaches', 'contracts', 'assessments']],
  ['Keuangan', ['bookings', 'dues', 'xp', 'products', 'redemptions', 'payouts']],
  ['Platform', ['campaigns', 'contents', 'users']]
];
const PAGES: (Entry & { roles: Role[]; group: string })[] = [
  { href: '/ringkasan', label: 'Ringkasan', icon: 'home', roles: ['admin', 'finance', 'klub', 'tenant'], group: '' },
  { href: '/laporan', label: 'Laporan', icon: 'chart', roles: ['admin', 'finance', 'klub'], group: '' },
  { href: '/rilis', label: 'Rilis & gate', icon: 'flag', roles: ['admin', 'finance'], group: 'Platform' },
  { href: '/log', label: 'Log aktivitas', icon: 'clip', roles: ['admin', 'finance', 'klub', 'tenant'], group: 'Platform' },
  { href: '/sistem', label: 'Sistem & privasi', icon: 'pulse', roles: ['admin'], group: 'Platform' }
];
export const canOpen = (role: Role, href: string) => PAGES.some((p) => p.href === href && p.roles.includes(role));
export const pageLabel = (href: string) => PAGES.find((p) => p.href === href)?.label;
const pagesFor = (role: Role) => PAGES.filter((p) => p.roles.includes(role));

/** Bar bawah di ponsel: empat halaman yang paling sering dibuka tiap peran. Sisanya ada di Menu. */
export const TABS: Record<Role, Entry[]> = {
  admin: [{ href: '/ringkasan', label: 'Beranda', icon: 'home' }, { href: '/registrations', label: 'Daftar', icon: 'doc' }, { href: '/events', label: 'Event', icon: 'trophy' }, { href: '/games', label: 'Laga', icon: 'ball' }],
  finance: [{ href: '/ringkasan', label: 'Beranda', icon: 'home' }, { href: '/bookings', label: 'Booking', icon: 'card' }, { href: '/payouts', label: 'Payout', icon: 'wallet' }, { href: '/laporan', label: 'Laporan', icon: 'chart' }],
  klub: [{ href: '/ringkasan', label: 'Beranda', icon: 'home' }, { href: '/players', label: 'Skuad', icon: 'users' }, { href: '/transfers', label: 'Transfer', icon: 'swap' }, { href: '/dues', label: 'Iuran', icon: 'wallet' }],
  tenant: [{ href: '/ringkasan', label: 'Beranda', icon: 'home' }, { href: '/products', label: 'Produk', icon: 'box' }, { href: '/redemptions', label: 'Tukar', icon: 'qr' }, { href: '/payouts', label: 'Payout', icon: 'wallet' }]
};

export function navFor(role: Role): [string, Entry[]][] {
  const pages = (group: string) => pagesFor(role).filter((p) => p.group === group);
  return [
    ['', pages('')] as [string, Entry[]],
    ...GROUPS.map(([g, colls]): [string, Entry[]] => [g, [...colls.filter((c) => canView(role, c)).map((c) => ({ href: `/${c}`, label: COLLS[c].title, icon: COLLS[c].icon })), ...pages(g)]])
  ].filter(([, items]) => items.length);
}
