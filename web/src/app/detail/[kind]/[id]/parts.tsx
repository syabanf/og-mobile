'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { Go, Icon, KV, NAV, Screen, Sheet } from '@/components/ui';
import { useStore, type Activity, type Role } from '@/lib/store';
import { CLASSES, detail } from '@/lib/data';

/** Where the back arrow goes for each kind, per role. Falls back to the role's home, then '/'. */
const PARENT: Record<string, Partial<Record<Role, string>>> = {
  event: { player: '/player/kompetisi', admin: '/admin/event', wali: '/wali' },
  game: { player: '/player/statistik', coach: '/coach/game', wali: '/wali/perkembangan', klub: '/klub/liga' },
  training: { player: '/player/riwayat', coach: '/coach/training', wali: '/wali/perkembangan' },
  badge: { player: '/player/badge', wali: '/wali/anak', coach: '/coach/asesmen' },
  coach: { wali: '/wali/kelas', klub: '/klub/coach', coach: '/coach', player: '/player' },
  class: { wali: '/wali/kelas', coach: '/coach/training', player: '/player' },
  product: { player: '/player/wallet', tenant: '/tenant/katalog' },
  consent: { wali: '/wali/izin', coach: '/coach/pemain', player: '/player' },
  bill: { wali: '/wali' },
  redemption: { player: '/player/wallet', tenant: '/tenant/tukar' },
  registration: { player: '/player', admin: '/admin/pendaftaran', wali: '/wali/izin' },
  player: { coach: '/coach/pemain', klub: '/klub/skuad', wali: '/wali/anak', player: '/player/paspor' },
  person: { wali: '/akun', klub: '/klub', coach: '/coach', admin: '/admin/pendaftaran' }
};

export function parentFor(kind: string, role: Role | null) {
  if (!role) return '/';
  return PARENT[kind]?.[role] ?? NAV[role][0][2];
}

/** The tab to light up: the nav href that the parent path falls under. */
function tabFor(role: Role | null, parent: string) {
  if (!role) return undefined;
  return NAV[role].reduce((best, [, , href]) => (parent === href || parent.startsWith(href + '/')) && href.length > best.length ? href : best, '') || undefined;
}

/** Detail page frame: label and one h1 (the floating top bar owns back navigation), then the sections. */
export function Shell({ kind, lbl, title, dark, children }: { kind: string; lbl: string; title: string; dark?: boolean; children: ReactNode }) {
  const { state } = useStore();
  const parent = parentFor(kind, state.role);
  return (
    <Screen role={state.role ?? undefined} tab={tabFor(state.role, parent)} dark={dark}>
      <div>
        <span className="lbl">{lbl}</span>
        <h1 style={{ fontSize: title.length > 26 ? 21 : 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.05, overflowWrap: 'anywhere' }}>{title}</h1>
      </div>
      {children}
    </Screen>
  );
}

export function Missing({ kind }: { kind: string }) {
  const { state } = useStore();
  return (
    <Shell kind={kind} lbl="Detail" title="Tidak ditemukan">
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
        <Icon name="doc" size={28} />
        <b style={{ fontSize: 18 }}>Data tidak ditemukan</b>
        <p className="mut" style={{ fontSize: 14 }}>Data ini mungkin sudah dihapus, kodenya salah ketik, atau berasal dari sesi demo lain yang sudah di-reset.</p>
        <Go href={parentFor(kind, state.role)} className="btn ink-btn center" style={{ alignSelf: 'stretch' }}>Kembali</Go>
      </div>
    </Shell>
  );
}

/** Photo hero with a dark gradient and content laid over the bottom. */
export function Hero({ img, alt, pos = 'center', children, height = 220 }: { img: string; alt: string; pos?: string; children: ReactNode; height?: number }) {
  return (
    <div style={{ position: 'relative', borderRadius: 24, overflow: 'hidden', minHeight: height, color: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local demo photo */}
      <img src={img} alt={alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos }} />
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,15,13,0.05) 20%, rgba(17,15,13,0.88) 100%)' }} />
      <div style={{ position: 'relative', padding: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
    </div>
  );
}

export function Section({ title, children, ink, id }: { title: string; children: ReactNode; ink?: boolean; id?: string }) {
  return (
    <section id={id} style={{ display: 'flex', flexDirection: 'column', gap: 8, scrollMarginTop: 24 }}>
      <h2 className="lbl" style={{ marginTop: 4 }}>{title}</h2>
      <div className={ink ? 'ink' : 'card'} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>
    </section>
  );
}

