'use client';

import { useState } from 'react';
import { Avatar, BackLink, Go, Icon, KV, Screen, Sheet } from '@/components/ui';
import { BADGES, RAKA, TIERS, detail } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { BadgeShield } from '../../_badge';
import { SectionHead } from '../../_parts';

const GLASS = { background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)' };
const ICON_BTN = { width: 34, height: 34, borderRadius: 10, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' } as const;

export default function PlayerBadgePajang() {
  const { state, ready } = useStore();
  const actions = useActions();
  const [draft, setDraft] = useState<string[] | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [saved, setSaved] = useState(false);
  const picks = draft ?? state.featuredBadges;
  const earned = BADGES.filter((b) => state.badges.includes(b.id)).sort((x, y) => y.tier - x.tier);
  const changed = picks.join() !== state.featuredBadges.join();
  const byId = (id: string) => BADGES.find((b) => b.id === id);

  const toggle = (id: string) => {
    setSaved(false);
    if (picks.includes(id)) setDraft(picks.filter((x) => x !== id));
    else if (picks.length < 3) setDraft([...picks, id]);
  };
  const move = (i: number, dir: -1 | 1) => {
    const next = [...picks];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setDraft(next);
    setSaved(false);
  };
  const save = () => {
    actions.setFeaturedBadges(picks);
    setDraft(null);
    setConfirm(false);
    setSaved(true);
  };

  return (
    <Screen role="player" tab="/player/statistik" dark>
      <div className="row">
        <BackLink href="/player/badge" label="Kembali ke badge" />
        <div className="grow" style={{ minWidth: 0 }}><span className="lbl">Profil Raka</span><h1 style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Pajang badge</h1></div>
        <button type="button" className="chip on" disabled={!changed || !ready} onClick={() => setConfirm(true)}>Simpan</button>
      </div>
      <p style={{ fontSize: 13, color: '#CFC8C0', marginTop: -6 }}>Pilih sampai 3 badge yang sudah kamu dapat. Urutan pertama tampil paling besar.</p>

      {saved && (
        <div style={{ ...GLASS, borderRadius: 18, padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'center', borderColor: '#5FBF7F' }}>
          <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={18} stroke={3} /></span>
          <span className="grow" style={{ fontSize: 13.5 }}>Pajangan tersimpan. Teman tim melihatnya di Paspor kamu.</span>
          <Go href="/player/paspor" style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>LIHAT PASPOR ↗</Go>
        </div>
      )}

      <SectionHead label="Pratinjau kartu profil" />
      <div style={{ borderRadius: 24, padding: 16, background: 'linear-gradient(135deg, #2A2420, #111)', border: '1px solid rgba(255,255,255,0.14)', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="row">
          <Avatar src={RAKA.photo} alt="" size={46} />
          <div className="grow"><b style={{ fontSize: 16, display: 'block' }}>{RAKA.name}</b><span style={{ fontSize: 12, color: '#A8A19A' }}>#{RAKA.no} · {RAKA.team}</span></div>
          <span className="num" style={{ fontSize: 22, fontWeight: 600, color: '#F29A74' }}>{RAKA.score}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
          {[0, 1, 2].map((i) => {
            const b = picks[i] ? byId(picks[i]) : undefined;
            return (
              <div key={i} style={{ ...GLASS, borderRadius: 16, padding: '10px 6px', minHeight: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, textAlign: 'center', borderStyle: b ? 'solid' : 'dashed' }}>
                {b ? (
                  <>
                    <BadgeShield cat={b.cat} tier={b.tier} name={b.name} size={i === 0 ? 50 : 40} />
                    <span style={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1.15, textTransform: 'uppercase' }}>{b.name}</span>
                  </>
                ) : <span style={{ fontSize: 12, color: '#8A837C' }}>Slot {i + 1} kosong</span>}
              </div>
            );
          })}
        </div>
      </div>

      <SectionHead label={`Urutan · ${picks.length}/3`} />
      <div style={{ ...GLASS, borderRadius: 18, padding: '4px 14px' }}>
        {picks.length ? picks.map((id, i) => {
          const b = byId(id);
          if (!b) return null;
          return (
            <div key={id} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(255,255,255,0.1)' : 0 }}>
              <span className="num" style={{ width: 16, fontWeight: 600, color: '#F29A74' }}>{i + 1}</span>
              <BadgeShield cat={b.cat} tier={b.tier} name={b.name} size={28} />
              <Go href={detail('badge', b.id)} className="grow" style={{ minWidth: 0, fontSize: 14, fontWeight: 600 }}>{b.name} ↗</Go>
              <button type="button" aria-label={`Naikkan ${b.name}`} disabled={i === 0} onClick={() => move(i, -1)} style={{ ...ICON_BTN, opacity: i === 0 ? 0.35 : 1 }}><span style={{ transform: 'rotate(90deg)', display: 'flex' }}><Icon name="back" size={16} /></span></button>
              <button type="button" aria-label={`Turunkan ${b.name}`} disabled={i === picks.length - 1} onClick={() => move(i, 1)} style={{ ...ICON_BTN, opacity: i === picks.length - 1 ? 0.35 : 1 }}><span style={{ transform: 'rotate(-90deg)', display: 'flex' }}><Icon name="back" size={16} /></span></button>
              <button type="button" aria-label={`Lepas ${b.name}`} onClick={() => toggle(id)} style={ICON_BTN}>×</button>
            </div>
          );
        }) : <p style={{ fontSize: 13, color: '#A8A19A', padding: '12px 0' }}>Belum ada badge dipajang. Ketuk badge di bawah untuk menambah.</p>}
      </div>

      <SectionHead label={`Badge kamu · ${earned.length}`} />
      <div className="grid3">
        {earned.map((b) => {
          const on = picks.includes(b.id);
          const full = !on && picks.length >= 3;
          return (
            <button key={b.id} type="button" aria-pressed={on} disabled={full} onClick={() => toggle(b.id)}
              style={{ ...GLASS, borderRadius: 16, padding: '10px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: '#fff', cursor: full ? 'not-allowed' : 'pointer', font: 'inherit', opacity: full ? 0.45 : 1, outline: on ? `2px solid ${TIERS[b.tier][1]}` : 0, position: 'relative' }}>
              {on && <span className="num" style={{ position: 'absolute', top: 6, right: 8, fontSize: 12, fontWeight: 700, color: TIERS[b.tier][1] }}>{picks.indexOf(b.id) + 1}</span>}
              <BadgeShield cat={b.cat} tier={b.tier} name={b.name} size={38} />
              <span style={{ fontSize: 11, fontWeight: 600, lineHeight: 1.15, textAlign: 'center' }}>{b.name}</span>
              <span style={{ fontSize: 10.5, color: TIERS[b.tier][1], fontWeight: 600 }}>{TIERS[b.tier][0]}</span>
            </button>
          );
        })}
      </div>
      {picks.length >= 3 && <p style={{ fontSize: 12, color: '#A8A19A', textAlign: 'center' }}>Slot penuh. Lepas satu badge untuk mengganti.</p>}
      <Go href="/player/badge" style={{ ...GLASS, borderRadius: 16, padding: '12px 14px', fontSize: 13, display: 'block' }}>
        Badge terkunci tidak bisa dipajang. <b>Lihat cara membuka badge ↗</b>
      </Go>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Simpan pajangan?"
        actions={<>
          <button type="button" className="btn center" onClick={save}>Simpan pajangan</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setConfirm(false)}>Batal</button>
        </>}>
        {[0, 1, 2].map((i) => <KV key={i} k={`Slot ${i + 1}`} v={picks[i] ? byId(picks[i])?.name ?? '-' : 'Kosong'} />)}
        <KV k="Sebelumnya" v={state.featuredBadges.map((id) => byId(id)?.name).join(', ') || 'Belum ada'} />
        <p className="mut" style={{ fontSize: 13 }}>Pajangan tampil di Paspor, kartu pemain dan daftar skuad yang dilihat coach serta scout bila wali mengizinkan.</p>
      </Sheet>
    </Screen>
  );
}
