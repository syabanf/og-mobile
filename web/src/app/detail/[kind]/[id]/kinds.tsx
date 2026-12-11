'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowButton, Avatar, CountUp, FlipCard, Go, KV, Pill, QR, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { BADGES, BADGE_CATS, CLASSES, COACHES, EVENTS, NEWS, PEOPLE, RULES, TIERS, detail, fmt, rp } from '@/lib/data';
import { allRegistrations, findRegistration, rakaAttendance, useActions, useStore } from '@/lib/store';
import { BIG, Bar, ContactSheet, Ent, Facts, GoRow, Hero, Missing, Section, Shell, Track, fromHref, metricHref, personId } from './parts';

type P = { id: string };

/* ---------------- event ---------------- */

export function EventView({ id }: P) {
  const { state } = useStore();
  const e = EVENTS.find((x) => x.code === id);
  if (!e) return <Missing kind="event" />;
  const open = state.eventOpen[e.code] ?? false;
  const reg = state.registrations.find((r) => r.code === e.code);
  const pct = Math.round((e.filled / e.quota) * 100);
  return (
    <Shell kind="event" lbl={`Event · ${e.code}`} title={e.title}>
      <Hero img={e.img} alt={`Suasana ${e.venue}`}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Pill tone={open ? 'ok' : 'muted'}>{open ? 'Pendaftaran dibuka' : 'Pendaftaran ditutup'}</Pill>
          <Pill tone="ink">{e.format}</Pill>
        </div>
        <b style={{ fontSize: 20, lineHeight: 1.1 }}>{e.city} · {e.dates}</b>
        <span style={{ fontSize: 13, opacity: 0.85 }}>{e.venue}</span>
      </Hero>
      <Section title="Ringkasan">
        <p style={{ fontSize: 14, lineHeight: 1.45 }}>{e.about}</p>
        <Facts rows={[['Usia', e.ages], ['Biaya', e.fee ? rp(e.fee) : 'Gratis'], ['Tempat', e.venue], ['Tanggal', e.dates]]} />
      </Section>
      <Section title="Kuota">
        <Go href={state.role === 'admin' ? '/admin/pendaftaran' : `/obl/${e.code}`} style={{ display: 'flex', flexDirection: 'column', gap: 10 }} label={`${e.filled} dari ${e.quota} kursi terisi, lihat rincian`}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="num" style={BIG}>{e.filled}<span className="mut" style={{ fontSize: 16 }}>/{e.quota}</span></span>
            <span className="mut" style={{ fontSize: 13 }}>{e.quota - e.filled} kursi tersisa ↗</span>
          </div>
          <Bar value={pct} label={`${pct} persen kuota terisi`} />
        </Go>
      </Section>
      {reg && (
        <Section title="Pendaftaran Raka">
          <GoRow href={detail('registration', reg.regNo)} first>
            <span className="grow"><b style={{ display: 'block' }}>{reg.regNo}</b><span className="mut" style={{ fontSize: 12 }}>Dikirim {reg.submittedAt}</span></span>
            <Pill tone={reg.status === 'Diterima' ? 'ok' : 'warn'}>{reg.status}</Pill>
          </GoRow>
        </Section>
      )}
      {(() => {
        const list = allRegistrations(state).filter((r) => r.code === e.code);
        return list.length > 0 && (
          <Section title={`Pendaftar terbaru · ${list.length}`}>
            {list.map((r, i) => (
              <GoRow key={r.regNo} href={detail('registration', r.regNo)} first={i === 0}>
                <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.player}</b><span className="mut" style={{ fontSize: 12 }}>{r.regNo} · {r.submittedAt}</span></span>
                <Pill tone={r.status === 'Diterima' ? 'ok' : r.status.startsWith('Ditolak') ? 'warn' : 'muted'}>{r.status}</Pill>
              </GoRow>
            ))}
          </Section>
        );
      })()}
      <Section title="Aturan singkat">
        {RULES.slice(0, 3).map(([k, v]) => (
          <div key={k}><b style={{ fontSize: 14 }}>{k}</b><p className="mut" style={{ fontSize: 13 }}>{v}</p></div>
        ))}
      </Section>
      <ArrowButton href={`/obl/${e.code}`}>Halaman event OBL</ArrowButton>
    </Shell>
  );
}

