'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, ViewTransition, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode, type TouchEvent as RTouchEvent } from 'react';
import { allRegistrations, useStore, type Role } from '@/lib/store';
import { CLASSES, COACHES, EVENTS, NEWS, PEOPLE, detail } from '@/lib/data';

const ICON: Record<string, ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  trophy: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  wallet: <><rect x="3" y="6" width="18" height="14" rx="2" /><path d="M3 10h18M16 15h2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  clip: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 12h6M9 16h4" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a7 7 0 0 1 4 6.5" /></>,
  box: <path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10" />,
  star: <path d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8z" />,
  ball: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3v18M6 5.5c3 3 3 10 0 13M18 5.5c-3 3-3 10 0 13" /></>,
  whistle: <><circle cx="9" cy="14" r="5" /><path d="M12 10l9-5v4l-6 3M9 14h.01" /></>,
  card: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2.5" /><path d="M5.5 16.5a4 4 0 0 1 7 0M15 10h3M15 14h3" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v7M14 20h3" /></>,
  bell: <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" />,
  check: <path d="M4 12l5 5L20 6" />,
  back: <path d="M15 5l-7 7 7 7" />,
  arrow: <path d="M7 17L17 7M9 7h8v8" />,
  doc: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></>,
  megaphone: <path d="M3 10v4h4l8 5V5L7 10zM18 9a4 4 0 0 1 0 6" />,
  logout: <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  download: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  chevron: <path d="M9 5l7 7-7 7" />
};

export function Icon({ name, size = 22, stroke = 2 }: { name: keyof typeof ICON | string; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICON[name]}
    </svg>
  );
}

export const NAV: Record<Role, [string, string, string][]> = {
  player: [['Beranda', 'home', '/player'], ['Kompetisi', 'trophy', '/player/kompetisi'], ['Statistik', 'chart', '/player/statistik'], ['Wallet', 'wallet', '/player/wallet'], ['Akun', 'user', '/akun']],
  wali: [['Beranda', 'home', '/wali'], ['Anak', 'star', '/wali/perkembangan'], ['Izin', 'shield', '/wali/izin'], ['Kelas', 'calendar', '/wali/kelas'], ['Akun', 'user', '/akun']],
  coach: [['Beranda', 'home', '/coach'], ['Training', 'calendar', '/coach/training'], ['Game', 'ball', '/coach/game'], ['Asesmen', 'clip', '/coach/asesmen'], ['Akun', 'user', '/akun']],
  klub: [['Beranda', 'home', '/klub'], ['Skuad', 'users', '/klub/skuad'], ['Coach', 'whistle', '/klub/coach'], ['Liga', 'trophy', '/klub/liga'], ['Akun', 'user', '/akun']],
  tenant: [['Beranda', 'home', '/tenant'], ['Katalog', 'box', '/tenant/katalog'], ['Tukar', 'qr', '/tenant/tukar'], ['Akun', 'user', '/akun']],
  admin: [['Beranda', 'home', '/admin'], ['Daftar', 'doc', '/admin/pendaftaran'], ['Event', 'trophy', '/admin/event'], ['Konten', 'megaphone', '/admin/konten'], ['Akun', 'user', '/akun']]
};

