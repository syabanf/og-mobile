import type { ReactNode } from 'react';
import { Go } from '@/components/ui';
import type { DemoState } from '@/lib/store';

const MORE = { fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', padding: '8px 0', color: '#111111' } as const;

/** Section header: label on the left, optional "LIHAT SEMUA ↗" link or button on the right. */
export function SectionHead({ lbl, href, onClick, action = 'LIHAT SEMUA ↗' }: { lbl: string; href?: string; onClick?: () => void; action?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
      <span className="lbl">{lbl}</span>
      {href && <Go href={href} style={MORE}>{action}</Go>}
      {!href && onClick && (
        <button type="button" onClick={onClick} style={{ ...MORE, border: 0, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit' }}>{action}</button>
      )}
    </div>
  );
}

/** Thin horizontal progress bar; value is 0 to 1. */
export function Bar({ value, color = '#C94417' }: { value: number; color?: string }) {
  return (
    <div aria-hidden="true" style={{ height: 6, borderRadius: 3, background: 'rgba(17,17,17,0.08)', overflow: 'hidden' }}>
      <div className="grow-x" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height: '100%', borderRadius: 3, background: color }} />
    </div>
  );
}

/** Numbered how-to steps in a card. */
export function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className="card" style={{ listStyle: 'none', margin: 0, padding: '6px 16px', display: 'flex', flexDirection: 'column' }}>
      {items.map(([title, sub], i) => (
        <li key={title} style={{ display: 'flex', gap: 12, padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
          <span className="num" style={{ width: 28, height: 28, borderRadius: '50%', background: i === 0 ? '#C94417' : '#111111', color: '#ffffff', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span>
          <span><b style={{ display: 'block', fontSize: 14 }}>{title}</b><span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>{sub}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** FAQ-style expandable rows. */
export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="card" style={{ padding: '4px 16px' }}>
      {items.map(([q, a], i) => (
        <details key={q} style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
          <summary style={{ fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{q}</summary>
          <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, margin: '8px 0 0' }}>{a}</p>
        </details>
      ))}
    </div>
  );
}

/** Text input look shared by every form in this role. */
export const INPUT = { width: '100%', height: 46, borderRadius: 14, border: '1px solid rgba(17,17,17,0.14)', background: '#ffffff', padding: '0 14px', fontFamily: 'inherit', fontSize: 15, color: '#111111' } as const;

/** Labelled form field with an inline validation message. */
export function Field({ id, label, error, children }: { id: string; label: string; error?: string | false; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={id} style={{ fontSize: 13, fontWeight: 600 }}>{label}</label>
      {children}
      {error && <span role="alert" style={{ fontSize: 12, color: '#8E2F0C' }}>{error}</span>}
    </div>
  );
}

/** Result card after an action: big check, what happened, receipt rows, next steps. */
export function Done({ title, sub, children, actions }: { title: string; sub: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="card" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 12, border: '2px solid #1E6B3A' }}>
      <div className="row">
        <span style={{ width: 44, height: 44, borderRadius: '50%', background: '#1E6B3A', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l5 5L20 6" /></svg>
        </span>
        <span className="grow"><b style={{ display: 'block', fontSize: 17 }}>{title}</b><span className="mut" style={{ fontSize: 13 }}>{sub}</span></span>
      </div>
      {children}
      {actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}

/* Mockup numbers for December before this demo session. */
export const BASE_REDEEMED = 86;
export const BASE_XP = 2_900_000;
/** Kontrak mitra: 1.000 XP = Rp1.000 payout. */
export const XP_TO_RP = 1;

/** Redemptions per day, Sab 05 to Jum 11 Des. Today (Jum) gets this session's hand-overs added. */
export const WEEK: [string, string, number][] = [['Sab', '05 Des', 9], ['Min', '06 Des', 12], ['Sen', '07 Des', 3], ['Sel', '08 Des', 4], ['Rab', '09 Des', 5], ['Kam', '10 Des', 6], ['Jum', '11 Des', 3]];

/** Seed items per day for the report: which products made up each day's count. */
export const DAY_MIX: Record<string, [string, number][]> = {
  Sab: [['s', 5], ['j', 3], ['v20', 1]], Min: [['s', 6], ['j', 4], ['v20', 2]], Sen: [['s', 2], ['v20', 1]],
  Sel: [['s', 2], ['j', 1], ['ong', 1]], Rab: [['s', 3], ['j', 1], ['v20', 1]], Kam: [['s', 3], ['j', 2], ['v20', 1]], Jum: [['s', 2], ['j', 1]]
};

export const PRODUCT_NAME: Record<string, string> = {
  s: 'Kaos kaki grip OBL', j: 'Jersey latihan OBL', b: 'Tas sepatu Vibe', h: 'Hoodie OBL musim perdana', v20: 'Diskon 20% belanja online', ong: 'Gratis ongkir Jabodetabek'
};

/** December performance per product: redemptions this month and weekly trend. */
export const PERFORMANCE = [
  { id: 's', name: 'Kaos kaki grip OBL', n: 41, xp: 328_000, trend: [6, 8, 9, 7, 11] },
  { id: 'j', name: 'Jersey latihan OBL', n: 27, xp: 1_215_000, trend: [4, 5, 7, 5, 6] },
  { id: 'v20', name: 'Diskon 20% belanja online', n: 18, xp: 270_000, trend: [2, 3, 5, 4, 4] }
];

/** Stock on hand against the level the tenant wants to keep. */
export const STOCK = [
  { id: 's', name: 'Kaos kaki grip OBL', left: 64, target: 100 },
  { id: 'j', name: 'Jersey latihan OBL', left: 18, target: 60 },
  { id: 'b', name: 'Tas sepatu Vibe', left: 0, target: 30 }
];

/** Seed stock per variant. Restocks live in state.items.stock as { itemId: "<id>:<variant>", left }. */
const VARIANTS: Record<string, [string, number][]> = {
  s: [['Satu ukuran', 64]],
  j: [['S', 2], ['M', 7], ['L', 6], ['XL', 3]],
  b: [['Satu ukuran', 0]]
};

/** Variants with stock on hand for a seed or tenant-added product. */
export function variantsOf(state: DemoState, id: string): { label: string; left: number }[] {
  const added = (state.items.products ?? []).find((p) => p.id === id);
  if (added) return [{ label: 'Satu ukuran', left: Number(added.stock ?? 0) }];
  return (VARIANTS[id] ?? []).map(([label, seed]) => {
    const rec = (state.items.stock ?? []).find((r) => r.itemId === `${id}:${label}`);
    return { label, left: rec ? Number(rec.left) : seed };
  });
}

/** Total stock on hand: the sum of variants, or the seed value for items without variants. */
export function stockOf(state: DemoState, id: string, seed: number): number {
  const v = variantsOf(state, id);
  return v.length ? v.reduce((sum, x) => sum + x.left, 0) : seed;
}

type Crud = {
  addItem: (c: string, f: Record<string, string | number>, r: 'tenant', l: string) => string;
  updateItem: (c: string, id: string, f: Record<string, string | number>, r: 'tenant', l: string) => void;
};
/** Write a new stock level for one variant (tenant-added products keep stock on the product record). */
export function writeStock(state: DemoState, actions: Crud, id: string, variant: string, to: number, label: string) {
  const added = (state.items.products ?? []).find((p) => p.id === id);
  if (added) { actions.updateItem('products', id, { stock: to }, 'tenant', label); return; }
  const rec = (state.items.stock ?? []).find((r) => r.itemId === `${id}:${variant}`);
  if (rec) actions.updateItem('stock', rec.id, { left: to }, 'tenant', label);
  else actions.addItem('stock', { itemId: `${id}:${variant}`, left: to }, 'tenant', label);
}

/** Tenant management page for one product. */
export const productHref = (id: string) => `/tenant/produk/${encodeURIComponent(id)}`;

/** Products the tenant added (state.items.products), shaped like seed rows. */
export function addedProducts(state: DemoState) {
  return (state.items.products ?? []).map((p) => ({
    id: p.id, tag: String(p.tag), name: String(p.name), cost: Number(p.cost), stock: Number(p.stock), desc: String(p.desc ?? ''), raw: p
  }));
}

/** Payouts already transferred to the tenant. */
export const PAYOUTS = [
  { month: 'November 2026', xp: 2_640_000, date: '30 Nov', ref: 'PO-2611-VB', status: 'Ditransfer' },
  { month: 'Oktober 2026', xp: 2_115_000, date: '31 Okt', ref: 'PO-2610-VB', status: 'Ditransfer' },
  { month: 'September 2026', xp: 1_480_000, date: '30 Sep', ref: 'PO-2609-VB', status: 'Ditransfer' }
];