/* ---------------- training ---------------- */

const DRILLS: [RegExp, string[]][] = [
  [/shooting/i, ['Form shooting satu tangan, 3 x 10 dari dekat ring', 'Footwork 1-2 step ke catch and shoot', 'Tes 25 tripoin dari 5 titik']],
  [/defense/i, ['Defensive slide garis ke garis, 6 set', 'Closeout dan box out berpasangan', 'Sirkuit fisik 12 menit']],
  [/ball/i, ['Dribel dua bola diam di tempat', 'Zig-zag crossover lewat cone', 'Dribel dengan tekanan 1 lawan 1']]
];
const ATT_TONE = { Hadir: 'ok', Izin: 'warn', Absen: 'warn' } as const;

export function TrainingView({ id }: P) {
  const { state, ready } = useStore();
  const t = state.training[Number(id)];
  if (!t || !/^\d+$/.test(id)) return ready ? <Missing kind="training" /> : null;
  const drills = DRILLS.find(([re]) => re.test(t.title))?.[1] ?? DRILLS[0][1];
  const coach = t.meta.includes('Rina') ? 'rina' : 'dimas';
  const att = rakaAttendance(state);
  return (
    <Shell kind="training" lbl={`Sesi latihan · ${t.meta.split(' · ')[0]}`} title={t.title}>
      <Hero img="/img/gym.jpg" alt="Lapangan GOR untuk latihan" pos="center 60%" height={190}>
        <Pill tone={ATT_TONE[t.status]}>Raka: {t.status}</Pill>
        <b style={{ fontSize: 18 }}>{t.meta}</b>
        <span style={{ fontSize: 13, opacity: 0.85 }}>GOR Cempaka Putih · 90 menit</span>
      </Hero>
      <Section title="Absensi">
        <Facts rows={[['Status Raka', t.status], ['Dicatat oleh', <Ent key="c" href={detail('coach', coach)}>Coach {PEOPLE[coach].name.split(' ')[0]}</Ent>]]} />
        <GoRow href={{ coach: '/coach/absensi', wali: '/wali/perkembangan' }[state.role as string] ?? '/player/riwayat'}>
          <span className="grow mut" style={{ fontSize: 13 }}>Kehadiran musim ini</span>
          <b className="num">{att.present}/{att.total} sesi</b>
        </GoRow>
      </Section>
      <Section title="Catatan coach">
        <div className="row" style={{ alignItems: 'flex-start' }}>
          <Avatar src={PEOPLE[coach].photo} alt={PEOPLE[coach].name} size={40} />
          <p className="grow" style={{ fontSize: 14 }}>{t.note}</p>
        </div>
        <Go href={detail('coach', coach)} className="chip" style={{ alignSelf: 'flex-start' }}>Profil coach</Go>
      </Section>
      <Section title="Sesi lain">
        {state.training.map((x, i) => i === Number(id) ? null : (
          <GoRow key={i} href={detail('training', i)} first={i === (Number(id) === 0 ? 1 : 0)}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{x.title}</b><span className="mut" style={{ fontSize: 12 }}>{x.meta}</span></span>
            <Pill tone={ATT_TONE[x.status]}>{x.status}</Pill>
          </GoRow>
        ))}
      </Section>
      <Section title="Materi latihan">
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
          {drills.map((d) => <li key={d}>{d}</li>)}
        </ol>
      </Section>
    </Shell>
  );
}

/* ---------------- badge ---------------- */

const BADGE_METRIC: Record<string, string> = { ring: 'PTS', shot: 'FG', pass: 'AST', def: 'SKOR', reb: 'REB', train: 'SKOR' };