/** Which tab is active for a path: the longest nav href the path starts with. Sub-screens map via `alias`. */
export function TabBar({ role, active }: { role: Role; active?: string }) {
  const path = usePathname();
  const items = NAV[role];
  const current = active ?? items.reduce((best, [, , href]) => (path === href || path.startsWith(href + '/')) && href.length > best.length ? href : best, '');
  return (
    <nav className="tabbar" aria-label="Navigasi utama" style={{ viewTransitionName: 'tabbar' }}>
      {items.map(([label, icon, href]) => (
        <Link key={href} href={href} className={'tab' + (href === current ? ' on' : '')} aria-current={href === current ? 'page' : undefined}>
          <Icon name={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}

const BLOBS: CSSProperties[] = [
  { width: 300, height: 300, background: '#E5582B', opacity: 0.38, filter: 'blur(70px)', top: -80, right: -90 },
  { width: 260, height: 260, background: '#F2A07B', opacity: 0.4, filter: 'blur(60px)', top: 330, left: -110 },
  { width: 280, height: 280, background: '#C94417', opacity: 0.18, filter: 'blur(80px)', bottom: -60, right: -60 }
];

/**
 * One phone screen: warm light background with three blurred orange blobs (or the dark
 * variant), the content column, and the role's floating tab bar.
 * `tab` forces the active tab for sub-screens (pass the tab's href, e.g. '/player/statistik').
 */
const PAGE_MOTION = { 'nav-forward': 'nav-forward', 'nav-back': 'nav-back', default: 'page-fade' };

const TAB_ROOTS = new Set(['/', '/onboarding', ...Object.values(NAV).flatMap((items) => items.map(([, , href]) => href))]);

/* Touches that start on these keep their own gesture (carousels, swipe rows, sheets, form fields). */
const NO_SWIPE = '.hscroll, .swipe-row, [data-noswipe], input, textarea, select, .sheet-wrap, canvas';

/**
 * Page swipe: on a tab page, swipe left or right to move to the next or previous tab;
 * on a sub-page, swipe right from the left edge to go back. The page follows the finger.
 */
function usePageSwipe(role: Role | undefined, isRoot: boolean) {
  const router = useRouter();
  const path = usePathname();
  const goBack = useGoBack();
  const start = useRef<{ x: number; y: number; t: number; on: boolean } | null>(null);
  const main = useRef<HTMLElement>(null);
  const tabs = role ? NAV[role].map(([, , href]) => href) : [];
  const index = tabs.indexOf(path);

  const setShift = (dx: number) => {
    const el = main.current;
    if (!el) return;
    el.style.transition = dx === 0 ? 'transform .25s ease' : 'none';
    el.style.transform = dx === 0 ? '' : `translateX(${dx}px)`;
  };

  const onTouchStart = (e: RTouchEvent) => {
    const t = e.touches[0];
    const blocked = (e.target as HTMLElement).closest(NO_SWIPE);
    const edge = t.clientX - (main.current?.getBoundingClientRect().left ?? 0) < 28;
    const on = !blocked && (isRoot ? index >= 0 : edge);
    start.current = { x: t.clientX, y: t.clientY, t: Date.now(), on };
  };
  const onTouchMove = (e: RTouchEvent) => {
    const s0 = start.current;
    if (!s0?.on) return;
    const dx = e.touches[0].clientX - s0.x, dy = e.touches[0].clientY - s0.y;
    if (Math.abs(dy) > Math.abs(dx)) { s0.on = false; setShift(0); return; }
    if (!isRoot && dx < 0) return;
    setShift(dx * (isRoot ? 0.35 : 0.6));
  };
  const onTouchEnd = (e: RTouchEvent) => {
    const s0 = start.current;
    start.current = null;
    if (!s0?.on) return;
    setShift(0);
    const dx = e.changedTouches[0].clientX - s0.x;
    const fast = Date.now() - s0.t < 700;
    if (Math.abs(dx) < (fast ? 60 : 110)) return;
    if (!isRoot) { if (dx > 0) goBack(); return; }
    const next = tabs[index + (dx < 0 ? 1 : -1)];
    if (next) router.push(next, { transitionTypes: [dx < 0 ? 'nav-forward' : 'nav-back'] });
  };
  return { main, handlers: { onTouchStart, onTouchMove, onTouchEnd, onTouchCancel: () => { start.current = null; setShift(0); } } };
}

export function Screen({ role, tab, dark, noTab, children }: { role?: Role; tab?: string; dark?: boolean; noTab?: boolean; children: ReactNode }) {
  const path = usePathname();
  useTrackHistory(path);
  const showBack = !TAB_ROOTS.has(path);
  const { main, handlers } = usePageSwipe(role, !showBack);
  return (
    <div className={'phone' + (dark ? ' dark' : '')} {...handlers}>
      <div className="blobs" aria-hidden="true">
        {BLOBS.map((s, i) => <span key={i} style={dark ? { ...s, opacity: (s.opacity as number) * 0.6 } : s} />)}
      </div>
      {/* Page enter/exit animation. Links tagged nav-forward or nav-back slide; plain navigations (tab bar) crossfade. */}
      <ViewTransition enter={PAGE_MOTION} exit={PAGE_MOTION} default="none">
        <main ref={main} className={'screen' + (noTab || !role ? ' notab' : '')}>
          {children}
        </main>
      </ViewTransition>
      {role && !noTab && <TabBar role={role} active={tab} />}
      <TopBar role={role} isRoot={!showBack} />
    </div>
  );
}

/* ---------- Back navigation ----------
 * Screen records each visited path in sessionStorage. BackLink returns to the page the user came from,
 * with a backward slide, and falls back to `href` (or the parent path) when there is no history,
 * e.g. after opening a deep link directly.
 */
const HIST = 'og-hist';
function readHist(): string[] {
  try { return JSON.parse(sessionStorage.getItem(HIST) ?? '[]'); } catch { return []; }
}

function useTrackHistory(path: string) {
  useEffect(() => {
    const h = readHist();
    if (h[h.length - 1] === path) return;
    if (h[h.length - 2] === path) h.pop();
    else h.push(path);
    sessionStorage.setItem(HIST, JSON.stringify(h.slice(-30)));
  }, [path]);
}

const parentOf = (path: string) => path.split('/').slice(0, -1).join('/') || '/';

/** Go to the page the user came from, or `fallback`, or the parent path. */
export function useGoBack() {
  const router = useRouter();
  const path = usePathname();
  return (fallback?: string) => {
    const h = readHist();
    const prev = h[h.length - 1] === path ? h[h.length - 2] : h[h.length - 1];
    router.push(prev ?? fallback ?? parentOf(path), { transitionTypes: ['nav-back'] });
  };
}

export function BackLink({ href, label = 'Kembali' }: { href?: string; label?: string }) {
  const goBack = useGoBack();
  const back = () => goBack(href);
  return (
    <button type="button" onClick={back} aria-label={label} className="chip icon-btn backlink">
      <Icon name="back" size={18} />
    </button>
  );
}

export function Avatar({ src, alt, size = 44 }: { src: string; alt: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- small local avatars, no optimization needed
  return <img src={src} alt={alt} width={size} height={size} className="avatar" style={{ width: size, height: size }} />;
}

export function Ring({ value, size = 96, label }: { value: number; size?: number; label?: string }) {
  const c = 2 * Math.PI * 40;
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" role="img" aria-label={`Skor OBL ${value} dari 100`} style={{ flex: 'none' }}>
      <circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="9" />
      <circle className="ring-draw" cx="48" cy="48" r="40" fill="none" stroke="#E5582B" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(c * value) / 100} ${c}`} style={{ '--ring-len': `${(c * value) / 100}` } as CSSProperties} transform="rotate(-90 48 48)" />
      <text x="48" y={label ? 50 : 57} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize={label ? 26 : 28} fontWeight="600" fill="#ffffff"><CountUp value={value} /></text>
      {label && <text x="48" y="66" textAnchor="middle" fontSize="10" fontWeight="600" letterSpacing="1.5" fill="#BDB7B0">{label}</text>}
    </svg>
  );
}

export function Spark({ values, color }: { values: number[]; color: string }) {
  const lo = Math.min(...values), hi = Math.max(...values);
  const pts = values.map((v, i) => `${((i * 100) / (values.length - 1)).toFixed(1)},${(21 - ((v - lo) / (hi - lo || 1)) * 18).toFixed(1)}`).join(' ');
  return (
    <svg width="100%" height="16" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
      <polyline className="spark-draw" pathLength={1} points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Orange primary button with the round white arrow, as used across the mockups. */
export function ArrowButton({ children, onClick, href, disabled, style }: { children: ReactNode; onClick?: () => void; href?: string; disabled?: boolean; style?: CSSProperties }) {
  const inner = <>{children}<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></>;
  return href
    ? <Link href={href} className="btn" style={style}>{inner}</Link>
    : <button type="button" className="btn" onClick={onClick} disabled={disabled} style={style}>{inner}</button>;
}

export const STATUS_LOOK: Record<string, [string, string]> = {
  ok: ['#E3F1E7', '#1E6B3A'],
  warn: ['#FBE3D8', '#8E2F0C'],
  muted: ['rgba(17,17,17,0.06)', '#57524D'],
  ink: ['#111111', '#ffffff']
};

export function Pill({ tone = 'muted', children }: { tone?: keyof typeof STATUS_LOOK; children: ReactNode }) {
  const [bg, fg] = STATUS_LOOK[tone];
  return <span className="pill" style={{ background: bg, color: fg }}>{children}</span>;
}

/** Link that slides the next page in from the right. Use for drill-down into a detail page. */
export function Go({ href, children, className, style, label }: { href: string; children: ReactNode; className?: string; style?: CSSProperties; label?: string }) {
  return (
    <Link href={href} className={className} style={style} aria-label={label} transitionTypes={['nav-forward']}>
      {children}
    </Link>
  );
}

/**
 * Bottom sheet for confirmations and short forms. Closes on backdrop tap and Escape.
 * Use before any action that spends XP or money, sends a decision, or logs out.
 */
export function Sheet({ open, onClose, title, children, actions }: { open: boolean; onClose: () => void; title: string; children: ReactNode; actions?: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-wrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <span className="sheet-grip" aria-hidden="true" />
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>{title}</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{children}</div>
        {actions && <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>{actions}</div>}
      </div>
    </div>
  );
}

/** Label and value row for receipts and confirmation sheets. */
export function KV({ k, v, strong }: { k: string; v: ReactNode; strong?: boolean }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}>
      <span className="mut">{k}</span>
      <span className={strong ? 'num' : undefined} style={{ fontWeight: strong ? 700 : 600 }}>{v}</span>
    </div>
  );
}

/** Deterministic QR-style matrix drawn from a code. Visual only; the code text is the real key. */
export function QR({ value, size = 180 }: { value: string; size?: number }) {
  const n = 25;
  let h = 2166136261;
  for (const ch of value) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const cells: [number, number][] = [];
  const finder = (x: number, y: number) => {
    const inBox = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    const ring = (ox: number, oy: number) => { const dx = x - ox, dy = y - oy; return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); };
    if (inBox(0, 0)) return ring(0, 0) ? 1 : 0;
    if (inBox(n - 7, 0)) return ring(n - 7, 0) ? 1 : 0;
    if (inBox(0, n - 7)) return ring(0, n - 7) ? 1 : 0;
    return -1;
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const f = finder(x, y);
    h = Math.imul(h ^ (x * 31 + y), 2246822507) >>> 0;
    if (f === 1 || (f === -1 && h % 7 < 3)) cells.push([x, y]);
  }
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label={`Kode QR ${value}`} style={{ background: '#fff', borderRadius: 12 }}>
      {cells.map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="1.02" height="1.02" fill="#111" />)}
    </svg>
  );
}

type SwipeAction = { label: string; icon?: string; tone?: 'ok' | 'warn' | 'ink' | 'danger'; onAction: () => void };
const SWIPE_TONE = { ok: '#1E6B3A', warn: '#C94417', ink: '#111111', danger: '#B3261E' };

/**
 * Row with swipe actions. Drag right to reveal `left`, drag left to reveal `right`; release past
 * the threshold to run it. Actions that spend, decide or delete should open a Sheet, not act directly.
 * The row content stays clickable; a drag never counts as a click.
 */
export function SwipeRow({ children, left, right, className, style }: { children: ReactNode; left?: SwipeAction; right?: SwipeAction; className?: string; style?: CSSProperties }) {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean; locked: boolean } | null>(null);
  const LIMIT = 96, FIRE = 72;
  const action = dx > 0 ? left : dx < 0 ? right : undefined;

  const down = (e: RPointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, locked: false }; };
  const move = (e: RPointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const mx = e.clientX - d.x, my = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(my) > 8 && Math.abs(my) > Math.abs(mx)) { drag.current = null; return; }
      if (Math.abs(mx) < 8) return;
      d.moved = true;
      setDragging(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if ((mx > 0 && !left) || (mx < 0 && !right)) return;
    setDx(Math.max(-LIMIT, Math.min(LIMIT, mx)));
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d?.moved) return;
    const fire = Math.abs(dx) >= FIRE ? action : undefined;
    setDx(0);
    fire?.onAction();
  };

  return (
    <div className={'swipe-row ' + (className ?? '')} style={{ ...style, position: 'relative', overflow: 'hidden', touchAction: 'pan-y' }}>
      {action && (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: dx > 0 ? 'flex-start' : 'flex-end', padding: '0 20px', gap: 8, background: SWIPE_TONE[action.tone ?? 'ink'], color: '#fff', fontSize: 13, fontWeight: 700, letterSpacing: '0.06em', opacity: Math.min(1, Math.abs(dx) / FIRE) }}>
          {action.icon && <Icon name={action.icon} size={18} />}
          {action.label.toUpperCase()}
        </div>
      )}
      <div
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => { drag.current = null; setDragging(false); setDx(0); }}
        onClickCapture={(e) => { if (dx !== 0) { e.preventDefault(); e.stopPropagation(); } }}
        style={{ position: 'relative', transform: `translateX(${dx}px)`, transition: dragging ? 'none' : 'transform .22s ease', background: 'inherit', borderRadius: 'inherit' }}
      >
        {children}
      </div>
      {/* Keyboard and screen-reader access to the same actions. */}
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
        {left && <button type="button" onClick={left.onAction}>{left.label}</button>}
        {right && <button type="button" onClick={right.onAction}>{right.label}</button>}
      </span>
    </div>
  );
}

/** One-line hint under a list that supports swipe actions. */
export function SwipeHint({ text }: { text: string }) {
  return <p className="mut" style={{ fontSize: 12, textAlign: 'center' }}>← {text} →</p>;
}

/* ---------- Floating top buttons (Strava-style) ----------
 * Round frosted-glass buttons that float over the page, no bar behind them.
 * Left: back (sub-pages) or quick actions (tab pages), then search. Right: notifications with a count, then account.
 */
const AVATAR: Partial<Record<Role, string>> = { player: '/img/av-raka.jpg', wali: '/img/av-sari.jpg', coach: '/img/av-dimas.jpg' };
const INITIALS: Record<Role, string> = { player: 'RP', wali: 'SP', coach: 'DH', klub: 'AW', tenant: 'VS', admin: 'RA' };

/** Shortcuts in the "+" sheet, per role. */
const QUICK: Record<Role, [string, string, string][]> = {
  player: [['Klub saya', 'Garuda Muda BC: tim, jadwal, papan klub', '/klub-saya'], ['Daftar event OBL', 'Pilih event, isi data, minta izin wali', '/daftar'], ['Tukar XP', 'Katalog hadiah dan voucher', '/player/wallet'], ['Tambah pengingat', 'Latihan, laga atau tugas', '/player/jadwal'], ['Paspor & QR check-in', 'Tunjukkan di meja panitia', '/player/paspor']],
  wali: [['Klub anak', 'Garuda Muda BC: iuran, jadwal, papan klub', '/klub-saya'], ['Beri izin', 'Permintaan yang menunggu Ibu', '/wali/izin'], ['Booking kelas', 'Kelas dan coach untuk anak', '/wali/kelas'], ['Bayar tagihan', 'Tagihan dan kuitansi', '/wali/tagihan'], ['Tambah agenda', 'Kalender keluarga', '/wali/agenda']],
  coach: [['Klub saya', 'Garuda Muda BC: tim, jadwal, kontrak', '/klub-saya'], ['Isi absensi', 'Sesi hari ini', '/coach/absensi'], ['Kirim feedback', 'Catatan untuk pemain', '/coach/pemain'], ['Asesmen', 'Antrean penilaian', '/coach/asesmen'], ['Tambah materi', 'Drill dan video', '/coach/materi']],
  klub: [['Undang coach', 'Kirim undangan dan kontrak', '/klub/coach'], ['Tambah agenda klub', 'Kalender klub', '/klub/kalender'], ['Catat pengeluaran', 'Keuangan klub', '/klub/keuangan'], ['Daftarkan tim', 'Liga OBL musim ini', '/klub/liga']],
  tenant: [['Scan kode penukaran', 'Serahkan barang ke pemain', '/tenant/tukar'], ['Tambah produk', 'Masuk katalog pemain', '/tenant/katalog'], ['Isi ulang stok', 'Stok per ukuran', '/tenant/stok'], ['Laporan', 'Penukaran dan payout', '/tenant/laporan']],
  admin: [['Review pendaftaran', 'Antrean keputusan', '/admin/pendaftaran'], ['Event baru', 'Buat draf event', '/admin/event'], ['Pengumuman', 'Banner dan berita', '/admin/konten'], ['Log aktivitas', 'Semua peran', '/admin/log']]
};

const SEARCH_ICON = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>;
const PLUS_ICON = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;

function TopBar({ role, isRoot }: { role?: Role; isRoot: boolean }) {
  const { state } = useStore();
  const [search, setSearch] = useState(false);
  const [quick, setQuick] = useState(false);
  // Count of things waiting for this role, shown on the bell.
  const count = role === 'wali' ? state.consents.filter((c) => c.status === 'pending').length
    : role === 'admin' ? allRegistrations(state).filter((r) => r.status === 'Ditinjau OBL').length
    : role ? Math.min(9, state.activity.filter((a) => a.role !== role).length) : 0;
  return (
    <>
      <header className="topbar" style={{ viewTransitionName: 'topbar' }}>
        <div className="topbar-group">
          {isRoot && role
            ? <button type="button" className="topbar-btn" aria-label="Aksi cepat" onClick={() => setQuick(true)}>{PLUS_ICON}</button>
            : <BackLink />}
          <button type="button" className="topbar-btn" aria-label="Cari" onClick={() => setSearch(true)}>{SEARCH_ICON}</button>
        </div>
        {role && (
          <div className="topbar-group">
            <Link href={`/${role}/notifikasi`} className="topbar-btn" aria-label={`Notifikasi, ${count} baru`} transitionTypes={['nav-forward']}>
              <Icon name="bell" size={20} />
              {count > 0 && <span className="topbar-badge">{count}</span>}
            </Link>
            <Link href="/akun" className="topbar-btn topbar-av" aria-label="Akun" transitionTypes={['nav-forward']}>
              {AVATAR[role] ? <Avatar src={AVATAR[role]!} alt="" size={44} /> : <span>{INITIALS[role]}</span>}
            </Link>
          </div>
        )}
      </header>
      <SearchSheet open={search} onClose={() => setSearch(false)} role={role} />
      {role && (
        <Sheet open={quick} onClose={() => setQuick(false)} title="Aksi cepat">
          {QUICK[role].map(([label, sub, href]) => (
            <Link key={href} href={href} onClick={() => setQuick(false)} transitionTypes={['nav-forward']} className="row" style={{ padding: '12px 0', borderBottom: '1px solid rgba(17,17,17,0.06)', gap: 12 }}>
              <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{label}</b><span className="mut" style={{ fontSize: 12 }}>{sub}</span></span>
              <Icon name="chevron" size={16} />
            </Link>
          ))}
        </Sheet>
      )}
    </>
  );
}

type Hit = { label: string; sub: string; href: string };

function searchIndex(role: Role | undefined, products: { id: string; name: string; tenant: string }[]): Hit[] {
  const pages: Hit[] = role ? NAV[role].map(([label, , href]) => ({ label, sub: 'Halaman', href })) : [];
  return [
    ...pages,
    { label: 'Event & aturan OBL', sub: 'Halaman', href: '/obl' },
    { label: 'Daftar OBL', sub: 'Halaman', href: '/daftar' },
    { label: 'Coach & kelas', sub: 'Halaman', href: '/jelajah' },
    { label: 'Klub saya · Garuda Muda BC', sub: 'Halaman', href: role === 'klub' ? '/klub' : '/klub-saya' },
    { label: 'Raka Pratama', sub: 'Pemain · U15 · Guard #7', href: detail('player', 'raka') },
    { label: 'Nadia Pratama', sub: 'Pemain · U12', href: detail('player', 'nadia') },
    { label: 'Satya Mahendra', sub: 'Pemain · transfer masuk', href: detail('player', 'satya') },
    { label: 'Sari Pratama', sub: 'Wali Raka & Nadia', href: detail('person', 'sari') },
    { label: 'Andi Wijaya', sub: 'Owner Garuda Muda BC', href: detail('person', 'andi') },
    ...(Object.keys(COACHES) as (keyof typeof COACHES)[]).map((k) => ({ label: PEOPLE[k].name, sub: `Coach · ${COACHES[k].license}`, href: detail('coach', k) })),
    ...EVENTS.map((e) => ({ label: e.title, sub: `Event · ${e.city} · ${e.dates}`, href: `/obl/${e.code}` })),
    ...CLASSES.map((c) => ({ label: c.title, sub: `Kelas · ${c.schedule}`, href: detail('class', c.id) })),
    ...products.map((p) => ({ label: p.name, sub: `Produk · ${p.tenant}`, href: `/player/wallet/tukar/${p.id}` })),
    ...NEWS.map((n) => ({ label: n.title, sub: `Berita · ${n.date}`, href: detail('news', n.id) }))
  ];
}

function SearchSheet({ open, onClose, role }: { open: boolean; onClose: () => void; role?: Role }) {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const products = [...(state.items.products ?? []).map((p) => ({ id: p.id, name: String(p.name ?? ''), tenant: String(p.tenant ?? 'Tenant') })), { id: 'v', name: 'Voucher kelas Rp10.000', tenant: 'OBL' }, { id: 's', name: 'Kaos kaki grip OBL', tenant: 'Vibe Sportswear' }, { id: 'j', name: 'Jersey latihan OBL', tenant: 'Vibe Sportswear' }];
  const all = searchIndex(role, products);
  const term = q.trim().toLowerCase();
  const hits = term ? all.filter((h) => (h.label + ' ' + h.sub).toLowerCase().includes(term)).slice(0, 12) : all.slice(0, 8);
  return (
    <Sheet open={open} onClose={() => { setQ(''); onClose(); }} title="Cari di OurGames">
      <label className="lbl" htmlFor="og-search">Nama pemain, coach, event, kelas, produk</label>
      <input id="og-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik misalnya Raka, U16, jersey" style={{ height: 48, borderRadius: 14, border: '1px solid rgba(17,17,17,0.12)', padding: '0 14px', fontSize: 15, background: '#fff' }} />
      <span className="mut" style={{ fontSize: 12 }}>{term ? `${hits.length} hasil` : 'Saran'}</span>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {hits.map((h) => (
          <Link key={h.href + h.label} href={h.href} onClick={() => { setQ(''); onClose(); }} transitionTypes={['nav-forward']} className="row" style={{ padding: '12px 0', borderBottom: '1px solid rgba(17,17,17,0.06)', gap: 12 }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{h.label}</b><span className="mut" style={{ fontSize: 12 }}>{h.sub}</span></span>
            <Icon name="chevron" size={16} />
          </Link>
        ))}
        {term && hits.length === 0 && <p className="mut" style={{ fontSize: 14, padding: '12px 0' }}>Tidak ada hasil untuk “{q}”. Coba nama depan atau kode event.</p>}
      </div>
    </Sheet>
  );
}

/* ---------- Motion helpers ---------- */

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Number that counts up from 0 on first render. Keeps the decimal places and thousands dots of `value`. */
export function CountUp({ value, duration = 900 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (reducedMotion()) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setShown(value * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  // Whole numbers get Indonesian thousands dots (12.500); decimals keep the app's point style (12.4).
  const decimals = (String(value).split('.')[1] ?? '').length;
  return <>{decimals ? shown.toFixed(decimals) : Math.round(shown).toLocaleString('id-ID')}</>;
}

/**
 * Card with two faces that flips in 3D. Tap flips it; a horizontal swipe flips it in the swipe direction,
 * except inside a horizontal carousel, where the swipe scrolls the carousel and only a tap flips.
 * The page swipe ignores it (data-noswipe). Links inside a face still work.
 */
export function FlipCard({ front, back, height, flipped, onFlip, label = 'Balik kartu', style }: { front: ReactNode; back: ReactNode; height: number; flipped?: boolean; onFlip?: (v: boolean) => void; label?: string; style?: CSSProperties }) {
  const [own, setOwn] = useState(false);
  const [turns, setTurns] = useState(0);
  const isBack = flipped ?? own;
  const start = useRef<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [inCarousel, setInCarousel] = useState(false);
  useEffect(() => {
    for (let el = box.current?.parentElement; el; el = el.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(el).overflowX)) { setInCarousel(true); return; }
    }
  }, []);
  const flip = (dir: 1 | -1) => {
    setTurns((t) => t + dir);
    if (flipped === undefined) setOwn((v) => !v);
    onFlip?.(!isBack);
  };
  return (
    <div
      ref={box}
      data-noswipe
      className="flip"
      style={{ ...style, height, touchAction: inCarousel ? 'auto' : 'pan-y' }}
      onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s0 = start.current;
        start.current = null;
        if (!s0) return;
        const dx = e.clientX - s0.x, dy = e.clientY - s0.y;
        if (!inCarousel && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) flip(dx > 0 ? 1 : -1);
        else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && !(e.target as HTMLElement).closest('a, button')) flip(1);
      }}
    >
      <div className="flip-inner" style={{ transform: `rotateY(${turns * 180}deg)` }}>
        <div className="flip-face" aria-hidden={isBack}>{front}</div>
        <div className="flip-face flip-back" aria-hidden={!isBack}>{back}</div>
      </div>
      <button type="button" className="flip-btn" aria-label={label} onClick={() => flip(1)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5" /></svg>
      </button>
    </div>
  );
}

/** Hero card that tilts toward the finger or pointer and catches a moving glare. */
export function Tilt({ children, max = 8, className, style }: { children: ReactNode; max?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: RPointerEvent) => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    el.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
  };
  const reset = () => { if (ref.current) ref.current.style.transform = ''; };
  return (
    <div ref={ref} className={'tilt ' + (className ?? '')} style={style} onPointerMove={move} onPointerLeave={reset} onPointerUp={reset} onPointerCancel={reset}>
      {children}
    </div>
  );
}
