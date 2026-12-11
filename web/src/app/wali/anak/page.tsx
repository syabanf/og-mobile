'use client';

import { useState } from 'react';
import { Avatar, BackLink, CountUp, Go, Screen } from '@/components/ui';
import { BADGE_CATS, BADGE_TOTAL, BADGES, detail, TIERS, type BadgeCat } from '@/lib/data';
import { useStore } from '@/lib/store';
import { Bar, Initials, SectionHead, SNAP, SNAP_ITEM } from '../_parts';

const GLASS: React.CSSProperties = { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.13)', backdropFilter: 'blur(18px) saturate(150%)', WebkitBackdropFilter: 'blur(18px) saturate(150%)' };
const PIP_OFF = 'rgba(255,255,255,0.15)';

const GLYPH: Record<BadgeCat, React.ReactNode> = {
  ring: <path d="M3 6h18M6 6l2 10h8l2-10M9 16l-1 6M15 16l1 6M12 16v6" />,
  shot: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  pass: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  def: <path d="M7 12V5a1.5 1.5 0 0 1 3 0v6M10 11V3.5a1.5 1.5 0 0 1 3 0V11M13 11V4.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v5a8 8 0 0 1-8 8 7 7 0 0 1-6-3.5L3 14a1.5 1.5 0 0 1 2.5-1.5L7 14" />,
  reb: <><circle cx="12" cy="6" r="4" /><path d="M12 10v12M7 17l5 5 5-5" /></>,
  train: <path d="M12 2l3 6 6.5 1-4.7 4.6 1.1 6.4L12 17l-5.9 3 1.1-6.4L2.5 9 9 8z" />
};

/** How far each nearly-upgraded badge is toward its next tier (0..1). */
const NEAR: [string, number][] = [['ft', 71 / 75], ['pm', 4 / 5], ['paint', 21 / 30], ['rl', 5 / 10]];

const TEAM: [string, number][] = [['Gilang Ramadhan', 11], ['Yoga Saputra', 8], ['Bima Santoso', 7], ['Kevin Halim', 5]];

/** Player detail id from a full name (first name, lower case). */
const playerId = (name: string) => name.split(' ')[0].toLowerCase();

