import type { Data, Role, Row } from './types';

export const ROLES: Record<Role, { label: string; person: string; scope: string }> = {
  admin: { label: 'Admin OBL', person: 'Rizky Ananda', scope: 'Pendaftaran, kompetisi, pembinaan, keuangan dan konten' },
  finance: { label: 'Finance', person: 'Maya Lestari', scope: 'Booking, refund, XP, voucher dan payout' },
  klub: { label: 'Owner klub', person: 'Andi Wijaya', scope: 'Garuda Muda BC: skuad, transfer, kontrak coach dan iuran' },
  tenant: { label: 'Tenant', person: 'Vibe Sportswear', scope: 'Katalog, stok, penukaran dan payout Vibe Sportswear' }
};

export const OWN_CLUB = 'garuda';
export const OWN_TENANT = 'Vibe Sportswear';

/** Modul yang bisa dibuka tiap peran selain admin. true berarti boleh mengubah. */
const ACCESS: Record<Exclude<Role, 'admin'>, Record<string, boolean>> = {
  finance: { bookings: true, classes: false, products: false, redemptions: true, xp: true, payouts: true, dues: false },
  klub: { players: true, clubs: false, transfers: true, games: false, lines: false, seasons: false, events: false, coaches: true, contracts: true, classes: true, assessments: false, dues: true },
  tenant: { products: true, redemptions: true, payouts: false }
};
export const canView = (role: Role, coll: string) => role === 'admin' || coll in ACCESS[role];
export const canEdit = (role: Role, coll: string) => role === 'admin' || ACCESS[role][coll] === true;

/** Data yang boleh dilihat satu peran: modul tanpa akses dibuang, sisanya dibatasi ke klub atau tenant miliknya. */
export function scope(data: Data, role: Role): Data {
  if (role === 'admin') return data;
  const coachIds = new Set(data.coaches.filter((c) => c.club === OWN_CLUB).map((c) => c.id));
  const squad = new Set(data.players.filter((p) => p.club === OWN_CLUB).map((p) => p.id));
  const own: Record<string, (r: Row) => boolean> =
    role === 'klub'
      ? {
          players: (r) => r.club === OWN_CLUB, coaches: (r) => r.club === OWN_CLUB, contracts: (r) => r.club === OWN_CLUB, dues: (r) => r.club === OWN_CLUB,
          transfers: (r) => r.from === OWN_CLUB || r.to === OWN_CLUB, classes: (r) => coachIds.has(String(r.coach)), assessments: (r) => squad.has(String(r.player))
        }
      : role === 'tenant'
        ? { products: (r) => r.tenant === OWN_TENANT, redemptions: (r) => r.tenant === OWN_TENANT, payouts: (r) => r.tenant === OWN_TENANT }
        : {};
  return Object.fromEntries(Object.entries(data).filter(([c]) => canView(role, c)).map(([c, rows]) => [c, own[c] ? rows.filter(own[c]) : rows]));
}
