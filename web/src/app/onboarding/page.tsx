'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChromeWord, GlassOrb, useBoxSize } from '@/components/Liquid';
import { Icon } from '@/components/ui';
import { useStore } from '@/lib/store';

/** Stickers sit at fractions of the screen size, around and above the orb. */
type Sticker = { x: number; y: number; r: number } & ({ photo: string; round?: boolean } | { say: string } | { tag: string } | { icon: string; tone: 'orange' | 'dark' | 'white' });

const SLIDES: { pre: string; old: string; now: string; body: string; stickers: Sticker[] }[] = [
  {
    pre: 'Main di', old: 'lapangan kompleks', now: 'liga resmi OBL', body: 'Daftar trial dari HP. Wali memberi izin lewat akun OG-nya.',
    stickers: [
      { photo: '/img/player.jpg', x: 0.22, y: 0.15, r: -8 }, { say: 'Ayo trial!', x: 0.7, y: 0.1, r: 6 }, { icon: 'ball', tone: 'orange', x: 0.5, y: 0.2, r: 0 },
      { photo: '/img/av-raka.jpg', round: true, x: 0.82, y: 0.25, r: 8 }, { say: 'Izin wali ✓', x: 0.2, y: 0.3, r: -5 }, { tag: 'Rp0', x: 0.62, y: 0.31, r: -7 },
      { icon: 'whistle', tone: 'white', x: 0.4, y: 0.09, r: -14 }, { icon: 'shield', tone: 'dark', x: 0.9, y: 0.14, r: 12 }, { say: 'U15 Jakarta', x: 0.47, y: 0.34, r: 3 }
    ]
  },
  {
    pre: 'Setiap poin', old: 'terlupakan', now: 'masuk paspormu', body: 'Scorer resmi mencatat poin, assist dan rebound tiap laga. Coach memberi feedback.',
    stickers: [
      { photo: '/img/game.jpg', x: 0.7, y: 0.15, r: 7 }, { say: '16 PTS', x: 0.2, y: 0.12, r: -6 }, { icon: 'trophy', tone: 'orange', x: 0.45, y: 0.21, r: -4 },
      { tag: 'MVP', x: 0.86, y: 0.28, r: 10 }, { photo: '/img/av-satya.jpg', round: true, x: 0.16, y: 0.27, r: -9 }, { say: '7 AST', x: 0.5, y: 0.08, r: 5 },
      { icon: 'chart', tone: 'white', x: 0.66, y: 0.32, r: 8 }, { icon: 'star', tone: 'dark', x: 0.31, y: 0.34, r: -10 }, { say: 'Laga 4', x: 0.84, y: 0.12, r: -4 }
    ]
  },
  {
    pre: 'Latihan', old: 'sekadar capek', now: 'jadi XP', body: 'Hadir di kelas, raih badge, lalu tukar XP dengan produk mitra OBL.',
    stickers: [
      { tag: '+120 XP', x: 0.27, y: 0.12, r: -7 }, { photo: '/img/gym.jpg', x: 0.72, y: 0.16, r: 6 }, { icon: 'star', tone: 'orange', x: 0.48, y: 0.23, r: 8 },
      { say: 'Badge baru!', x: 0.22, y: 0.27, r: 5 }, { photo: '/img/av-dimas.jpg', round: true, x: 0.86, y: 0.3, r: -8 }, { icon: 'box', tone: 'white', x: 0.6, y: 0.33, r: -6 },
      { say: 'Hadir 3/4', x: 0.52, y: 0.08, r: -3 }, { icon: 'qr', tone: 'dark', x: 0.12, y: 0.16, r: 11 }, { tag: 'Voucher', x: 0.35, y: 0.35, r: 4 }
    ]
  }
];

type Stage = 'intro' | 'open' | 'done';

function Backdrop({ dim }: { dim: boolean }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed backdrop, copied into the orb's lens */}
      <img src="/img/gym.jpg" alt="" className="ob-bg" />
      <span className="ob-shade" style={{ opacity: dim ? 1 : 0.72 }} />
    </>
  );
}

function StickerFace({ s }: { s: Sticker }) {
  if ('photo' in s) return <span className={`st-photo${s.round ? ' round' : ''}`} style={{ backgroundImage: `url(${s.photo})` }} />;
  if ('say' in s) return <span className="st-say">{s.say}</span>;
  if ('tag' in s) return <span className="st-tag">{s.tag}</span>;
  return <span className={`st-icon ${s.tone}`}><Icon name={s.icon} size={24} /></span>;
}