export function BadgeView({ id }: P) {
  const { state } = useStore();
  const b = BADGES.find((x) => x.id === id);
  if (!b) return <Missing kind="badge" />;
  const earned = state.badges.includes(b.id);
  const [tierName, tierColor] = TIERS[earned ? b.tier : 0];
  const cat = BADGE_CATS.find(([k]) => k === b.cat)?.[1] ?? '';
  const nums = b.progress.match(/(\d+)\/(\d+)/);
  const pct = b.progress === 'Tingkat tertinggi' ? 100 : nums ? (Number(nums[1]) / Number(nums[2])) * 100 : earned ? 50 : 0;
  const same = BADGES.filter((x) => x.cat === b.cat && x.id !== b.id);
  return (
    <Shell kind="badge" lbl={`Badge · ${cat}`} title={b.name} dark>
      <FlipCard height={290} label="Balik kartu badge" front={
        <div className={'ink' + (earned ? ' sheen' : '')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, borderRadius: 24 }}>
          <span aria-hidden="true" style={{ width: 120, height: 120, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: earned ? `radial-gradient(circle at 35% 30%, #ffffff55, ${tierColor})` : 'rgba(255,255,255,0.06)', border: `3px solid ${tierColor}`, fontSize: 40, fontWeight: 700, color: earned ? '#111111' : tierColor }}>
            {b.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
          </span>
          <Pill tone={earned ? 'ok' : 'muted'}>{earned ? `Didapat · ${tierName}` : 'Terkunci'}</Pill>
          <p className="mut" style={{ fontSize: 14, textAlign: 'center' }}>{b.desc}</p>
        </div>
      } back={
        <div className="ink" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10, borderRadius: 24 }}>
          <span className="lbl">{earned ? 'Cara Raka mendapatkannya' : 'Syarat membuka'}</span>
          <p style={{ fontSize: 15 }}>{earned ? (b.id === 'vision' ? 'Diberikan Coach Dimas lewat asesmen bulanan.' : `Tercatat otomatis dari statistik scorer resmi. Progres sekarang: ${b.progress}.`) : `${b.desc} Progres: ${b.progress}.`}</p>
          <KV k="Tingkat" v={earned ? tierName : 'Terkunci'} />
          <KV k="Didapat" v={earned ? (b.id === 'vision' ? 'Lewat asesmen coach' : 'Musim Perdana 2026') : 'Belum'} />
        </div>
      } />
      <Section title="Progres" ink>
        <div className="row" style={{ justifyContent: 'space-between' }}><b>{b.progress}</b><span className="num mut">{Math.round(pct)}%</span></div>
        <Bar value={pct} color={tierColor} label={`Progres ${Math.round(pct)} persen`} />
        <Go href={b.cat === 'train' ? '/player/riwayat' : metricHref(BADGE_METRIC[b.cat])} className="chip" style={{ alignSelf: 'flex-start' }}>Lihat data yang dihitung</Go>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {TIERS.slice(1).map(([n, c], i) => <span key={n} title={`Tingkat ${n}`} className="pill" style={{ background: earned && i + 1 <= b.tier ? c : 'rgba(255,255,255,0.08)', color: earned && i + 1 <= b.tier ? '#111111' : '#BDB7B0' }}>{n}</span>)}
        </div>
      </Section>
      <Section title="Cara mendapatkan" ink>
        <p style={{ fontSize: 14 }}>{b.id === 'vision' ? 'Coach memberikan badge ini lewat asesmen bulanan saat kamu sering membaca rotasi lawan dan memberi umpan yang tepat.' : `${b.desc} Statistik dari scorer resmi dan absensi coach dihitung otomatis setiap selesai laga atau sesi.`}</p>
      </Section>
      <Section title="Badge lain di kategori ini" ink>
        {same.map((x, i) => (
          <Go key={x.id} href={detail('badge', x.id)} className="row" style={{ padding: '6px 0', borderTop: i ? '1px solid rgba(255,255,255,0.1)' : undefined }}>
            <span className="grow" style={{ fontWeight: 600 }}>{x.name}</span>
            <span className="mut" style={{ fontSize: 12 }}>{state.badges.includes(x.id) ? TIERS[x.tier][0] : 'Terkunci'}</span>
          </Go>
        ))}
      </Section>
    </Shell>
  );
}

