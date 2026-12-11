'use client';

import { useState } from 'react';
import { Avatar, FlipCard, Go, Icon, KV, Pill, QR, Screen, Sheet, Tilt } from '@/components/ui';
import { BADGES, GAMES, PEOPLE, RAKA, detail } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { BadgeShield } from '../_badge';
import { passportDocs } from '../_data';
import { attrId } from '../statistik/_metrics';
import { Initials, SectionHead } from '../_parts';

const BIO = [{ k: 'Umur', v: String(RAKA.age) }, { k: 'Tinggi', v: RAKA.height }, { k: 'Berat', v: RAKA.weight }];
const SEASON = [
  { k: 'Laga', v: '6', href: '/player/riwayat' },
  { k: 'Poin / laga', v: RAKA.stats[0].v, href: '/player/statistik/poin' },
  { k: 'Assist / laga', v: RAKA.stats[1].v, href: '/player/statistik/assist' },
  { k: 'MVP laga', v: '1×', href: detail('game', GAMES[0].id) }
];

/** Collection in state.items: messages Raka sends to Ibu Sari. */
const MESSAGES = 'playerMessages';

const CLUBS = [
  { years: '2026 · sekarang', team: 'Garuda Muda BC · U15', role: 'Guard #7 · kelas Development', coach: 'dimas' as const, now: true },
  { years: '2025', team: 'Garuda Muda BC · U14', role: 'Guard #14 · kelas Dasar', coach: 'rina' as const },
  { years: '2023–2024', team: 'SDN Cempaka Putih 03', role: 'Ekskul basket · kapten 2024' }
];

