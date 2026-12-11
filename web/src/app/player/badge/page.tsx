'use client';

import { useState } from 'react';
import { Avatar, BackLink, FlipCard, Go, Screen, Sheet } from '@/components/ui';
import { BADGES, BADGE_CATS, BADGE_TOTAL, RAKA, TIERS, detail, type BadgeCat } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { BadgeShield } from '../_badge';
import { Bar, Initials, SectionHead } from '../_parts';

const GLASS = { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)', WebkitBackdropFilter: 'blur(18px)', backdropFilter: 'blur(18px)' };

/** Garuda Muda BC U15 teammates and their badge counts this season. */
const TEAMMATES = [
  { id: 'bima', name: 'Bima Santoso', no: 11, n: 11 },
  { id: 'gilang', name: 'Gilang Ramadhan', no: 23, n: 8 },
  { id: 'kevin', name: 'Kevin Halim', no: 3, n: 6 },
  { id: 'yoga', name: 'Yoga Saputra', no: 21, n: 4 }
];

const HOW = [
  { k: 'Laga', v: 'Statistik laga dihitung otomatis setelah wasit menutup box score.', href: '/player/riwayat' },
  { k: 'Kelas', v: 'Absensi Coach Dimas membuka badge Rajin Latih dan Fair Play.', href: detail('badge', 'rl') },
  { k: 'Asesmen', v: 'Coach bisa memberi badge langsung, seperti Baca Permainan.', href: detail('badge', 'vision') }
];

