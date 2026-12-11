import { Go } from '@/components/ui';
import type { CSSProperties, ReactNode } from 'react';

const MORE: CSSProperties = { fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', padding: '8px 0', background: 'none', border: 0, color: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap' };

/** Section header: label on the left, a small "LIHAT SEMUA ↗" link or button on the right. */
export function SectionHead({ label, href, onClick, more = 'LIHAT SEMUA ↗' }: { label: ReactNode; href?: string; onClick?: () => void; more?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: -8 }}>
      <h2 className="lbl">{label}</h2>
      {href && <Go href={href} style={MORE}>{more}</Go>}
      {!href && onClick && <button type="button" onClick={onClick} style={MORE}>{more}</button>}
    </div>
  );
}

/** Round initials avatar for people without a photo. */
export function Initials({ name, size = 36, bg = '#57524D' }: { name: string; size?: number; bg?: string }) {
  const text = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', background: bg, color: '#ffffff', fontSize: size * 0.34, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      {text}
    </span>
  );
}

/** Thin horizontal progress bar; `value` is 0..1. */
export function Bar({ value, color = '#111111', track = 'rgba(17,17,17,0.08)', label, height = 6 }: { value: number; color?: string; track?: string; label?: string; height?: number }) {
  return (
    <div role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ height, borderRadius: height / 2, background: track }}>
      <div className="grow-x" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height, borderRadius: height / 2, background: color }} />
    </div>
  );
}

/** Photo with a dark gradient overlay; children sit on top, aligned to the bottom. */
export function Photo({ src, alt, height, position = 'center', children }: { src: string; alt: string; height: number; position?: string; children?: ReactNode }) {
  return (
    <div style={{ position: 'relative', height, overflow: 'hidden', color: '#ffffff' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local demo photo */}
      <img src={src} alt={alt} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: position }} />
      <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,15,13,0.05) 30%, rgba(17,15,13,0.85))' }} />
      {children && <div style={{ position: 'absolute', left: 12, right: 12, bottom: 10, display: 'flex', flexDirection: 'column', gap: 2 }}>{children}</div>}
    </div>
  );
}

/** Expandable FAQ row built on <details>. */
export function Faq({ q, children, first }: { q: string; children: ReactNode; first?: boolean }) {
  return (
    <details style={{ padding: '12px 0', borderTop: first ? 0 : '1px solid rgba(17,17,17,0.08)' }}>
      <summary style={{ cursor: 'pointer', fontSize: 14, fontWeight: 600, listStyle: 'none', display: 'flex', justifyContent: 'space-between', gap: 10 }}>
        {q}<span aria-hidden="true" style={{ color: '#C94417' }}>+</span>
      </summary>
      <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 8 }}>{children}</p>
    </details>
  );
}
