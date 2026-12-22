'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import Ball from '@/components/Ball';
import { ChromeWord, GlassOrb, useBoxSize } from '@/components/Liquid';
import { Icon } from '@/components/ui';
import { useStore, type Role } from '@/lib/store';

const ROLES: { role: Role; href: string; label: string; icon: string; sub?: string }[] = [
  { role: 'player', href: '/player', label: 'Player', icon: 'ball', sub: 'Daftar liga, statistik, badge, XP' },
  { role: 'wali', href: '/wali', label: 'Guardian / Wali', icon: 'shield' },
  { role: 'coach', href: '/coach', label: 'Coach', icon: 'clip' },
  { role: 'klub', href: '/klub', label: 'Club Owner', icon: 'users' },
  { role: 'tenant', href: '/tenant', label: 'Tenant', icon: 'box' },
  { role: 'admin', href: '/admin', label: 'Admin OBL', icon: 'doc' }
];

/** Stripes and glow behind the hero; the glass orb shows a magnified copy. */
function Backdrop() {
  return (
    <>
      <svg width="390" height="420" viewBox="0 0 390 420" aria-hidden="true" style={{ position: 'absolute', top: 40, left: 0 }}>
        <path d="M250 20L300 20L170 300L140 300Z" fill="#E5582B" opacity="0.85" />
        <path d="M318 60L344 60L236 320L214 320Z" fill="#E5582B" opacity="0.55" />
        <path d="M96 120L116 120L60 260L44 260Z" fill="#E5582B" opacity="0.4" />
      </svg>
      <div aria-hidden="true" style={{ position: 'absolute', width: 300, height: 300, left: 45, top: 110, borderRadius: '50%', background: '#E5582B', opacity: 0.35, filter: 'blur(70px)' }} />
    </>
  );
}

const ROLE_CARD: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, height: 60, padding: '0 14px' };
const ROLE_ICON: React.CSSProperties = { width: 36, height: 36, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none', background: 'rgba(255,255,255,0.1)' };

export default function Masuk() {
  const { state, ready, update } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (ready && !state.onboarded) router.replace('/onboarding');
  }, [ready, state.onboarded, router]);

  const pick = (role: Role) => update((d) => { d.role = role; });
  const [first, ...rest] = ROLES;
  const [phone, size] = useBoxSize<HTMLDivElement>();
  const main = useRef<HTMLElement>(null);

  return (
    <div ref={phone} className="phone dark" style={{ background: '#0E0D0C' }}>
      <Backdrop />

      <main ref={main} className="screen notab" style={{ gap: 0, minHeight: '100dvh' }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#E5582B', color: '#111', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>OG</div>
            <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '0.04em' }}>OURGAMES</span>
          </div>
          <span className="num" style={{ fontSize: 11, letterSpacing: '0.08em', color: '#A8A19A' }}>MUSIM PERDANA</span>
        </div>

        <div style={{ height: 272, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 4 }}>
          <GlassOrb r={124} stage={size} stageRef={main} backdrop={<Backdrop />} className="drop"><Ball width={196} /></GlassOrb>
        </div>

        <h1 className="sr-only">Our Basketball League</h1>
        <div style={{ margin: '-14px -20px -10px' }}><ChromeWord lines={[{ text: 'OUR BASKETBALL', size: 40 }, { text: 'LEAGUE', size: 70, tone: 'ember' }]} /></div>
        <p style={{ margin: '10px auto 0', maxWidth: 300, textAlign: 'center', fontSize: 14, lineHeight: 1.45, color: '#CFC8C0' }}>Basket dulu. Satu akun OG untuk pemain, wali, coach, klub dan mitra.</p>
        <Link href="/obl" transitionTypes={['nav-forward']} style={{ margin: '12px auto 0', fontSize: 13, fontWeight: 600, letterSpacing: '0.08em', color: '#F29A74' }}>LIHAT EVENT & ATURAN OBL ↗</Link>

        <div className="row" style={{ justifyContent: 'space-between', margin: '24px 0 10px' }}>
          <span className="lbl">Masuk sebagai</span>
          <span className="num" style={{ fontSize: 11, color: '#A8A19A' }}>6 PERAN</span>
        </div>
        <div className="grid2">
          <Link href={first.href} onClick={() => pick(first.role)} className="accent" style={{ ...ROLE_CARD, gridColumn: 'span 2', borderRadius: 18 }}>
            <span style={{ ...ROLE_ICON, background: 'rgba(255,255,255,0.2)' }}><Icon name={first.icon} size={20} /></span>
            <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{first.label}</b><span style={{ fontSize: 12 }}>{first.sub}</span></span>
            <Icon name="arrow" size={18} />
          </Link>
          {rest.map((r) => (
            <Link key={r.role} href={r.href} onClick={() => pick(r.role)} className="glass-dark" style={ROLE_CARD}>
              <span style={ROLE_ICON}><Icon name={r.icon} size={18} /></span>
              <b style={{ fontSize: 14, lineHeight: 1.1 }}>{r.label}</b>
            </Link>
          ))}
        </div>

        <Link href="/daftar" transitionTypes={['nav-forward']} onClick={() => pick('player')} className="glass-dark" style={{ marginTop: 24, height: 60, borderRadius: 30, display: 'flex', alignItems: 'center', padding: '0 18px 0 6px', gap: 14 }}>
          <span className="knob" style={{ width: 48, height: 48, borderRadius: '50%', background: '#E5582B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
          <span className="grow" style={{ fontSize: 13, fontWeight: 600, letterSpacing: '0.1em' }}>DAFTAR OBL</span>
          <span className="num" style={{ fontSize: 13, fontWeight: 600, color: '#F29A74' }}>Rp0</span>
        </Link>
      </main>
    </div>
  );
}
