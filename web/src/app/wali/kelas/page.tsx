'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowButton, Avatar, BackLink, FlipCard, Go, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { detail, fmt, rp } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { ContactSheet, ContractPill, Initials, personHref, PAY_METHODS, Photo, SectionHead, SNAP, SNAP_ITEM, SWIPE_CARD, useSaved, type PayMethod } from '../_parts';

const PACKS = [
  { name: '1 sesi', dates: 'Sab 19 Des', amount: 150000 },
  { name: '4 sesi', dates: '19 Des – 09 Jan', amount: 540000 }
];
const VOUCHER = 10000;
const CLASS = 'Shooting Form & Footwork';

const SESSIONS = [
  ['Sab 19 Des', 'Footwork 1-2 step dan siku lurus'],
  ['Sab 26 Des', 'Catch and shoot dari sudut'],
  ['Sab 02 Jan', 'Tembakan setelah dribel'],
  ['Sab 09 Jan', 'Tes 25 tripoin dan laporan ke wali']
];

const OTHERS = [
  { id: 'ball', img: '/img/gym.jpg', pos: 'center 70%', title: 'Ball Handling Lanjut', meta: 'Coach Rina · Rab 16.00', price: 135000, seats: '3 kursi lagi', who: 'Raka' },
  { id: 'def', img: '/img/game.jpg', pos: 'center 30%', title: 'Defense 1 lawan 1', meta: 'Coach Dimas · Min 09.00', price: 150000, seats: '5 kursi lagi', who: 'Raka' },
  { id: 'mini', img: '/img/player.jpg', pos: 'center 15%', title: 'Dasar Basket U12', meta: 'Coach Rina · Sab 10.00', price: 120000, seats: 'Cocok untuk Nadia', who: 'Nadia' }
];

const REVIEWS: [string, number, string, string][] = [
  ['Ibu Wulan', 5, 'Anak saya dulu takut tembak dari luar. Setelah 4 sesi berani ambil tripoin di laga.', '2 minggu lalu'],
  ['Pak Hendra', 5, 'Coach Dimas kirim catatan tiap selesai sesi, jadi saya tahu harus latih apa di rumah.', '3 minggu lalu'],
  ['Ibu Ratna', 4, 'Materinya bagus. Parkir GOR penuh kalau Sabtu pagi, datang 15 menit lebih awal.', '1 bulan lalu']
];

const LINE: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', padding: '9px 0' };
const SPLIT: React.CSSProperties = { borderTop: '1px solid rgba(17,17,17,0.08)' };