export default function WaliAnak() {
  const { state } = useStore();
  const [cat, setCat] = useState<BadgeCat | 'semua'>('semua');
  const [tier, setTier] = useState<number | null>(null);

  const items = BADGES.map((b) => ({ ...b, tier: state.badges.includes(b.id) ? b.tier : 0 }));
  const tierCount = (t: number) => items.filter((b) => b.tier === t).length;
  const chips: [BadgeCat | 'semua', string][] = [['semua', 'Semua'], ...BADGE_CATS];
  const groups = BADGE_CATS.filter(([key]) => cat === 'semua' || cat === key).map(([key, label]) => {
    const rows = items.filter((b) => b.cat === key && (tier === null || b.tier === tier)).sort((x, y) => y.tier - x.tier);
    return { key, label, count: `${rows.filter((b) => b.tier).length}/${rows.length}`, rows };
  });

  const recent = [
    ...(state.badges.includes('vision') ? [{ id: 'vision', name: 'Baca Permainan', tier: 1, why: 'Diberikan Coach Dimas lewat asesmen', when: 'Baru' }] : []),
    { id: 'me', name: 'Mata Elang', tier: 3, why: 'Naik ke Emas di Laga 4 vs Rajawali Utara', when: '12 Des' },
    { id: 'rl', name: 'Rajin Latih', tier: 2, why: '5 sesi kelas berturut-turut tanpa absen', when: '05 Des' },
    { id: 'tc', name: 'Tangan Cepat', tier: 3, why: '4 steal di Laga 2 vs Banteng Barat', when: '29 Nov' }
  ];
  const near = NEAR.map(([id, value]) => {
    const b = BADGES.find((x) => x.id === id)!;
    const tier = state.badges.includes(id) ? b.tier : 0;
    return { ...b, tier, value, next: TIERS[Math.min(3, tier + 1)] };
  });
  const board = [...TEAM, ['Raka Pratama', state.badges.length] as [string, number]].sort((a, b) => b[1] - a[1]);

  return (
    <Screen role="wali" tab="/wali/perkembangan" dark>
      <div className="row">
        <BackLink href="/wali/perkembangan" label="Kembali ke perkembangan" />
        <div className="grow">
          <span className="lbl">Koleksi Raka</span>
          <h1 style={{ fontSize: 30, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Badge</h1>
        </div>
        <a href="#koleksi" aria-label={`${state.badges.length} dari ${BADGE_TOTAL} badge terbuka, lihat koleksi`} style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}><CountUp value={state.badges.length} /><span style={{ fontSize: 16, color: '#A8A19A' }}>/{BADGE_TOTAL}</span></div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#A8A19A' }}>TERBUKA</div>
        </a>
      </div>

      <div className="grid3">
        {[3, 2, 1].map((t) => {
          const [name, color] = TIERS[t];
          return (
            <button key={t} type="button" aria-pressed={tier === t} onClick={() => setTier(tier === t ? null : t)} style={{ ...GLASS, borderRadius: 16, padding: '10px 12px', borderColor: tier === t ? color : 'rgba(255,255,255,0.14)', textAlign: 'left', color: '#ffffff', font: 'inherit', cursor: 'pointer' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />{name}
              </div>
              <div style={{ fontSize: 24, fontWeight: 700 }}><CountUp value={tierCount(t)} /></div>
            </button>
          );
        })}
      </div>

      <SectionHead label="Pencapaian terbaru" />
      <ol style={{ ...GLASS, borderRadius: 20, padding: '6px 16px', listStyle: 'none', margin: 0 }}>
        {recent.map((r, i) => {
          const [tierName, tc] = TIERS[r.tier];
          return (
            <li key={r.name} style={{ display: 'flex', gap: 12, padding: '10px 0', position: 'relative' }}>
              <span aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none', width: 12 }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: tc, marginTop: 3 }} />
                {i < recent.length - 1 && <span style={{ flex: 1, width: 2, background: 'rgba(255,255,255,0.14)', marginTop: 4, marginBottom: -14 }} />}
              </span>
              <Go href={detail('badge', r.id)} className="grow">
                <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}>
                  <b style={{ fontWeight: 600 }}>{r.name} <span style={{ color: tc, fontSize: 12 }}>{tierName}</span></b>
                  <span style={{ fontSize: 12, color: '#A8A19A', flex: 'none' }}>{r.when}</span>
                </span>
                <span style={{ display: 'block', fontSize: 12.5, color: '#CFC8C0' }}>{r.why}</span>
              </Go>
            </li>
          );
        })}
      </ol>

      <SectionHead label="Hampir naik tingkat" />
      <div className="hscroll" style={{ gap: 10, ...SNAP }}>
        {near.map((b) => (
          <Go key={b.id} href={detail('badge', b.id)} style={{ ...GLASS, ...SNAP_ITEM, flex: 'none', width: 168, borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: b.next[1] }}>Menuju {b.next[0]}</span>
            <b style={{ fontSize: 15, fontWeight: 600, textTransform: 'uppercase', lineHeight: 1.15 }}>{b.name}</b>
            <Bar value={b.value} color={b.next[1]} track={PIP_OFF} label={`${b.name}: ${Math.round(b.value * 100)}% menuju ${b.next[0]}`} />
            <span style={{ fontSize: 12, color: '#A8A19A' }}>{b.progress}</span>
          </Go>
        ))}
      </div>

      <div id="koleksi" className="hscroll" role="group" aria-label="Kategori badge" style={{ scrollMarginTop: 24 }}>
        {chips.map(([key, label]) => (
          <button key={key} type="button" className={'chip' + (key === cat ? ' on' : '')} aria-pressed={key === cat} onClick={() => setCat(key)} style={{ flex: 'none' }}>
            {label}
          </button>
        ))}
      </div>

      {tier !== null && (
        <button type="button" className="chip on" onClick={() => setTier(null)} style={{ alignSelf: 'flex-start' }}>Tingkat {TIERS[tier][0]} · hapus saringan ✕</button>
      )}
      {groups.filter((g) => g.rows.length).map((g) => (
        <section key={g.key} style={{ display: 'flex', flexDirection: 'column', gap: 8 }} aria-label={g.label}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="lbl" style={{ letterSpacing: '0.14em' }}>{g.label}</span>
            <span style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.14)' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#A8A19A' }}>{g.count}</span>
          </div>
          {g.rows.map((b) => {
            const [tierName, tc] = TIERS[b.tier];
            return (
              <Go key={b.id} href={detail('badge', b.id)} style={{ ...GLASS, display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', borderRadius: 18, opacity: b.tier ? 1 : 0.62 }}>
                <svg width="52" height="58" viewBox="0 0 52 58" role="img" aria-label={`Badge ${b.name}, ${tierName}`} style={{ flex: 'none', color: tc }}>
                  <path d="M26 2L49 11v20c0 13-10 22-23 25C13 53 3 44 3 31V11z" fill="#1E1B18" stroke="currentColor" strokeWidth="2.5" />
                  <path d="M26 8L43 15v15c0 9.5-7 16.5-17 19-10-2.5-17-9.5-17-19V15z" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
                  <g transform="translate(14 15)" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{GLYPH[b.cat]}</g>
                </svg>
                <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{b.name}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: tc }}>{tierName}</span>
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.3, color: '#CFC8C0' }}>{b.desc}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      {[1, 2, 3].map((n) => <span key={n} style={{ width: 14, height: 4, borderRadius: 2, background: b.tier >= n ? tc : PIP_OFF }} />)}
                    </div>
                    <span style={{ fontSize: 11.5, fontWeight: 600, color: '#A8A19A' }}>{b.progress}</span>
                  </div>
                </div>
              </Go>
            );
          })}
        </section>
      ))}

      <div style={{ borderRadius: 18, padding: 14, border: '1px dashed rgba(255,255,255,0.25)', textAlign: 'center', fontSize: 13, color: '#A8A19A' }}>
        {BADGE_TOTAL - BADGES.length} badge rahasia lagi. Terbuka dari aksi di lapangan dan di kelas.
      </div>

      <SectionHead label="Peringkat badge U15 Garuda Muda" href={detail('player', 'raka')} more="PROFIL RAKA ↗" />
      <ol style={{ ...GLASS, borderRadius: 20, padding: '6px 16px', listStyle: 'none', margin: 0 }}>
        {board.map(([name, n], i) => {
          const raka = name === 'Raka Pratama';
          return (
            <li key={name} className={i ? 'divider' : undefined}>
              <Go href={detail('player', playerId(name))} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
              <span className="num" style={{ width: 18, fontSize: 14, fontWeight: 600, color: i === 0 ? '#E3B341' : '#A8A19A' }}>{i + 1}</span>
              {raka ? <Avatar src="/img/av-raka.jpg" alt="Raka Pratama" size={36} /> : <Initials name={name} size={36} />}
              <span className="grow" style={{ fontSize: 14, fontWeight: 600, color: raka ? '#F29A74' : undefined }}>{raka ? 'Raka (anak Ibu)' : name}</span>
              <span className="num" style={{ fontSize: 15, fontWeight: 600 }}>{n}</span>
              </Go>
            </li>
          );
        })}
      </ol>
    </Screen>
  );
}