/* ---------------- class ---------------- */

export function ClassView({ id }: P) {
  const { state } = useStore();
  const { joinWaitlist, leaveWaitlist } = useActions();
  const [sheet, setSheet] = useState(false);
  const k = CLASSES.find((x) => x.id === id);
  if (!k) return <Missing kind="class" />;
  const coach = PEOPLE[k.coach as keyof typeof PEOPLE];
  const full = k.taken >= k.seats;
  const waiting = state.waitlist.includes(k.id);
  return (
    <Shell kind="class" lbl={`Kelas · ${k.level}`} title={k.title}>
      <Hero img={k.img} alt={`Lapangan kelas ${k.title}`}>
        <Pill tone={full ? 'warn' : 'ok'}>{full ? 'Kelas penuh' : `${k.seats - k.taken} kursi tersisa`}</Pill>
        <b style={{ fontSize: 20 }}>{k.schedule}</b>
        <span style={{ fontSize: 13, opacity: 0.85 }}>{k.venue}</span>
      </Hero>
      <Section title="Jadwal dan harga">
        <Facts rows={[['Jadwal', k.schedule], ['Tempat', k.venue], ['Level', k.level], ['Harga paket', rp(k.price)], ['XP untuk anak', `${fmt(Math.round(k.price * 0.03))} XP`]]} />
      </Section>
      <Section title="Coach">
        <GoRow href={detail('coach', k.coach)} first>
          <Avatar src={coach.photo} alt="" size={40} />
          <span className="grow"><b style={{ display: 'block' }}>{coach.name}</b><span className="mut" style={{ fontSize: 12 }}>{COACHES[k.coach as keyof typeof COACHES].license}</span></span>
        </GoRow>
      </Section>
      <Section title="Kursi">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="num" style={BIG}>{k.taken}<span className="mut" style={{ fontSize: 16 }}>/{k.seats}</span></span>
          {waiting && <Pill tone="ok">Kamu di waitlist</Pill>}
        </div>
        <Bar value={(k.taken / k.seats) * 100} label={`${k.taken} dari ${k.seats} kursi terisi`} />
        {full && <button type="button" className={waiting ? 'chip' : 'btn ink-btn center'} style={waiting ? { alignSelf: 'flex-start' } : undefined} onClick={() => setSheet(true)}>{waiting ? 'Keluar dari waitlist' : 'Masuk waitlist'}</button>}
      </Section>
      {!full && <ArrowButton href="/wali/kelas">Booking kelas</ArrowButton>}
      <Sheet open={sheet} onClose={() => setSheet(false)} title={waiting ? 'Keluar dari waitlist?' : 'Masuk waitlist?'}
        actions={<>
          <button type="button" className="btn center" onClick={() => { if (waiting) leaveWaitlist(k.id); else joinWaitlist(k.id, k.title); setSheet(false); }}>{waiting ? 'Ya, keluar' : 'Masuk waitlist'}</button>
          <button type="button" className="btn ink-btn center" onClick={() => setSheet(false)}>Batal</button>
        </>}>
        <KV k="Kelas" v={k.title} />
        <KV k="Jadwal" v={k.schedule} />
        <KV k="Harga bila dapat kursi" v={rp(k.price)} />
        <p className="mut" style={{ fontSize: 13 }}>{waiting ? 'Tempatmu di antrean dilepas dan diberikan ke keluarga berikutnya.' : 'Belum ada biaya sekarang. Saat kursi kosong, Ibu Sari mendapat notifikasi dan punya 24 jam untuk membayar.'}</p>
      </Sheet>
    </Shell>
  );
}

/* ---------------- news ---------------- */

