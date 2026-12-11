'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStore } from '@/lib/store';

const SLIDES = [
  { img: '/img/player.jpg', pos: '55% 20%', alt: 'Pemain muda memegang bola basket', title: 'Main di liga resmi', tag: 'Daftar sekali, tercatat selamanya.', body: 'Ikut trial dan kompetisi OBL dari HP. Wali memberi izin lewat akun OG-nya.' },
  { img: '/img/game.jpg', pos: '50% 40%', alt: 'Laga basket di gedung olahraga', title: 'Statistik dari scorer resmi', tag: 'Setiap poin masuk paspormu.', body: 'Poin, assist dan rebound tercatat tiap laga. Coach memberi feedback, kamu dan walimu membacanya.' },
  { img: '/img/gym.jpg', pos: '50% 50%', alt: 'GOR tempat latihan', title: 'Latihan jadi XP', tag: 'Badge, kelas, voucher.', body: 'Hadir di kelas dan raih badge. XP ditukar dengan produk mitra OBL.' }
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const { update } = useStore();
  const router = useRouter();
  const finish = () => { update((d) => { d.onboarded = true; }); router.push('/'); };
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;

  return (
    <div className="phone dark" style={{ background: '#0E0D0C' }}>
      {SLIDES.map((x, k) => (
        // eslint-disable-next-line @next/next/no-img-element -- full-bleed cross-fading slides
        <img key={x.img} src={x.img} alt={k === i ? x.alt : ''} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: x.pos, opacity: k === i ? 1 : 0, transition: 'opacity .4s' }} />
      ))}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,13,12,0.55) 0%, rgba(14,13,12,0.1) 30%, rgba(14,13,12,0.85) 62%, #0E0D0C 80%)' }} />
      <svg width="390" height="300" viewBox="0 0 390 300" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 330 }}>
        <path d="M300 0L340 0L220 260L190 260Z" fill="#E5582B" opacity="0.7" />
        <path d="M350 40L370 40L280 270L262 270Z" fill="#E5582B" opacity="0.45" />
      </svg>

      <main className="screen notab" style={{ minHeight: '100dvh', gap: 0 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#E5582B', color: '#111', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>OG</div>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '0.04em' }}>OURGAMES</span>
          </div>
          <button type="button" onClick={finish} style={{ background: 'none', border: 0, color: '#fff', fontSize: 13, fontWeight: 600, letterSpacing: '0.1em', padding: '10px 4px', cursor: 'pointer' }}>LEWATI</button>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="num" style={{ fontSize: 12, color: '#F29A74' }}>0{i + 1} / 03</span>
          <h1 style={{ fontSize: 40, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>{s.title}</h1>
          <p style={{ fontSize: 17, fontStyle: 'italic', fontWeight: 600, color: '#F29A74' }}>{s.tag}</p>
          <p style={{ fontSize: 14, lineHeight: 1.5, color: '#CFC8C0', maxWidth: 320 }}>{s.body}</p>
          <div className="row" style={{ gap: 6, margin: '8px 0 20px' }}>
            {SLIDES.map((_, k) => (
              <button key={k} type="button" onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} aria-current={k === i} style={{ width: k === i ? 28 : 10, height: 6, borderRadius: 3, border: 0, padding: 0, cursor: 'pointer', background: k === i ? '#E5582B' : 'rgba(255,255,255,0.3)' }} />
            ))}
          </div>
        </div>

        {last ? (
          <Link href="/" onClick={() => update((d) => { d.onboarded = true; })} style={{ height: 64, borderRadius: 32, background: '#E5582B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, letterSpacing: '0.12em' }}>MULAI DENGAN AKUN OG ↗</Link>
        ) : (
          <button type="button" onClick={() => setI(i + 1)} className="glass-dark" style={{ height: 64, borderRadius: 32, display: 'flex', alignItems: 'center', padding: '0 22px 0 8px', gap: 14, color: '#fff', cursor: 'pointer' }}>
            <span className="knob" style={{ width: 48, height: 48, borderRadius: '50%', background: '#E5582B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>
            </span>
            <span className="grow" style={{ textAlign: 'left', fontSize: 14, fontWeight: 600, letterSpacing: '0.12em' }}>LANJUT</span>
            <span style={{ fontSize: 18, color: '#F29A74' }}>›››</span>
          </button>
        )}
      </main>
    </div>
  );
}