/** Label/value rows, e.g. invoice lines or form data. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl style={{ margin: 0, display: 'flex', flexDirection: 'column' }}>
      {rows.map(([k, v], i) => (
        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
          <dt className="mut" style={{ fontSize: 13 }}>{k}</dt>
          <dd style={{ margin: 0, fontSize: 14, fontWeight: 600, textAlign: 'right', overflowWrap: 'anywhere' }}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bar({ value, color = '#C94417', label }: { value: number; color?: string; label: string }) {
  return (
    <span role="img" aria-label={label} style={{ display: 'block', height: 8, borderRadius: 4, background: 'rgba(17,17,17,0.08)', overflow: 'hidden' }}>
      <span className="grow-x" style={{ display: 'block', height: '100%', width: `${Math.min(100, value)}%`, borderRadius: 4, background: color }} />
    </span>
  );
}

export function Initials({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.34, fontWeight: 700, background: '#C94417', color: '#ffffff' }}>
      {name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
    </span>
  );
}

/** Tappable list row that drills into another detail page. */
export function GoRow({ href, children, first }: { href: string; children: ReactNode; first?: boolean }) {
  return (
    <Go href={href} className="row" style={{ padding: '10px 0', borderTop: first ? undefined : '1px solid rgba(17,17,17,0.08)' }}>
      {children}
      <Icon name="chevron" size={18} />
    </Go>
  );
}

/** Five-step track (registration status). */
export function Track({ steps, step }: { steps: string[]; step: number }) {
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {steps.map((s, i) => {
        const done = i < step;
        return (
          <li key={s} className="row" style={{ gap: 10 }}>
            <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? '#1E6B3A' : 'rgba(17,17,17,0.08)', color: done ? '#ffffff' : '#57524D', fontSize: 12, fontWeight: 700 }}>
              {done ? <Icon name="check" size={14} stroke={3} /> : i + 1}
            </span>
            <span style={{ fontSize: 14, fontWeight: done ? 600 : 500, color: done ? '#111111' : '#57524D' }}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

export const BIG: CSSProperties = { fontSize: 28, fontWeight: 700, lineHeight: 1 };

/** Stat key to the player metric breakdown page. */
export const METRIC: Record<string, string> = { PTS: 'poin', AST: 'assist', REB: 'rebound', FG: 'fg', '3PT': 'fg', Rebound: 'rebound', Assist: 'assist', Turnover: 'assist', SKOR: 'skor' };
export const metricHref = (k: string) => `/player/statistik/${METRIC[k] ?? 'skor'}`;

/** A row or button that opens a contact sheet. Calling or chatting happens outside the app, so the sheet shows the contact first. */
export function ContactSheet({ name, role, phone, email, children, className, style }: { name: string; role: string; phone: string; email?: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  const { notify } = useStore();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" className={className} style={{ fontFamily: 'inherit', cursor: 'pointer', ...style }} onClick={() => setOpen(true)}>{children}</button>
      <Sheet open={open} onClose={close} title={`Hubungi ${name}`}
        actions={<>
          <button type="button" className="btn center" onClick={() => { notify(`Chat dengan ${name} dibuka di WhatsApp.`); close(); }}>Chat lewat WhatsApp</button>
          <button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>
        </>}>
        <KV k="Nama" v={name} />
        <KV k="Peran" v={role} />
        <KV k="Nomor HP" v={phone} />
        {email && <KV k="Email" v={email} />}
        <span className="mut" style={{ fontSize: 12 }}>Nomor disamarkan sampai kamu membuka chat. Jam balas biasanya 08.00 sampai 20.00.</span>
      </Sheet>
    </>
  );
}

/** Reset button look for a full-width tappable row. */
export const ROW_BTN: CSSProperties = { width: '100%', background: 'none', border: 0, padding: '10px 0', color: 'inherit', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 };

/** Inline link for a value that names an entity (inside Facts or text). */
export function Ent({ href, children }: { href: string; children: ReactNode }) {
  return <Go href={href} style={{ color: '#A3350F', textDecoration: 'underline', textUnderlineOffset: 3 }}>{children}</Go>;
}

/** Who a consent or message comes from, as a page. */
export const fromHref = (from: string) => (from === 'Coach Dimas' ? detail('coach', 'dimas') : from === 'Garuda Muda BC' ? detail('person', 'andi') : detail('person', 'rizky'));
/** Person id from a full name: first name in lowercase. */
export const personId = (name: string) => name.split(' ')[0].toLowerCase();

/** Where an activity line leads: the record it mentions, else the screen for that kind of action. */
export function activityHref(a: Activity): string {
  const reg = a.text.match(/REG-[A-Z0-9]{4}/);
  if (reg) return detail('registration', reg[0]);
  const code = a.text.match(/OG-[A-Z0-9]{5}/);
  if (code) return detail('redemption', code[0]);
  const laga = a.text.match(/Laga ([1-4])/);
  if (laga) return detail('game', 'g' + laga[1]);
  if (/absensi/i.test(a.text)) return detail('training', 0);
  if (/kontrak/i.test(a.text)) return detail('coach', /Rina/.test(a.text) ? 'rina' : /Yudha/.test(a.text) ? 'yudha' : 'dimas');
  if (/Trial OBL U15/.test(a.text)) return detail('consent', 'trial-raka');
  if (/klinik/i.test(a.text)) return detail('consent', 'clinic-raka');
  if (/waitlist/i.test(a.text)) return detail('class', CLASSES.find((c) => a.text.includes(c.title))?.id ?? 'ball');
  const byRole: Record<Role, string> = { player: '/player', wali: '/wali/izin', coach: '/coach', klub: '/klub', tenant: '/tenant/tukar', admin: '/admin/pendaftaran' };
  return byRole[a.role];
}