export function NewsView({ id }: P) {
  const n = NEWS.find((x) => x.id === id);
  if (!n) return <Missing kind="news" />;
  return (
    <Shell kind="news" lbl={`${n.tag} · ${n.date}`} title={n.title}>
      <Hero img={n.img} alt={n.title} height={200}>
        <Pill tone="ink">{n.tag}</Pill>
        <span style={{ fontSize: 13 }}>OBL Newsroom · {n.date}</span>
      </Hero>
      <Section title="Berita">
        <p style={{ fontSize: 15, lineHeight: 1.5 }}>{n.body}</p>
      </Section>
      <Section title="Berita lain">
        {NEWS.filter((x) => x.id !== n.id).map((x, i) => (
          <GoRow key={x.id} href={detail('news', x.id)} first={i === 0}>
            <span className="grow"><b style={{ display: 'block' }}>{x.title}</b><span className="mut" style={{ fontSize: 12 }}>{x.tag} · {x.date}</span></span>
          </GoRow>
        ))}
      </Section>
    </Shell>
  );
}

/* ---------------- product ---------------- */

/** The full product page lives with its role: the marketplace view for families, the management view for the tenant. */
export function ProductView({ id }: P) {
  const { state, ready } = useStore();
  const router = useRouter();
  const target = state.role === 'tenant' ? `/tenant/produk/${id}` : `/player/wallet/tukar/${id}`;
  useEffect(() => {
    if (ready) router.replace(target);
  }, [ready, router, target]);
  return (
    <Shell kind="product" lbl="Katalog" title="Membuka produk">
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <b>Memuat halaman produk</b>
        <Link href={target} className="mut" style={{ fontSize: 13 }}>Ketuk di sini bila tidak terbuka otomatis ↗</Link>
      </div>
    </Shell>
  );
}

/* ---------------- consent ---------------- */

export function ConsentView({ id }: P) {
  const { state, ready } = useStore();
  const { decide } = useActions();
  const [ask, setAsk] = useState<'approved' | 'declined' | null>(null);
  const c = state.consents.find((x) => x.id === id);
  if (!c) return ready ? <Missing kind="consent" /> : null;
  const reg = c.unlocks ? state.registrations.find((r) => r.code === c.unlocks) : undefined;
  const label = { pending: 'Menunggu jawaban', approved: 'Disetujui', declined: 'Ditolak' }[c.status];
  const canDecide = state.role === 'wali' && c.status === 'pending';
  return (
    <Shell kind="consent" lbl={`Permintaan izin · ${c.from}`} title={c.title}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Pill tone={c.status === 'approved' ? 'ok' : c.status === 'declined' ? 'warn' : 'muted'}>{label}</Pill>
        <b style={{ fontSize: 18 }}>{c.title}</b>
        <span className="mut" style={{ fontSize: 13 }}>{c.meta}</span>
      </div>
      <Section title="Rincian">
        <Facts rows={[['Dari', <Ent key="f" href={fromHref(c.from)}>{c.from}</Ent>], ['Untuk anak', <Ent key="c" href={detail('player', c.child.toLowerCase())}>{c.child} Pratama</Ent>], ['Wali', <Ent key="w" href={detail('person', 'sari')}>Sari Pratama</Ent>], ['Status', label]]} />
      </Section>
      <Section title="Anak">
        <GoRow href={detail('player', c.child.toLowerCase())} first>
          <Avatar src={c.child === 'Raka' ? '/img/av-raka.jpg' : '/img/av-nadia.jpg'} alt="" size={40} />
          <span className="grow"><b style={{ display: 'block' }}>{c.child} Pratama</b><span className="mut" style={{ fontSize: 12 }}>Wali: Sari Pratama</span></span>
        </GoRow>
      </Section>
      <Section title="Yang kamu setujui">
        <p style={{ fontSize: 14 }}>{c.from === 'OBL' ? 'Anak ikut kegiatan OBL sesuai jadwal, data latihan dan statistik dicatat di Paspor OG, dan coach OBL boleh menghubungi wali soal jadwal.' : c.from === 'Coach Dimas' ? 'Anak ikut sesi tambahan di luar jadwal kelas. Coach mengirim absensi dan catatan setelah sesi.' : 'Klub boleh memuat foto anak di akun media klub. Wali bisa mencabut izin ini di Akun.'}</p>
        {reg && <Go href={detail('registration', reg.regNo)} className="chip" style={{ alignSelf: 'flex-start' }}>Lihat pendaftaran {reg.regNo}</Go>}
      </Section>
      {canDecide && (
        <div className="grid2">
          <button type="button" className="btn ink-btn center" onClick={() => setAsk('declined')}>Tolak</button>
          <button type="button" className="btn ok center" onClick={() => setAsk('approved')}>Setujui</button>
        </div>
      )}
      {!canDecide && c.status === 'pending' && <p className="mut" style={{ fontSize: 13 }}>Hanya wali {c.child} yang bisa menjawab permintaan ini.</p>}
      <Sheet open={!!ask} onClose={() => setAsk(null)} title={ask === 'approved' ? 'Setujui izin ini?' : 'Tolak izin ini?'}
        actions={<>
          <button type="button" className={ask === 'approved' ? 'btn ok center' : 'btn center'} onClick={() => { if (ask) decide(c.id, ask); setAsk(null); }}>{ask === 'approved' ? 'Ya, setujui' : 'Ya, tolak'}</button>
          <button type="button" className="btn ink-btn center" onClick={() => setAsk(null)}>Batal</button>
        </>}>
        <KV k="Permintaan" v={c.title} />
        <KV k="Dari" v={c.from} />
        <KV k="Anak" v={`${c.child} Pratama`} />
        <p className="mut" style={{ fontSize: 13 }}>{ask === 'approved'
          ? `${c.from} langsung menerima jawabanmu.${reg ? ` Pendaftaran ${reg.regNo} lanjut ke tinjauan Admin OBL.` : ''}`
          : `${c.from} menerima penolakanmu.${reg ? ` Pendaftaran ${reg.regNo} berhenti dan tidak diteruskan ke OBL.` : ''}`}</p>
      </Sheet>
    </Shell>
  );
}