export default function PlayerBadge() {
  const { state } = useStore();
  const actions = useActions();
  const [cat, setCat] = useState<BadgeCat | 'semua'>('semua');
  const [tierFilter, setTierFilter] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const shared = (state.items.playerShares ?? []).length;
  const tierOf = (id: string, tier: number) => (state.badges.includes(id) ? tier : 0);
  const earned = BADGES.map((b) => tierOf(b.id, b.tier));
  const tierCount = (t: number) => earned.filter((x) => x === t).length;
  const close = BADGES.flatMap((b) => {
    const m = b.progress.match(/(\d+)\/(\d+)/);
    if (!m || +m[1] >= +m[2]) return [];
    const now = tierOf(b.id, b.tier);
    return [{ ...b, ratio: +m[1] / +m[2], next: TIERS[Math.min(now + 1, 3)] }];
  }).sort((x, y) => y.ratio - x.ratio).slice(0, 5);
  const board = [...TEAMMATES, { id: 'raka', name: RAKA.name, no: RAKA.no, n: state.badges.length, me: true }].sort((x, y) => y.n - x.n);

  return (
    <Screen role="player" tab="/player/statistik" dark>
      <div className="row">
        <BackLink href="/player/statistik" label="Kembali ke statistik" />
        <div className="grow"><span className="lbl">Koleksi Raka</span><h1 style={{ fontSize: 30, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Badge</h1></div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{state.badges.length}<span style={{ fontSize: 16, color: '#A8A19A' }}>/{BADGE_TOTAL}</span></div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#A8A19A' }}>TERBUKA</div>
        </div>
      </div>

      <div className="grid3">
        {[3, 2, 1].map((t) => (
          <button key={t} type="button" aria-pressed={tierFilter === t} onClick={() => setTierFilter(tierFilter === t ? null : t)}
            style={{ ...GLASS, borderRadius: 16, padding: '10px 12px', textAlign: 'left', color: '#fff', cursor: 'pointer', font: 'inherit', outline: tierFilter === t ? `2px solid ${TIERS[t][1]}` : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: TIERS[t][1] }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: TIERS[t][1] }} />{TIERS[t][0]}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{tierCount(t)}</div>
          </button>
        ))}
      </div>

      <SectionHead label={`Pajangan profil · ${state.featuredBadges.length}/3`} more="ATUR PAJANGAN ↗" href="/player/badge/pajang" />
      <div className="grid3">
        {state.featuredBadges.map((id, i) => {
          const b = BADGES.find((x) => x.id === id);
          if (!b) return null;
          const [tierName, tc] = TIERS[b.tier];
          return (
            <FlipCard key={id} height={168} label={`Balik badge ${b.name}`}
              front={
                <div className={i === 0 ? 'sheen' : undefined} style={{ ...GLASS, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 8, textAlign: 'center' }}>
                  <BadgeShield cat={b.cat} tier={b.tier} name={b.name} size={i === 0 ? 52 : 44} />
                  <span style={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1.15, textTransform: 'uppercase' }}>{b.name}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: tc }}>{tierName}</span>
                </div>
              }
              back={
                <div style={{ ...GLASS, borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 6, padding: 10 }}>
                  <span style={{ fontSize: 11, lineHeight: 1.3, color: '#CFC8C0' }}>{b.desc}</span>
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: tc }}>{b.progress}</span>
                  <Go href={detail('badge', b.id)} style={{ marginTop: 'auto', fontSize: 11, fontWeight: 600 }}>DETAIL ↗</Go>
                </div>
              } />
          );
        })}
        {state.featuredBadges.length < 3 && (
          <Go href="/player/badge/pajang" style={{ ...GLASS, borderRadius: 24, borderStyle: 'dashed', height: 168, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, textAlign: 'center', padding: 8 }}>+ Tambah badge pajangan</Go>
        )}
      </div>
      <p style={{ fontSize: 11.5, color: '#A8A19A', textAlign: 'center', marginTop: -8 }}>Ketuk kartu untuk melihat cara mendapatkannya</p>


      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {([['semua', 'Semua'], ...BADGE_CATS] as [BadgeCat | 'semua', string][]).map(([key, label]) => (
          <button key={key} type="button" className={'chip' + (key === cat ? ' on' : '')} style={{ flex: 'none' }} aria-pressed={key === cat} onClick={() => setCat(key)}>{label}</button>
        ))}
      </div>

      {BADGE_CATS.filter(([key]) => cat === 'semua' || cat === key).map(([key, label]) => {
        const rows = BADGES.filter((b) => b.cat === key).map((b) => ({ ...b, tier: tierOf(b.id, b.tier) })).filter((b) => tierFilter === null || b.tier === tierFilter).sort((x, y) => y.tier - x.tier);
        if (!rows.length) return null;
        return (
          <section key={key} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 className="lbl" style={{ letterSpacing: '0.14em' }}>{label}</h2>
              <span style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.14)' }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: '#A8A19A' }}>{rows.filter((b) => b.tier).length}/{rows.length}</span>
            </div>
            {rows.map((b) => {
              const [tierName, tc] = TIERS[b.tier];
              return (
                <Go key={b.id} href={detail('badge', b.id)} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 12px', borderRadius: 18, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.13)', WebkitBackdropFilter: 'blur(18px) saturate(150%)', backdropFilter: 'blur(18px) saturate(150%)', opacity: b.tier ? 1 : 0.62 }}>
                  <BadgeShield cat={b.cat} tier={b.tier} name={b.name} />
                  <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{b.name}</span>
                      <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: tc }}>{tierName}</span>
                    </div>
                    <div style={{ fontSize: 12.5, lineHeight: 1.3, color: '#CFC8C0' }}>{b.desc}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                      <div style={{ display: 'flex', gap: 3 }}>
                        {[1, 2, 3].map((n) => <span key={n} style={{ width: 14, height: 4, borderRadius: 2, background: b.tier >= n ? tc : 'rgba(255,255,255,0.15)' }} />)}
                      </div>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: '#A8A19A' }}>{b.progress}</span>
                    </div>
                  </div>
                </Go>
              );
            })}
          </section>
        );
      })}

      <div style={{ borderRadius: 18, padding: 14, border: '1px dashed rgba(255,255,255,0.25)', textAlign: 'center', fontSize: 13, color: '#A8A19A' }}>
        {BADGE_TOTAL - BADGES.length} badge rahasia lagi. Terbuka dari aksi di lapangan dan di kelas.
      </div>
      <SectionHead label="Hampir didapat" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {close.map((b) => (
          <Go key={b.id} href={detail('badge', b.id)} style={{ ...GLASS, scrollSnapAlign: 'start', flex: 'none', width: 168, borderRadius: 18, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: b.next[1] }}>Ke {b.next[0]}</span>
            <span style={{ fontSize: 15, fontWeight: 600, textTransform: 'uppercase', lineHeight: 1.1 }}>{b.name}</span>
            <Bar value={b.ratio} color={b.next[1]} track="rgba(255,255,255,0.12)" label={`${b.name}: ${Math.round(b.ratio * 100)}%`} />
            <span style={{ fontSize: 12, color: '#A8A19A' }}>{b.progress}</span>
          </Go>
        ))}
      </div>

      {state.badges.includes('vision') && (
        <div style={{ ...GLASS, borderRadius: 18, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#E5582B', flex: 'none' }} />
          <span className="grow" style={{ fontSize: 13, lineHeight: 1.35 }}><b>Baca Permainan</b> terbuka dari asesmen Coach Dimas.{state.assessment.sent ? ' +500 XP masuk ke wallet.' : ''}</span>
          <Go href="/player/xp" style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>RIWAYAT XP ↗</Go>
        </div>
      )}

      <SectionHead label="Peringkat badge · U15" more={shared ? 'DIBAGIKAN ✓' : 'BAGIKAN ↗'} onClick={() => setSharing(true)} />
      <div style={{ ...GLASS, borderRadius: 20, padding: '4px 14px' }}>
        {board.map((p, i) => (
          <Go key={p.id} href={detail('player', p.id)} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(255,255,255,0.1)' : 0 }}>
            <span className="num" style={{ width: 18, fontSize: 13, fontWeight: 600, color: i === 0 ? '#E3B341' : '#A8A19A' }}>{i + 1}</span>
            {'me' in p ? <Avatar src={RAKA.photo} alt="" size={32} /> : <Initials name={p.name} size={32} bg="#3A3530" />}
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600, color: 'me' in p ? '#F29A74' : '#fff' }}>{p.name}{'me' in p ? ' (kamu)' : ''}</div>
              <div style={{ fontSize: 12, color: '#A8A19A' }}>#{p.no} · Garuda Muda BC</div>
            </div>
            <span className="num" style={{ fontSize: 16, fontWeight: 600 }}>{p.n}</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Cara dapat badge" />
      <div className="grid3">
        {HOW.map((h) => (
          <Go key={h.k} href={h.href} style={{ ...GLASS, borderRadius: 16, padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#F29A74' }}>{h.k} ↗</span>
            <span style={{ fontSize: 11.5, lineHeight: 1.35, color: '#CFC8C0' }}>{h.v}</span>
          </Go>
        ))}
      </div>

      <Sheet open={sharing} onClose={() => setSharing(false)} title="Bagikan peringkat badge"
        actions={<>
          <button type="button" className="btn center" onClick={() => { actions.addItem('playerShares', { what: 'Peringkat badge U15', to: 'Grup Garuda Muda U15' }, 'player', 'Kartu peringkat badge Raka'); setSharing(false); }}>Kirim ke grup tim</button>
          <button type="button" className="chip" style={{ height: 44, background: '#fff', color: '#111', borderColor: 'rgba(17,17,17,0.15)' }} onClick={() => setSharing(false)}>Batal</button>
        </>}>
        {[['Penerima', 'Grup Garuda Muda U15 · 14 pemain'], ['Isi kartu', `${state.badges.length}/${BADGE_TOTAL} badge · peringkat #${board.findIndex((p) => 'me' in p) + 1}`]].map(([k, v]) => (
          <div key={k} className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: '#57524D' }}>{k}</span><b>{v}</b></div>
        ))}
        <p style={{ fontSize: 13, color: '#57524D' }}>Kartu hanya berisi nama, nomor punggung dan jumlah badge. Statistik detail tidak ikut dibagikan.</p>
        {shared > 0 && <p style={{ fontSize: 12.5, fontWeight: 600, color: '#1E6B3A' }}>Sudah dibagikan {shared} kali.</p>}
      </Sheet>
    </Screen>
  );
}