export default function WaliKelas() {
  const { state } = useStore();
  const router = useRouter();
  const saved = useSaved();
  const { payClass, addItem, updateItem, removeItem } = useActions();
  const [pack, setPack] = useState(1);
  const [checkout, setCheckout] = useState(false);
  const [method, setMethod] = useState<PayMethod | null>(((state.items.waliPay ?? [])[0]?.method as PayMethod | undefined) ?? null);
  const [chat, setChat] = useState(false);
  /** Review Sheet: null closed, 'new' for a new review, otherwise the id being edited. */
  const [writing, setWriting] = useState<string | null>(null);
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState('');
  const [deleting, setDeleting] = useState(false);
  const mine = state.items.waliReviews ?? [];

  const chosen = PACKS[pack];
  const total = chosen.amount - VOUCHER;
  const xp = Math.round(chosen.amount * 0.03);

  const sessions = SESSIONS.slice(0, pack === 1 ? 4 : 1);
  const pay = () => {
    if (!method) return;
    payClass(`${CLASS} · Raka`, `${chosen.name} · ${chosen.dates}`, chosen.amount);
    router.push(`/wali/kelas/sukses?m=${method}&v=${VOUCHER}`);
  };
  const openReview = (id: string) => {
    const it = mine.find((r) => r.id === id);
    setStars(it ? Number(it.stars) : 5);
    setReview(it ? String(it.text) : '');
    setWriting(id);
  };
  const sendReview = () => {
    const fields = { stars, text: review.trim(), cls: CLASS };
    if (writing === 'new') addItem('waliReviews', fields, 'wali', 'Ulasan kelas');
    else if (writing) updateItem('waliReviews', writing, fields, 'wali', 'Ulasan kelas');
    setWriting(null);
  };
  const dropReview = () => {
    if (writing && writing !== 'new') removeItem('waliReviews', writing, 'wali', 'Ulasan kelas');
    setDeleting(false);
    setWriting(null);
  };
  const reviewOk = review.trim().length >= 10;

  return (
    <Screen role="wali">
      <div className="row">
        <BackLink href="/wali" />
        <div>
          <span className="lbl">Booking untuk Raka</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Kelas</h1>
        </div>
      </div>

      <Tilt style={{ borderRadius: 24 }}>
      <FlipCard
        height={204}
        label="Balik kartu kelas: jadwal, harga dan kursi"
        front={
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 16px' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Pill tone="warn">Development</Pill>
              <Pill>Disarankan dari statistik</Pill>
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, textTransform: 'uppercase', lineHeight: 1.05 }}>{CLASS}</div>
            <div className="mut" style={{ fontSize: 13 }}><Go href={detail('coach', 'dimas')}>Coach Dimas Hartono</Go> · GOR Cempaka Putih · Sabtu 08.00–09.30</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, fontWeight: 600 }}>
              <div className="grow" role="img" aria-label="8 dari 12 kursi terisi" style={{ height: 8, borderRadius: 4, background: 'rgba(17,17,17,0.06)' }}>
                <div className="grow-x" style={{ width: '67%', height: 8, borderRadius: 4, background: '#111111' }} />
              </div>
              8 dari 12 kursi terisi
            </div>
            <Go href={detail('class', 'shoot')} style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', marginTop: 'auto' }}>DETAIL KELAS ↗</Go>
          </div>
        }
        back={
          <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 16px' }}>
            <span className="lbl">Jadwal · harga · kursi</span>
            {SESSIONS.map(([date, topic]) => (
              <div key={date} style={{ display: 'flex', gap: 10, fontSize: 12.5 }}>
                <b style={{ width: 74, flex: 'none' }}>{date}</b>
                <span className="mut">{topic}</span>
              </div>
            ))}
            <div className="row" style={{ marginTop: 'auto', fontSize: 13, paddingRight: 36, flexWrap: 'wrap', gap: 10 }}>
              {PACKS.map((p) => <b key={p.name}>{p.name} {rp(p.amount)}</b>)}
              <span style={{ color: '#F29A74', fontWeight: 600 }}>4 kursi lagi</span>
            </div>
          </div>
        }
      />
      </Tilt>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="lbl">Pilih paket</span>
        <div className="grid2" role="radiogroup" aria-label="Paket kelas">
          {PACKS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              role="radio"
              aria-checked={i === pack}
              onClick={() => setPack(i)}
              style={{ textAlign: 'left', cursor: 'pointer', borderRadius: 18, padding: 14, border: `2px solid ${i === pack ? '#C94417' : 'rgba(255,255,255,0.85)'}`, background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(14px) saturate(160%)', WebkitBackdropFilter: 'blur(14px) saturate(160%)', color: '#111111' }}
            >
              <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{p.name}</span>
              <span className="mut" style={{ display: 'block', fontSize: 13 }}>{p.dates}</span>
              <span style={{ display: 'block', fontSize: 18, fontWeight: 700, marginTop: 6 }}>{rp(p.amount)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: '6px 16px', fontSize: 14 }}>
        <div style={LINE}><span className="mut">Harga paket</span><b>{rp(chosen.amount)}</b></div>
        <div style={{ ...LINE, ...SPLIT }}><span className="mut">Voucher XP Raka</span><b style={{ color: '#1E6B3A' }}>−{rp(VOUCHER)}</b></div>
        <div style={{ ...LINE, ...SPLIT }}><span className="mut">XP kembali ke Raka (3%)</span><b>+{fmt(xp)} XP</b></div>
        <div style={{ ...LINE, ...SPLIT, padding: '10px 0', fontSize: 17 }}><b>Total</b><b>{rp(total)}</b></div>
      </div>
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>Batal paling lambat 24 jam sebelum sesi: dana kembali penuh ke wallet. Kursi dipegang 15 menit selama pembayaran.</div>

      <ArrowButton onClick={() => setCheckout(true)}>Lanjut bayar {rp(total)}</ArrowButton>

      <SectionHead label={`Materi paket ${chosen.name}`} />
      <div className="card" style={{ padding: '6px 16px' }}>
        {sessions.map(([date, topic], i) => (
          <Go key={date} href={detail('class', 'shoot')} className={i ? 'divider' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0' }}>
            <span className="num" style={{ width: 28, height: 28, borderRadius: '50%', flex: 'none', background: i === 0 ? '#C94417' : 'rgba(17,17,17,0.08)', color: i === 0 ? '#ffffff' : '#111111', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{topic}</div>
              <div className="mut" style={{ fontSize: 12 }}>{date} · 08.00–09.30</div>
            </div>
          </Go>
        ))}
        {pack === 0 && <div className="divider mut" style={{ padding: '10px 0', fontSize: 12 }}>Paket 4 sesi menambah 3 materi lanjutan dan tes tripoin di akhir.</div>}
      </div>

      <SectionHead label="Profil coach" />
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Go href={detail('coach', 'dimas')} className="row">
          <Avatar src="/img/av-dimas.jpg" alt="" size={52} />
          <span className="grow">
            <span style={{ display: 'block', fontSize: 17, fontWeight: 600 }}>Dimas Hartono</span>
            <span className="mut" style={{ display: 'block', fontSize: 12 }}>Head coach U15 Garuda Muda BC</span>
            <span style={{ display: 'block', marginTop: 4 }}><ContractPill coach="dimas" /></span>
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#F29A74' }}>PROFIL ↗</span>
        </Go>
        <div className="grid3" style={{ textAlign: 'center' }}>
          {[['6 th', 'melatih'], ['4,8', 'ulasan'], ['38', 'murid kelas']].map(([v, k]) => (
            <div key={k} className="glass-dark" style={{ padding: '10px 4px' }}>
              <div className="num" style={{ fontSize: 18, fontWeight: 600 }}>{v}</div>
              <div className="mut" style={{ fontSize: 11 }}>{k}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['Lisensi C PERBASI', 'Shooting coach', 'P3K olahraga'].map((t) => (
            <span key={t} className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#E9E4DE' }}>{t}</span>
          ))}
        </div>
        <button type="button" className="btn center" onClick={() => setChat(true)}>Tanya coach</button>
      </div>

      <SectionHead label="Kelas lain untuk anak Ibu" />
      <div className="hscroll" style={{ gap: 12, ...SNAP }}>
        {OTHERS.map((c) => {
          const on = saved.has(`class-${c.id}`);
          return (
            <article key={c.id} className="card" style={{ flex: 'none', width: 220, padding: 0, overflow: 'hidden', ...SNAP_ITEM }}>
              <Go href={detail('class', c.id)} style={{ display: 'block' }}>
                <span style={{ display: 'block', position: 'relative' }}>
                  <Photo src={c.img} alt="" height={104} position={c.pos} />
                  <span className="pill" style={{ position: 'absolute', left: 10, bottom: 10, background: 'rgba(17,15,13,0.7)', color: '#ffffff' }}>Untuk {c.who}</span>
                </span>
                <span style={{ padding: '10px 14px 0', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <b style={{ fontSize: 15 }}>{c.title}</b>
                  <span className="mut" style={{ fontSize: 12 }}>{c.meta} · {c.seats}</span>
                </span>
              </Go>
              <div style={{ padding: '0 14px 12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                  <b style={{ fontSize: 14 }}>{rp(c.price)}<span className="mut" style={{ fontSize: 11, fontWeight: 600 }}> /sesi</span></b>
                  <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => saved.toggle({ ref: `class-${c.id}`, title: c.title, meta: `${c.meta} · ${rp(c.price)}/sesi`, href: detail('class', c.id), kind: 'Kelas' })} style={{ height: 32 }}>
                    {on ? 'Tersimpan' : 'Simpan'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <SectionHead label={`Ulasan wali · 4,8 dari ${26 + mine.length}`} onClick={() => openReview('new')} more="+ TULIS ULASAN" />
      {mine.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {mine.map((r) => (
            <SwipeRow
              key={r.id}
              className="card"
              style={SWIPE_CARD}
              left={{ label: 'Ubah', tone: 'ink', onAction: () => openReview(r.id) }}
              right={{ label: 'Hapus', tone: 'danger', onAction: () => { openReview(r.id); setDeleting(true); } }}
            >
            <button type="button" onClick={() => openReview(r.id)} style={{ display: 'flex', gap: 12, width: '100%', textAlign: 'left', background: 'none', border: 0, color: 'inherit', cursor: 'pointer', font: 'inherit', padding: 0 }}>
              <Avatar src="/img/av-sari.jpg" alt="" size={36} />
              <span className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                  <b>Ulasan Ibu <Pill tone="warn">Baru</Pill></b>
                  <span aria-label={`${r.stars} dari 5 bintang`} style={{ color: '#C94417', letterSpacing: 1 }}>{'★'.repeat(Number(r.stars))}<span style={{ color: 'rgba(17,17,17,0.2)' }}>{'★'.repeat(5 - Number(r.stars))}</span></span>
                </span>
                <span style={{ fontSize: 13, lineHeight: 1.4 }}>{String(r.text)}</span>
                <span className="mut" style={{ fontSize: 11 }}>{r.createdAt} · ketuk untuk ubah atau hapus</span>
              </span>
            </button>
            </SwipeRow>
          ))}
          <SwipeHint text="Geser kiri hapus, geser kanan ubah" />
        </div>
      )}
      <div className="card" style={{ padding: '6px 16px' }}>
        {REVIEWS.map(([name, stars, text, when], i) => (
          <div key={name} className={i ? 'divider' : undefined} style={{ display: 'flex', gap: 12, padding: '12px 0' }}>
            <Go href={personHref(name)} label={`Profil ${name}`}><Initials name={name.replace(/^(Ibu|Pak) /, '')} size={36} bg={i % 2 ? '#57524D' : '#A3350F'} /></Go>
            <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                <Go href={personHref(name)}><b>{name}</b></Go>
                <span aria-label={`${stars} dari 5 bintang`} style={{ color: '#C94417', letterSpacing: 1 }}>{'★'.repeat(stars)}<span style={{ color: 'rgba(17,17,17,0.2)' }}>{'★'.repeat(5 - stars)}</span></span>
              </div>
              <p style={{ fontSize: 13, lineHeight: 1.4 }}>{text}</p>
              <span className="mut" style={{ fontSize: 11 }}>{when}</span>
            </div>
          </div>
        ))}
      </div>
      <Sheet
        open={checkout}
        onClose={() => setCheckout(false)}
        title="Checkout kelas"
        actions={
          <>
            <button type="button" className="btn center" disabled={!method} onClick={pay}>Bayar {rp(total)}</button>
            {!method && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Pilih metode pembayaran dulu</span>}
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setCheckout(false)}>Batal</button>
          </>
        }
      >
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <KV k="Kelas" v={CLASS} />
          <KV k="Untuk" v="Raka Pratama" />
          <KV k="Paket" v={`${chosen.name} · ${chosen.dates}`} />
          <KV k="Sesi" v={`${pack === 1 ? 4 : 1} × 90 menit · Sabtu 08.00`} />
          <KV k="Harga" v={rp(chosen.amount)} />
          <KV k="Voucher XP Raka" v={`−${rp(VOUCHER)}`} />
          <KV k="XP kembali" v={`+${fmt(xp)} XP`} />
          <div className="divider" style={{ paddingTop: 8 }}><KV k="Total" v={rp(total)} strong /></div>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <legend className="lbl" style={{ marginBottom: 8 }}>Metode pembayaran</legend>
          {PAY_METHODS.map((m) => (
            <label key={m.id} className="card row" style={{ padding: '12px 14px', cursor: 'pointer', border: `2px solid ${method === m.id ? '#C94417' : 'transparent'}` }}>
              <input type="radio" name="metode" checked={method === m.id} onChange={() => setMethod(m.id)} style={{ width: 20, height: 20, margin: 0, accentColor: '#C94417' }} />
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{m.name}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{m.meta}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>Kursi dipegang 15 menit. Batal paling lambat 24 jam sebelum sesi: dana kembali penuh ke Wallet OBL.</div>
      </Sheet>

      <ContactSheet open={chat} onClose={() => setChat(false)} who="dimas" />

      <Sheet
        open={!!writing && !deleting}
        onClose={() => setWriting(null)}
        title={writing === 'new' ? 'Tulis ulasan kelas' : 'Ubah ulasan'}
        actions={
          <>
            <button type="button" className="btn center" disabled={!reviewOk} onClick={sendReview}>{writing === 'new' ? 'Kirim ulasan' : 'Simpan perubahan'}</button>
            {!reviewOk && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Ulasan minimal 10 huruf</span>}
            {writing !== 'new' && <button type="button" className="chip" style={{ height: 44, color: '#8E2F0C' }} onClick={() => setDeleting(true)}>Hapus ulasan</button>}
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setWriting(null)}>Batal</button>
          </>
        }
      >
        <div role="radiogroup" aria-label="Bintang" style={{ display: 'flex', gap: 6 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} bintang`} onClick={() => setStars(n)} style={{ fontSize: 28, background: 'none', border: 0, cursor: 'pointer', color: n <= stars ? '#C94417' : 'rgba(17,17,17,0.2)' }}>★</button>
          ))}
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600 }}>
          Ulasan Ibu
          <textarea value={review} onChange={(e) => setReview(e.target.value)} rows={4} placeholder="Apa yang berubah pada Raka setelah kelas?" style={{ borderRadius: 14, border: '1px solid rgba(17,17,17,0.15)', padding: 12, font: 'inherit', fontWeight: 400 }} />
        </label>
        {review.length > 0 && !reviewOk && <span style={{ fontSize: 12, color: '#8E2F0C' }}>Tulis minimal 10 huruf ({review.trim().length}/10).</span>}
      </Sheet>
      <Sheet
        open={deleting}
        onClose={() => setDeleting(false)}
        title="Hapus ulasan?"
        actions={
          <>
            <button type="button" className="btn ink-btn center" onClick={dropReview}>Ya, hapus</button>
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setDeleting(false)}>Batal</button>
          </>
        }
      >
        <p className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>Ulasan Ibu untuk {CLASS} hilang dari daftar dan tidak bisa dikembalikan. Ibu bisa menulis ulasan baru kapan saja.</p>
      </Sheet>
    </Screen>
  );
}