/* ---------------- bill ---------------- */

export function BillView({ id }: P) {
  const { state, ready } = useStore();
  const b = state.bills[Number(id)];
  if (!b || !/^\d+$/.test(id)) return ready ? <Missing kind="bill" /> : null;
  const xp = Math.round(b.amount * 0.03);
  const billClass = CLASSES.find((k) => b.title.toLowerCase().startsWith(k.title.toLowerCase().split(' & ')[0]));
  const inv = `INV-2026-${String(state.bills.length - Number(id)).padStart(4, '0')}`;
  return (
    <Shell kind="bill" lbl={`Tagihan · ${inv}`} title={b.title}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Pill tone="ok">{b.status}</Pill>
        <span className="num" style={{ fontSize: 36, fontWeight: 700, lineHeight: 1 }}>{rp(b.amount)}</span>
        <span className="mut" style={{ fontSize: 13 }}>{b.meta}</span>
      </div>
      <Section title="Rincian">
        <Facts rows={[['Nomor tagihan', inv], ['Untuk', billClass ? <Ent key="k" href={detail('class', billClass.id)}>{b.title}</Ent> : b.title], ['Anak', <Ent key="a" href={detail('player', /Nadia/.test(b.title) ? 'nadia' : 'raka')}>{/Nadia/.test(b.title) ? 'Nadia' : 'Raka'} Pratama</Ent>], ['Paket', b.meta], ['Dibayar oleh', <Ent key="p" href={detail('person', 'sari')}>Sari Pratama</Ent>], ['Metode', 'QRIS · Bank Jago'], ['Total dibayar', rp(b.amount)]]} />
      </Section>
      <Section title="XP untuk anak">
        <Go href={state.role === 'player' ? '/player/wallet' : detail('player', 'raka')} className="row" label={`${fmt(xp)} XP masuk ke Wallet Raka`}><span className="num" style={BIG}>+{fmt(xp)}</span><span className="mut grow" style={{ fontSize: 13 }}>XP masuk ke Wallet Raka (3% dari pembayaran). Saldo sekarang {fmt(state.xp)} XP ↗</span></Go>
      </Section>
      {state.bills.length > 1 && (
        <Section title="Tagihan lain">
          {state.bills.map((x, i) => i === Number(id) ? null : (
            <GoRow key={i} href={detail('bill', i)} first={i === (Number(id) === 0 ? 1 : 0)}>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{x.title}</b><span className="mut" style={{ fontSize: 12 }}>{x.meta}</span></span>
              <span className="num">{rp(x.amount)}</span>
            </GoRow>
          ))}
        </Section>
      )}
      <Section title="Bantuan">
        <p className="mut" style={{ fontSize: 13 }}>Pembatalan sampai H-2 sesi pertama dikembalikan penuh. Sebutkan nomor tagihan {inv}.</p>
        <ContactSheet name="Tim OBL" role="Layanan wali" phone="0811-xxxx-0626" email="halo@obl.id" className="chip" style={{ alignSelf: 'flex-start' }}>Hubungi OBL</ContactSheet>
      </Section>
    </Shell>
  );
}