export default function Onboarding() {
  const { update } = useStore();
  const router = useRouter();
  const [box, { w, h }] = useBoxSize<HTMLDivElement>();
  const [stage, setStage] = useState<Stage>('intro');
  const [i, setI] = useState(0);
  const [burst, setBurst] = useState(false);
  const [lift, setLift] = useState(0);
  const press = useRef<{ x: number; y: number } | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };

  const enter = () => {
    if (stage !== 'intro') return;
    setLift(0);
    setStage('open');
    later(620, () => setBurst(true));
  };
  const show = (n: number) => {
    if (n === i || n < 0 || n >= SLIDES.length) return;
    setBurst(false);
    later(380, () => { setI(n); setBurst(true); });
  };
  const finish = () => {
    update((d) => { d.onboarded = true; });
    setBurst(false);
    setStage('done');
    later(720, () => router.replace('/'));
  };
  const last = i === SLIDES.length - 1;
  const next = () => (last ? finish() : show(i + 1));

  const down = (e: PointerEvent) => { press.current = { x: e.clientX, y: e.clientY }; };
  const move = (e: PointerEvent) => { if (press.current && stage === 'intro') setLift(Math.min(0, e.clientY - press.current.y) * 0.6); };
  const up = (e: PointerEvent) => {
    if (!press.current) return;
    const dx = e.clientX - press.current.x, dy = e.clientY - press.current.y;
    press.current = null;
    if (stage === 'intro') { if (dy < -70) enter(); else setLift(0); }
    else if (stage === 'open' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1));
  };

  const orbY = h * 0.42;
  const r = stage === 'intro' ? w * 0.74 : stage === 'open' ? 42 : Math.hypot(w, h);
  const cy = stage === 'intro' ? h + r * 0.38 + lift : orbY;
  const s = SLIDES[i];

  return (
    <div
      ref={box}
      className={`phone dark ob ${stage}${lift ? ' dragging' : ''}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { press.current = null; setLift(0); }}
      onWheel={(e) => { if (e.deltaY > 30) enter(); }}
    >
      <Backdrop dim={stage !== 'intro'} />

      {stage !== 'intro' && s.stickers.map((st, n) => {
        const [x, y, rot, k] = burst ? [st.x * w, st.y * h, st.r, 1] : [w / 2, orbY, 0, 0.15];
        return (
          <span key={`${i}-${n}`} className="st" aria-hidden="true" style={{
            transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rot}deg) scale(${k})`,
            opacity: burst ? 1 : 0,
            transitionDelay: `${burst ? n * 45 : (s.stickers.length - n) * 15}ms`,
            transitionDuration: burst ? '.85s' : '.36s',
            transitionTimingFunction: burst ? 'cubic-bezier(.18,1.35,.4,1)' : 'cubic-bezier(.6,0,.9,.4)'
          }}>
            <span className="st-float" style={{ animationDelay: `${n * -0.7}s` }}><StickerFace s={st} /></span>
          </span>
        );
      })}

      <GlassOrb
        r={r} at={{ x: w / 2 - r, y: cy - r }} stage={{ w, h }} backdrop={<Backdrop dim={stage !== 'intro'} />}
        className="move" onClick={stage === 'intro' ? enter : stage === 'open' ? next : finish} label={stage === 'intro' ? 'Masuk' : last ? 'Mulai dengan akun OG' : 'Slide berikutnya'}
      >
        {stage === 'open' && <svg className="orb-plus" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>}
      </GlassOrb>

      <div className="ob-ui">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 8 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: '#E5582B', color: '#111', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>OG</div>
            <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '0.04em' }}>OURGAMES</span>
          </div>
          {stage !== 'done' && <button type="button" className="ob-skip" onClick={finish}>LEWATI</button>}
        </div>

        <div className="ob-word">
          <h1 className="sr-only">OurGames, Our Basketball League</h1>
          <ChromeWord out={stage !== 'intro'} lines={[{ text: 'OUR', size: 104 }, { text: 'GAMES', size: 104, tone: 'ember' }]} />
        </div>

        {stage === 'intro' && (
          <button type="button" className="ob-hint" onClick={enter}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Geser ke atas untuk masuk
          </button>
        )}

        {stage === 'open' && (
          <div className="ob-foot">
            <div key={i} className="ob-copy" aria-live="polite">
              <h2>{s.pre}<br /><s>{s.old}</s> <span className="ob-now">{s.now}</span></h2>
              <p>{s.body}</p>
            </div>
            <div className="row" style={{ gap: 6, justifyContent: 'center' }}>
              {SLIDES.map((_, k) => (
                <button key={k} type="button" onClick={() => show(k)} aria-label={`Slide ${k + 1}`} aria-current={k === i} className={`ob-dot${k === i ? ' on' : ''}`} />
              ))}
            </div>
            <button type="button" onClick={next} className={`ob-cta${last ? ' go' : ''}`}>{last ? 'Mulai dengan akun OG' : 'Lanjut'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