export default function PlayerPassport() {
  const { state } = useStore();
  const actions = useActions();
  const [flipped, setFlipped] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [writing, setWriting] = useState(false);
  const [msg, setMsg] = useState('');
  const sent = state.items[MESSAGES] ?? [];
  const sendMsg = () => {
    actions.addItem(MESSAGES, { to: 'Ibu Sari', text: msg.trim() }, 'player', 'Pesan Raka ke Ibu Sari');
    setMsg('');
    setWriting(false);
  };
  const docs = passportDocs(state);
  const valid = docs.filter((d) => d.tone === 'ok').length;
  const featured = state.featuredBadges.map((id) => BADGES.find((b) => b.id === id)).filter((b) => !!b);
  const showQr = () => setQrOpen(true);

  return (
    <Screen role="player" tab="/akun">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <span className="lbl">{RAKA.ogId} · U15 terverifikasi</span>
          <h1 style={{ marginTop: 2, fontSize: 34, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Paspor <span style={{ color: '#C94417' }}>{RAKA.first}.</span></h1>
        </div>
        <Go href="/akun" className="mut" style={{ fontSize: 12, fontWeight: 600, padding: '8px 0' }}>Akun ↗</Go>
      </div>

      <Go href="/player/badge/pajang" className="ink" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px' }}>
        {featured.length ? featured.map((b) => <BadgeShield key={b.id} cat={b.cat} tier={b.tier} name={b.name} size={34} />) : <Icon name="star" size={22} />}
        <span className="grow" style={{ minWidth: 0 }}>
          <span className="lbl">Badge pajangan</span>
          <span style={{ display: 'block', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{featured.length ? featured.map((b) => b.name).join(' · ') : 'Belum ada badge dipajang'}</span>
        </span>
        <span style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap' }}>ATUR ↗</span>
      </Go>

      <Tilt className="sheen" style={{ background: '#111', borderRadius: 26, padding: 12, color: '#fff', boxShadow: '0 18px 40px rgba(17,17,17,0.28)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 4px 10px' }}>
          <div style={{ background: '#fff', color: '#111', borderRadius: 12, padding: '4px 12px', textAlign: 'center', border: '2px solid #E5582B' }}>
            <div className="num" style={{ fontSize: 22, fontWeight: 600, lineHeight: 1 }}>{RAKA.score}</div>
            <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.14em' }}>OVR</div>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.14em', color: '#F29A74', textTransform: 'uppercase' }}>{RAKA.position}</span>
        </div>

        <FlipCard height={380} flipped={flipped} onFlip={setFlipped} label="Balik kartu paspor"
          front={
          <div style={{ position: 'relative', height: '100%' }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local portrait */}
            <img src="/img/player.jpg" alt="Raka memegang bola di lapangan" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            <span className="num" style={{ position: 'absolute', left: 14, top: 8, fontSize: 52, fontWeight: 600, color: '#fff', textShadow: '0 2px 0 rgba(0,0,0,0.35)' }}>{RAKA.no}</span>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '40px 14px 14px', background: 'linear-gradient(transparent, rgba(10,8,7,0.92))', display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 34, height: 38, borderRadius: '8px 8px 17px 17px', border: '2px solid #E3B341', color: '#E3B341', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>GM</span>
              <div style={{ flex: 1, textAlign: 'center' }}>
                <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.14em', color: '#F29A74', textTransform: 'uppercase' }}>{RAKA.team}</div>
                <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.02em', textTransform: 'uppercase' }}>{RAKA.name}</div>
              </div>
              <span style={{ width: 34 }} />
            </div>
          </div>
          }
          back={
          <div style={{ height: '100%', background: '#1C1A18', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="grid3">
              {BIO.map((b) => (
                <div key={b.k} style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 10 }}>
                  <div style={{ fontSize: 11, color: '#BDB7B0' }}>{b.k}</div>
                  <div className="num" style={{ fontSize: 17, fontWeight: 600 }}>{b.v}</div>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', color: '#F29A74' }}>MUSIM PERDANA</div>
            {SEASON.map((s) => (
              <Go key={s.k} href={s.href} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: 8, fontSize: 14 }}>
                <span style={{ color: '#CFC8C0' }}>{s.k}</span><span className="num" style={{ fontWeight: 600 }}>{s.v} ↗</span>
              </Go>
            ))}
            <button type="button" onClick={showQr} className="chip" style={{ marginTop: 'auto', alignSelf: 'flex-start', background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>QR check-in</button>
          </div>
          } />
        <p style={{ textAlign: 'center', fontSize: 11.5, color: '#A8A19A', marginTop: 8 }}>Ketuk atau geser kartu untuk melihat statistik</p>
      </Tilt>

      <div className="grid4">
        {RAKA.attrs.map((a) => (
          <Go key={a.k} href={'/player/statistik/' + attrId(a.k)} className="card" style={{ padding: '10px 4px', textAlign: 'center', borderRadius: 16 }}>
            <div className="num" style={{ fontSize: 22, fontWeight: 600, color: '#C94417', lineHeight: 1.1 }}>{a.v}</div>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em' }}>{a.k}</div>
          </Go>
        ))}
      </div>
      <div className="ink" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 48, height: 48, borderRadius: 14, background: '#fff', color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="qr" size={26} /></span>
        <Go href="/player/jadwal#laga-5" className="grow" style={{ minWidth: 0 }}>
          <span className="lbl">Check-in Laga 5 ↗</span>
          <div style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.25, marginTop: 2 }}>Sab 19 Des · GOR Rawamangun</div>
          <div className="mut" style={{ fontSize: 12 }}>Meja check-in buka 15.00, tutup 15.45.</div>
        </Go>
        <button type="button" className="chip" style={{ flex: 'none' }} onClick={showQr}>Tampilkan QR</button>
      </div>

      <SectionHead label={`Dokumen · ${valid}/${docs.length} valid`} more="SEMUA ↗" href="/player/dokumen" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {docs.map((d, i) => (
          <Go key={d.name} href={d.href} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0 }}>
            <span style={{ width: 30, height: 30, borderRadius: 10, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: d.tone === 'ok' ? '#E3F1E7' : 'rgba(17,17,17,0.06)', color: d.tone === 'ok' ? '#1E6B3A' : '#57524D' }}>
              <Icon name={d.tone === 'ok' ? 'check' : 'shield'} size={16} />
            </span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</div>
              <div className="mut" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.meta}</div>
            </div>
            <Pill tone={d.tone}>{d.status}</Pill>
          </Go>
        ))}
      </div>

      <SectionHead label="Riwayat klub & tim" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {CLUBS.map((c, i) => (
          <div key={c.team} style={{ display: 'flex', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none', width: 12 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', marginTop: 3, background: c.now ? '#C94417' : '#fff', border: c.now ? 0 : '2px solid #B9B3AC' }} />
              {i < CLUBS.length - 1 && <span style={{ flex: 1, width: 2, background: 'rgba(17,17,17,0.1)', margin: '4px 0' }} />}
            </div>
            <div className="grow" style={{ paddingBottom: i < CLUBS.length - 1 ? 16 : 0 }}>
              <div className="num mut" style={{ fontSize: 11, fontWeight: 600 }}>{c.years}</div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>{c.team}</div>
              <div className="mut" style={{ fontSize: 12.5 }}>{c.role}</div>
              {c.coach && (
                <Go href={detail('coach', c.coach)} className="row" style={{ gap: 8, marginTop: 6, width: 'fit-content' }}>
                  <Avatar src={PEOPLE[c.coach].photo} alt="" size={24} />
                  <span style={{ fontSize: 12, fontWeight: 600 }}>Coach {PEOPLE[c.coach].name} ↗</span>
                </Go>
              )}
            </div>
          </div>
        ))}
      </div>

      <SectionHead label="Terhubung dengan" />
      <div className="grid2">
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ gap: 10 }}>
            <Avatar src={PEOPLE.sari.photo} alt={PEOPLE.sari.name} size={36} />
            <div className="grow"><div style={{ fontSize: 14, fontWeight: 600 }}>Ibu Sari</div><div className="mut" style={{ fontSize: 12 }}>Wali utama</div></div>
          </div>
          <button type="button" className="chip" style={{ height: 34 }} onClick={() => setWriting(true)}>Kirim pesan</button>
          {sent[0] && <span className="mut" style={{ fontSize: 11.5 }}>Terakhir: “{String(sent[0].text)}” · {sent[0].createdAt}</span>}
        </div>
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ gap: 10 }}>
            <Initials name="Garuda Muda" size={36} bg="#C94417" />
            <div className="grow"><div style={{ fontSize: 14, fontWeight: 600 }}>Garuda Muda</div><div className="mut" style={{ fontSize: 12 }}>Klub · 14 pemain</div></div>
          </div>
          <Go href="/player/klasemen" className="chip" style={{ height: 34 }}>Klasemen klub ↗</Go>
        </div>
      </div>

      <Sheet open={qrOpen} onClose={() => setQrOpen(false)} title="QR check-in"
        actions={<button type="button" className="chip" style={{ height: 44 }} onClick={() => setQrOpen(false)}>Tutup</button>}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <QR value={RAKA.ogId} size={220} />
          <b className="num" style={{ fontSize: 18, letterSpacing: '0.1em' }}>{RAKA.ogId}</b>
        </div>
        <KV k="Laga" v={<Go href="/player/jadwal#laga-5">Laga 5 · Sab 19 Des ↗</Go>} />
        <KV k="Meja check-in" v="15.00–15.45 · GOR Rawamangun" />
        <p className="mut" style={{ fontSize: 13 }}>Dipakai juga untuk mengambil voucher tenant di booth.</p>
      </Sheet>

      <Sheet open={writing} onClose={() => setWriting(false)} title="Pesan ke Ibu Sari"
        actions={<>
          <button type="button" className="btn center" disabled={msg.trim().length < 2} onClick={sendMsg}>Kirim pesan</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => setWriting(false)}>Batal</button>
        </>}>
        <KV k="Penerima" v="Ibu Sari · wali utama" />
        <KV k="Telepon" v="0812-xxxx-4410" />
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 600 }}>Pesan
          <textarea rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Bu, tolong setujui izin klinik shooting ya."
            style={{ width: '100%', borderRadius: 12, border: '1px solid rgba(17,17,17,0.15)', padding: '10px 12px', font: 'inherit', fontSize: 14, background: '#fff' }} />
        </label>
        <span className="mut" style={{ fontSize: 12 }}>Pesan masuk ke kotak masuk aplikasi wali Ibu Sari.</span>
      </Sheet>
    </Screen>
  );
}