/* ---------------- redemption ---------------- */

export function RedemptionView({ id }: P) {
  const { state, ready } = useStore();
  const router = useRouter();
  const r = state.redemptions.find((x) => x.code === id);
  if (!r) return ready ? <Missing kind="redemption" /> : null;
  const done = r.status === 'Diserahkan';
  return (
    <Shell kind="redemption" lbl="Voucher penukaran" title={r.name}>
      <FlipCard height={300} label="Balik voucher" front={
        <div className={'accent' + (done ? '' : ' sheen')} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10, padding: 22 }}>
          <span className="lbl" style={{ color: '#FFE2D4' }}>Voucher OG · ketuk untuk QR</span>
          <b style={{ fontSize: 24, lineHeight: 1.1 }}>{r.name}</b>
          <span className="num" style={{ fontSize: 30, fontWeight: 700 }}><CountUp value={r.cost} /> XP</span>
          <Pill tone={done ? 'ok' : 'ink'}>{r.status}</Pill>
        </div>
      } back={
        <div className="ink" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 24 }}>
          <Go href={`/player/wallet/voucher/${r.code}`} label={`Buka voucher ${r.code} layar penuh`} style={{ background: '#ffffff', padding: 10, borderRadius: 16, display: 'flex' }}><QR value={r.code} size={170} /></Go>
          <span className="num" style={{ fontSize: 30, fontWeight: 700, letterSpacing: '0.06em' }}>{r.code}</span>
        </div>
      } />
      <Section title="Rincian">
        <Facts rows={[['Item', <Ent key="i" href={detail('product', r.itemId)}>{r.name}</Ent>], ['Harga', `${fmt(r.cost)} XP`], ['Pemain', <Ent key="p" href={detail('player', 'raka')}>Raka Pratama</Ent>], ['Status', r.status]]} />
        <Go href={detail('product', r.itemId)} className="chip" style={{ alignSelf: 'flex-start' }}>Lihat item</Go>
      </Section>
      {state.redemptions.length > 1 && (
        <Section title="Voucher lain">
          {state.redemptions.filter((x) => x.code !== r.code).map((x) => (
            <SwipeRow key={x.code} right={{ label: 'Tampilkan QR', icon: 'qr', tone: 'ink', onAction: () => router.push(`/player/wallet/voucher/${x.code}`) }}>
              <GoRow href={detail('redemption', x.code)} first>
                <span className="grow"><b className="num" style={{ display: 'block', fontSize: 14 }}>{x.code}</b><span className="mut" style={{ fontSize: 12 }}>{x.name}</span></span>
                <Pill tone={x.status === 'Diserahkan' ? 'ok' : 'warn'}>{x.status}</Pill>
              </GoRow>
            </SwipeRow>
          ))}
          <SwipeHint text="geser kiri untuk QR" />
        </Section>
      )}
      <Section title="Cara pakai">
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
          <li>Datang ke booth tenant di GOR saat laga atau latihan.</li>
          <li>Sebutkan atau tunjukkan kode {r.code}.</li>
          <li>Tenant mengecek kode lalu menyerahkan barang. Status berubah jadi Diserahkan.</li>
        </ol>
      </Section>
      {done && <p className="card mut" style={{ fontSize: 14 }}>Barang sudah diserahkan. Kode ini tidak bisa dipakai lagi.</p>}
      <ArrowButton href={`/player/wallet/voucher/${r.code}`}>Buka voucher</ArrowButton>
    </Shell>
  );
}

/* ---------------- registration ---------------- */

const REG_STEPS = ['Formulir dikirim', 'Menunggu izin wali', 'Izin wali diberikan', 'Ditinjau Admin OBL', 'Keputusan OBL'];

export function RegistrationView({ id }: P) {
  const { state, ready } = useStore();
  const r = findRegistration(state, id);
  if (!r) return ready ? <Missing kind="registration" /> : null;
  const bad = r.status.startsWith('Ditolak');
  const f = r.form;
  return (
    <Shell kind="registration" lbl={`Pendaftaran · ${r.regNo}`} title={r.player}>
      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Pill tone={r.status === 'Diterima' ? 'ok' : bad ? 'warn' : 'muted'}>{r.status}</Pill>
        <b style={{ fontSize: 18 }}>{r.title}</b>
        <span className="mut" style={{ fontSize: 13 }}>{r.meta} · dikirim {r.submittedAt}</span>
        {r.note && <p style={{ fontSize: 14 }}>Catatan OBL: {r.note}</p>}
      </div>
      <Section title="Status">
        <Track steps={REG_STEPS} step={r.step} />
      </Section>
      <Section title="Data formulir">
        {f ? <Facts rows={[['Nama', <Ent key="n" href={detail('player', personId(f.child))}>{f.child}</Ent>], ['Tanggal lahir', f.birth], ['Sekolah', f.school], ['Posisi', f.position], ['Ukuran jersey', f.size], ['Wali', <Ent key="w" href={detail('person', personId(f.guardian))}>{f.guardian}</Ent>], ['HP wali', <ContactSheet key="h" name={f.guardian} role={`Wali ${f.child}`} phone={f.guardianPhone} style={{ background: 'none', border: 0, padding: 0, color: '#A3350F', textDecoration: 'underline', fontSize: 14, fontWeight: 600 }}>{f.guardianPhone}</ContactSheet>], ['Sumber', f.source]]} />
          : <p className="mut" style={{ fontSize: 14 }}>Didaftarkan dari Kompetisi di aplikasi. Data diambil dari Paspor OG pemain.</p>}
      </Section>
      {(() => {
        const c = state.consents.find((x) => x.unlocks === r.code && r.player === 'Raka Pratama');
        return c && (
          <Section title="Izin wali">
            <GoRow href={detail('consent', c.id)} first>
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{c.title}</b><span className="mut" style={{ fontSize: 12 }}>Sari Pratama · {c.meta}</span></span>
              <Pill tone={c.status === 'approved' ? 'ok' : c.status === 'declined' ? 'warn' : 'muted'}>{{ pending: 'Menunggu', approved: 'Disetujui', declined: 'Ditolak' }[c.status]}</Pill>
            </GoRow>
          </Section>
        );
      })()}
      <Section title="Event">
        <GoRow href={detail('event', r.code)} first>
          <span className="grow"><b style={{ display: 'block' }}>{r.title}</b><span className="mut" style={{ fontSize: 12 }}>{r.code}</span></span>
        </GoRow>
      </Section>
      <Link href={`/daftar/selesai/${r.regNo}`} className="btn ink-btn center">Bukti pendaftaran</Link>
    </Shell>
  );
}
