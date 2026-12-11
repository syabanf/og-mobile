'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type CSSProperties } from 'react';
import { Avatar, CountUp, FlipCard, Go, Icon, KV, NAV, Pill, QR, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { BADGES, RAKA, TIERS, detail, rp } from '@/lib/data';
import { useActions, useStore, type DemoState, type Role } from '@/lib/store';
import { activityHref } from '../detail/[kind]/[id]/parts';

interface Contact { phone: string; email: string; city: string }
interface Linked { name: string; meta: string; photo?: string; href: string }

const PROFILES: Record<Role, { name: string; photo?: string; role: string; ogId: string; since: string; contact: Contact; linked: Linked[] }> = {
  player: {
    name: 'Raka Pratama', photo: '/img/av-raka.jpg', role: 'Player · U15 Garuda Muda BC', ogId: 'OG-7KQ4M2', since: 'Aktif sejak Agu 2025',
    contact: { phone: '0812-xxxx-7720', email: 'raka.pratama@og.id', city: 'Jakarta Timur' },
    linked: [
      { name: 'Sari Pratama', meta: 'Wali · menyetujui izin dan pembayaran', photo: '/img/av-sari.jpg', href: detail('person', 'sari') },
      { name: 'Dimas Hartono', meta: 'Coach U15 · Garuda Muda BC', photo: '/img/av-dimas.jpg', href: detail('coach', 'dimas') }
    ]
  },
  wali: {
    name: 'Sari Pratama', photo: '/img/av-sari.jpg', role: 'Wali · 2 anak terdaftar', ogId: 'OG-3SP9K1', since: 'Aktif sejak Agu 2025',
    contact: { phone: '0812-xxxx-4410', email: 'sari.pratama@gmail.com', city: 'Jakarta Timur' },
    linked: [
      { name: 'Raka Pratama', meta: 'Anak · 14 th · U15 Garuda Muda BC', photo: '/img/av-raka.jpg', href: detail('player', 'raka') },
      { name: 'Nadia Pratama', meta: 'Anak · 11 th · calon peserta Camp Bandung', photo: '/img/av-nadia.jpg', href: detail('player', 'nadia') }
    ]
  },
  coach: {
    name: 'Dimas Hartono', photo: '/img/av-dimas.jpg', role: 'Coach · Lisensi B Perbasi', ogId: 'OG-5DH2R8', since: 'Coach OBL sejak 2021',
    contact: { phone: '0813-xxxx-1186', email: 'dimas.hartono@og.id', city: 'Jakarta Pusat' },
    linked: [
      { name: 'Raka Pratama', meta: 'Tim U15 · #7 point guard', photo: '/img/av-raka.jpg', href: detail('player', 'raka') },
      { name: 'Bima Santoso', meta: 'Tim U15 · forward', href: detail('player', 'bima') },
      { name: 'Kevin Halim', meta: 'Tim U15 · center', href: detail('player', 'kevin') },
      { name: 'Gilang Ramadhan', meta: 'Tim U15 · guard', href: detail('player', 'gilang') }
    ]
  },
  klub: {
    name: 'Andi Wijaya', role: 'Pemilik · Garuda Muda BC', ogId: 'OG-9AW4C3', since: 'Klub terdaftar sejak 2019',
    contact: { phone: '0811-xxxx-5002', email: 'andi@garudamuda.id', city: 'Jakarta Timur' },
    linked: [
      { name: 'Dimas Hartono', meta: 'Coach U15', photo: '/img/av-dimas.jpg', href: detail('coach', 'dimas') },
      { name: 'Rina Kartika', meta: 'Coach U15 dan U12', photo: '/img/av-rina.jpg', href: detail('coach', 'rina') },
      { name: 'Raka Pratama', meta: 'Pemain U15 · #7', photo: '/img/av-raka.jpg', href: detail('player', 'raka') }
    ]
  },
  tenant: {
    name: 'Vibe Sportswear', role: 'Tenant · mitra merchandise OBL', ogId: 'OG-T-VB21', since: 'Mitra sejak Okt 2026',
    contact: { phone: '021-xxxx-8890', email: 'halo@vibesportswear.id', city: 'Jakarta Selatan' },
    linked: [
      { name: 'Jersey latihan OBL', meta: 'Produk aktif · 45.000 XP', href: detail('product', 'j') },
      { name: 'Kaos kaki grip OBL', meta: 'Produk aktif · 8.000 XP', href: detail('product', 's') }
    ]
  },
  admin: {
    name: 'Rizky Ananda', role: 'Admin OBL · Jakarta', ogId: 'OG-ADM-04', since: 'Admin sejak Sep 2026',
    contact: { phone: '0817-xxxx-3091', email: 'rizky@obl.id', city: 'Jakarta Pusat' },
    linked: [
      { name: 'OBL U15 Open Trial Jakarta 2026', meta: 'Event yang kamu kelola', href: detail('event', 'TRIAL-JKT-2026') },
      { name: 'Musim Perdana U16 Putra Jakarta', meta: 'Event yang kamu kelola', href: detail('event', 'OBL-U16-JKT') }
    ]
  }
};

const LINKED_TITLE: Record<Role, string> = {
  player: 'Wali dan coach', wali: 'Anak terhubung', coach: 'Tim U15 Garuda Muda BC', klub: 'Coach dan pemain', tenant: 'Produk di katalog', admin: 'Event yang dikelola'
};

const NOTIFS: Record<Role, string[]> = {
  player: ['Jadwal latihan dan laga', 'Feedback coach', 'Kode voucher siap diambil'],
  wali: ['Permintaan izin baru', 'Absensi dan feedback anak', 'Tagihan kelas'],
  coach: ['Jawaban izin dari wali', 'Pengingat absensi', 'Pesan dari klub'],
  klub: ['Pendaftaran liga', 'Permintaan transfer', 'Undangan coach'],
  tenant: ['Penukaran baru', 'Stok menipis', 'Laporan payout mingguan'],
  admin: ['Pendaftaran masuk', 'Kuota event hampir penuh', 'Laporan harian']
};

const PRIVACY: [keyof DemoState['privacy'], string, string][] = [
  ['publicStats', 'Statistik publik', 'Poin, assist dan skor OBL tampil di halaman publik OBL.'],
  ['mediaPhotos', 'Foto di media', 'Klub dan OBL boleh memuat foto laga di Instagram.'],
  ['scouts', 'Akses scout', 'Scout klub dan sekolah terverifikasi bisa melihat profil lengkap.']
];

const DEVICES = [
  ['iPhone 13 · Safari', 'Jakarta · perangkat ini', true],
  ['Samsung Tab A8 · Chrome', 'Jakarta · 3 hari lalu', false]
] as const;

const FAQ = [
  ['Bagaimana cara ganti peran?', 'Satu akun OG bisa punya beberapa peran. Ketuk Ganti peran lalu pilih peran lain.'],
  ['Siapa yang bisa melihat data anak?', 'Wali menentukan lewat Privasi data anak. Coach dan admin OBL tetap melihat data latihan untuk keperluan pembinaan.'],
  ['Lupa PIN, apa yang harus dilakukan?', 'Ketuk Ganti PIN. Kode verifikasi dikirim ke nomor HP yang terdaftar.']
];

const ROW: CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0' };
const LINE: CSSProperties = { borderTop: '1px solid rgba(17,17,17,0.08)' };
const INPUT: CSSProperties = { height: 44, borderRadius: 14, border: '1px solid rgba(17,17,17,0.14)', background: 'rgba(255,255,255,0.8)', padding: '0 14px', fontSize: 15, fontFamily: 'inherit', width: '100%', color: '#111111' };

const FIELDS = [['phone', 'Nomor HP', 'tel'], ['email', 'Email', 'email'], ['city', 'Kota', 'text']] as const;

/** First invalid field and its message, or null when the form can be saved. */
function validate(c: Contact): [keyof Contact, string] | null {
  if (c.phone.replace(/\D/g, '').length < 10 && !c.phone.includes('x')) return ['phone', 'Nomor HP minimal 10 digit.'];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return ['email', 'Format email belum benar, contoh nama@gmail.com.'];
  if (c.city.trim().length < 3) return ['city', 'Isi nama kota.'];
  return null;
}

function Initials({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.34, fontWeight: 700, background: '#C94417', color: '#ffffff' }}>
      {name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
    </span>
  );
}

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      style={{ width: 48, height: 28, borderRadius: 14, border: 0, padding: 3, flex: 'none', cursor: 'pointer', background: on ? '#1E6B3A' : 'rgba(17,17,17,0.18)', display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', transition: 'background .2s' }}>
      <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }} />
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <h2 className="lbl" style={{ marginTop: 4 }}>{title}</h2>
      <div className="card" style={{ padding: '4px 18px' }}>{children}</div>
    </section>
  );
}

const MONTH_IDX = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** '30 Jun 2027' to a timestamp, for sorting contract end dates. */
const toDate = (s: string) => { const [d, m, y] = s.split(' '); return new Date(Number(y), MONTH_IDX.indexOf(m), Number(d)).getTime(); };

const TOPICS = ['Pendaftaran event', 'Pembayaran kelas', 'Data anak dan privasi', 'Lainnya'];

type SheetKind = 'edit' | 'out' | 'pin' | 'help' | 'qr' | 'reset' | { device: string } | { ticket: string } | { delTicket: string };
type Pin = { old: string; next: string; again: string };

function pinError(p: Pin): [keyof Pin, string] | null {
  if (!/^\d{6}$/.test(p.old)) return ['old', 'PIN lama terdiri dari 6 angka.'];
  if (!/^\d{6}$/.test(p.next)) return ['next', 'PIN baru harus 6 angka.'];
  if (p.next === p.old) return ['next', 'PIN baru tidak boleh sama dengan PIN lama.'];
  if (/^(\d)\1{5}$/.test(p.next) || p.next === '123456') return ['next', 'PIN terlalu mudah ditebak.'];
  if (p.again !== p.next) return ['again', 'Konfirmasi PIN belum sama.'];
  return null;
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <label htmlFor={id} style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12, fontWeight: 600 }}>
      {label}
      {children}
      {error && <span id={id + '-err'} role="alert" style={{ color: '#8E2F0C', fontWeight: 600 }}>{error}</span>}
    </label>
  );
}

const BTN_ROW: CSSProperties = { ...ROW, width: '100%', background: 'none', border: 0, cursor: 'pointer', fontFamily: 'inherit', color: 'inherit', textAlign: 'left' };

export default function Akun() {
  const { state, ready, notify, reset } = useStore();
  const { setPrivacy, logout, addItem, updateItem, removeItem } = useActions();
  const router = useRouter();
  const role = state.role;
  const [draft, setDraft] = useState<Contact | null>(null);
  const [notifs, setNotifs] = useState<Record<string, boolean>>({});
  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [pin, setPin] = useState<Pin>({ old: '', next: '', again: '' });
  const [help, setHelp] = useState({ topic: TOPICS[0], message: '' });
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (ready && !role) router.replace('/');
  }, [ready, role, router]);

  if (!role) return <Screen noTab><span className="lbl">Mengalihkan ke layar Masuk</span></Screen>;

  const p = PROFILES[role];
  const saved = (state.items.profile ?? []).find((x) => x.role === role);
  const contact: Contact = saved ? { phone: String(saved.phone ?? p.contact.phone), email: String(saved.email ?? p.contact.email), city: String(saved.city ?? p.contact.city) } : p.contact;
  const devicesOut = (saved?.devicesOut as string[] | undefined) ?? [];
  const devices = DEVICES.filter(([name]) => !devicesOut.includes(name));
  const tickets = (state.items.akunTickets ?? []).filter((t) => t.role === role);
  const activity = state.activity.filter((a) => a.role === role).slice(0, 5);
  const childData = role === 'wali' || role === 'player';
  const vouchers = state.redemptions.filter((r) => r.status === 'Siap diambil').length;

  const invalid = draft && validate(draft);
  const pinErr = pinError(pin);
  const helpErr = help.message.trim().length < 15 ? 'Tulis pertanyaanmu minimal 15 karakter supaya tim OBL bisa langsung membantu.' : null;
  const close = () => { setSheet(null); setDraft(null); setTouched(false); };
  const open = (k: SheetKind) => { setTouched(false); setSheet(k); };

  /** Profile fields live in state.items.profile, one record per role. */
  const saveProfile = (fields: Record<string, string | string[]>, label: string) => {
    if (saved) updateItem('profile', saved.id, fields, role, label);
    else addItem('profile', { role, ...fields }, role, label);
  };

  const save = () => {
    if (!draft || invalid) return;
    saveProfile({ ...draft }, 'Profil');
    close();
  };

  const savePin = () => {
    if (pinErr) return setTouched(true);
    const d = new Date();
    saveProfile({ pinChangedAt: `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()]} ${d.getFullYear()}` }, 'PIN akun');
    setPin({ old: '', next: '', again: '' });
    close();
  };

  const sendHelp = () => {
    if (helpErr) return setTouched(true);
    addItem('akunTickets', { role, topic: help.topic, message: help.message.trim(), status: 'Terkirim' }, role, 'Pesan ke OBL');
    setHelp({ topic: TOPICS[0], message: '' });
    close();
  };

  const signOut = () => {
    logout();
    router.replace('/');
  };

  const device = sheet && typeof sheet === 'object' && 'device' in sheet ? sheet.device : null;
  const ticket = sheet && typeof sheet === 'object' && 'ticket' in sheet ? tickets.find((t) => t.id === sheet.ticket) : undefined;
  const delTicket = sheet && typeof sheet === 'object' && 'delTicket' in sheet ? tickets.find((t) => t.id === sheet.delTicket) : undefined;
  const cancel = <button type="button" className="btn ink-btn center" onClick={close}>Batal</button>;

  return (
    <Screen role={role} tab="/akun">
      <div><span className="lbl">Akun OG</span><h1 className="h1">Profil</h1></div>

      <Tilt max={role === 'player' ? 0 : 6} className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="row">
          {p.photo ? <Avatar src={p.photo} alt={`Foto ${p.name}`} size={64} /> : <Initials name={p.name} size={64} />}
          <div className="grow">
            <b style={{ fontSize: 20, display: 'block', lineHeight: 1.1 }}>{p.name}</b>
            <span className="mut" style={{ fontSize: 13 }}>{p.role}</span>
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="glass-dark num" onClick={() => open('qr')} style={{ padding: '6px 12px', fontSize: 13, color: 'inherit', cursor: 'pointer', fontFamily: 'var(--font-mono), monospace' }} aria-label={`OG ID ${p.ogId}, tampilkan QR`}>{p.ogId} ↗</button>
          <span className="mut" style={{ fontSize: 12 }}>{p.since}</span>
        </div>
        <div className="divider" />
        <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', gap: '6px 14px', fontSize: 14 }}>
          <dt className="mut">HP</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{contact.phone}</dd>
          <dt className="mut">Email</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{contact.email}</dd>
          <dt className="mut">Kota</dt><dd style={{ margin: 0 }}>{contact.city}</dd>
        </dl>
        <button type="button" className="chip" style={{ alignSelf: 'flex-start' }} onClick={() => { setDraft(contact); open('edit'); }}>Edit profil</button>
      </Tilt>

      {role === 'player' && (
        <>
          <Tilt>
            <FlipCard height={190} label="Balik Paspor OG" front={
              <div className="accent sheen" style={{ padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <span className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="lbl" style={{ color: '#FFE2D4' }}>Paspor OG · OBL</span>
                  <Icon name="card" size={26} />
                </span>
                <span>
                  <b style={{ display: 'block', fontSize: 24, textTransform: 'uppercase', lineHeight: 1 }}>{p.name}</b>
                  <span style={{ fontSize: 13, opacity: 0.9 }}>#{RAKA.no} · {RAKA.position} · {RAKA.team}</span>
                </span>
                <span className="row" style={{ justifyContent: 'space-between', paddingRight: 40 }}>
                  <span className="num" style={{ fontSize: 13 }}>Skor OBL <b style={{ fontSize: 20 }}><CountUp value={RAKA.score} /></b></span>
                  <Go href="/player/paspor" className="chip" style={{ height: 32, background: '#ffffff', color: '#A3350F' }}>Buka Paspor ↗</Go>
                </span>
              </div>
            } back={
              <div className="ink" style={{ display: 'flex', alignItems: 'center', gap: 16, borderRadius: 24 }}>
                <span style={{ background: '#ffffff', padding: 8, borderRadius: 14, display: 'flex', flex: 'none' }}><QR value={p.ogId} size={120} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="lbl">ID anggota</span>
                  <b className="num" style={{ fontSize: 20 }}>{p.ogId}</b>
                  <span className="mut" style={{ fontSize: 12 }}>Tunjukkan di meja registrasi OBL dan booth tenant.</span>
                </span>
              </div>
            } />
          </Tilt>
          <div className="grid3">
            {([['/player/riwayat', 'Riwayat', state.training.length, 'sesi'], ['/player/badge', 'Badge', state.badges.length, 'didapat'], ['/player/wallet/voucher', 'Voucher saya', vouchers, 'aktif']] as const).map(([href, label, n, unit]) => (
              <Go key={href} href={href} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <b style={{ fontSize: 14 }}>{label}</b>
                <span className="mut num" style={{ fontSize: 12 }}><CountUp value={n} /> {unit} ↗</span>
              </Go>
            ))}
          </div>
          <Section title="Badge pajangan">
            <div className="grid3" style={{ padding: '12px 0' }}>
              {BADGES.filter((b) => state.featuredBadges.includes(b.id)).map((b) => (
                <Go key={b.id} href={detail('badge', b.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center' }}>
                  <span aria-hidden="true" className="sheen" style={{ width: 52, height: 52, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: TIERS[b.tier][1], fontWeight: 700 }}>{b.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                  <b style={{ fontSize: 12, lineHeight: 1.1 }}>{b.name}</b>
                </Go>
              ))}
            </div>
            {state.featuredBadges.length === 0 && <p className="mut" style={{ fontSize: 13, paddingBottom: 12 }}>Belum ada badge yang dipajang di profilmu.</p>}
            <Go href="/player/badge/pajang" className="row" style={{ ...ROW, ...LINE }}>
              <span className="grow" style={{ fontWeight: 600 }}>Atur pajangan</span>
              <span className="mut" style={{ fontSize: 12 }}>{state.featuredBadges.length}/3</span>
              <Icon name="chevron" size={18} />
            </Go>
          </Section>
        </>
      )}

      {role === 'coach' && (() => {
        const k = state.contracts.find((x) => x.coach === 'dimas');
        if (!k) return <Go href="/coach/kontrak" className="card row"><Icon name="doc" size={26} /><span className="grow">Belum ada kontrak dari klub</span><Icon name="chevron" size={18} /></Go>;
        return (
          <FlipCard height={150} label="Balik kartu kontrak" front={
            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderRadius: 24 }}>
              <span className="row"><Icon name="doc" size={24} /><b className="grow" style={{ fontSize: 16 }}>Kontrak Garuda Muda BC</b><Pill tone={k.status === 'Aktif' ? 'ok' : 'warn'}>{k.status}</Pill></span>
              <span className="mut" style={{ fontSize: 13 }}>{k.role} · berakhir {k.end}</span>
              <Go href="/coach/kontrak" className="chip" style={{ alignSelf: 'flex-start', height: 32 }}>Buka kontrak ↗</Go>
            </div>
          } back={
            <div className="ink" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6, borderRadius: 24, fontSize: 14 }}>
              <KV k="Periode" v={`${k.start} sampai ${k.end}`} />
              <KV k="Tim" v={k.teams.join(', ') || 'Belum ditentukan'} />
              <KV k="Sesi per bulan" v={`${k.sessionsPerMonth} sesi`} />
              <KV k="Fee bulanan" v={rp(k.fee)} />
            </div>
          } />
        );
      })()}
      {(role === 'player' || role === 'coach' || role === 'wali') && (
        <Go href="/klub-saya" className="card row" style={{ padding: '12px 16px' }}>
          <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, background: '#111', color: '#E5582B', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Klub saya</b><span className="mut" style={{ fontSize: 12.5 }}>Garuda Muda BC · kartu anggota dan info klub</span></span>
          <Icon name="chevron" size={18} />
        </Go>
      )}
      {role === 'klub' && (() => {
        const byStatus = state.contracts.reduce<Record<string, number>>((acc, c) => ({ ...acc, [c.status]: (acc[c.status] ?? 0) + 1 }), {});
        const live = state.contracts.filter((c) => c.status !== 'Berakhir' && c.status !== 'Diputus');
        const nearest = [...live].sort((a, b) => toDate(a.end) - toDate(b.end))[0];
        return (
          <Go href="/klub/kontrak" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }} label="Buka kontrak coach">
            <span className="row">
              <Icon name="doc" size={26} />
              <b className="grow" style={{ fontSize: 16 }}>Kontrak coach · {state.contracts.length}</b>
              <Icon name="chevron" size={18} />
            </span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {Object.entries(byStatus).map(([st, n]) => <Pill key={st} tone={st === 'Aktif' ? 'ok' : 'warn'}>{n} {st}</Pill>)}
            </span>
            {nearest && <span className="mut" style={{ fontSize: 13 }}>Berakhir paling dekat: {nearest.end} ({nearest.coach === 'dimas' ? 'Dimas' : nearest.coach === 'rina' ? 'Rina' : 'Yudha'})</span>}
          </Go>
        );
      })()}

      <Section title={LINKED_TITLE[role]}>
        {p.linked.map((l, i) => {
          const inner = (
            <>
              {l.photo ? <Avatar src={l.photo} alt="" size={40} /> : <Initials name={l.name} size={40} />}
              <span className="grow">
                <b style={{ display: 'block', fontSize: 15 }}>{l.name}</b>
                <span className="mut" style={{ fontSize: 12 }}>{l.meta}</span>
              </span>
              <Icon name="chevron" size={18} />
            </>
          );
          const style = { ...ROW, ...(i ? LINE : null) };
          return <Go key={l.name} href={l.href} style={style} className="row">{inner}</Go>;
        })}
      </Section>

      <Section title="Privasi data anak">
        {childData ? (
          <>
            {PRIVACY.map(([k, label, desc], i) => (
              <div key={k} style={{ ...ROW, ...(i ? LINE : null) }}>
                <span className="grow">
                  <b style={{ display: 'block', fontSize: 15 }}>{label}</b>
                  <span className="mut" style={{ fontSize: 12 }}>{desc}</span>
                </span>
                <Switch on={state.privacy[k]} label={label} onChange={(v) => setPrivacy(k, v)} />
              </div>
            ))}
            {role === 'player' && <p className="mut" style={{ fontSize: 12, padding: '0 0 12px' }}>Perubahan dari akunmu tercatat atas nama Ibu Sari sebagai wali.</p>}
          </>
        ) : (
          <Go href={detail('player', 'raka')} style={{ ...ROW, flexDirection: 'column', alignItems: 'flex-start', gap: 8 }} label="Lihat profil Raka dan pengaturan privasinya">
            <span className="mut" style={{ fontSize: 13 }}>Wali yang menentukan data anak mana yang terbuka. Pengaturan Raka saat ini:</span>
            <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {PRIVACY.map(([k, label]) => <Pill key={k} tone={state.privacy[k] ? 'ok' : 'muted'}>{label}: {state.privacy[k] ? 'boleh' : 'tertutup'}</Pill>)}
            </span>
          </Go>
        )}
      </Section>

      <Section title="Notifikasi">
        {NOTIFS[role].map((n, i) => {
          const on = notifs[n] ?? i !== 2;
          return (
            <div key={n} style={{ ...ROW, ...(i ? LINE : null) }}>
              <span className="grow" style={{ fontSize: 15, fontWeight: 600 }}>{n}</span>
              <Switch on={on} label={n} onChange={(v) => { setNotifs({ ...notifs, [n]: v }); notify(`Notifikasi ${n.toLowerCase()} ${v ? 'dinyalakan' : 'dimatikan'}.`); }} />
            </div>
          );
        })}
      </Section>

      <Section title="Aktivitas terbaru">
        {activity.length ? activity.map((a, i) => (
          <Go key={a.at + a.text} href={activityHref(a)} className="row" style={{ ...ROW, ...(i ? LINE : null), alignItems: 'flex-start' }}>
            <span className="num mut" style={{ fontSize: 12, width: 78, flex: 'none', paddingTop: 2 }}>{a.at}</span>
            <span className="grow" style={{ fontSize: 14 }}>{a.text}</span>
            <Icon name="chevron" size={16} />
          </Go>
        )) : (
          <Go href={NAV[role][1][2]} style={{ ...ROW, fontSize: 13 }} className="row">
            <span className="grow mut">Belum ada aktivitas dari peran ini. Mulai dari menu {NAV[role][1][0]}.</span>
            <Icon name="chevron" size={16} />
          </Go>
        )}
      </Section>

      <Section title="Keamanan">
        <button type="button" onClick={() => open('pin')} style={BTN_ROW}>
          <Icon name="lock" size={20} />
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Ganti PIN</b><span className="mut" style={{ fontSize: 12 }}>Terakhir diganti {String(saved?.pinChangedAt ?? '14 Okt 2026')}</span></span>
          <Icon name="chevron" size={18} />
        </button>
        {devices.map(([name, meta, current]) => (
          <div key={name} style={{ ...ROW, ...LINE }}>
            <Icon name="shield" size={20} />
            <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{name}</b><span className="mut" style={{ fontSize: 12 }}>{meta}</span></span>
            {current ? <Pill tone="ok">Aktif</Pill> : <button type="button" className="chip" style={{ height: 32 }} onClick={() => open({ device: name })}>Keluarkan</button>}
          </div>
        ))}
      </Section>

      <Section title="Bantuan">
        {FAQ.map(([q, a], i) => (
          <details key={q} style={{ padding: '12px 0', ...(i ? LINE : null) }}>
            <summary style={{ fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>{q}</summary>
            <p className="mut" style={{ fontSize: 13, marginTop: 6 }}>{a}</p>
          </details>
        ))}
        <button type="button" onClick={() => open('help')} style={{ ...BTN_ROW, ...LINE }}>
          <Icon name="megaphone" size={20} />
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Hubungi OBL</b><span className="mut" style={{ fontSize: 12 }}>Balasan lewat email dalam 1 hari kerja</span></span>
          <Icon name="chevron" size={18} />
        </button>
        {tickets.map((t) => (
          <SwipeRow key={t.id} right={{ label: 'Hapus', tone: 'danger', onAction: () => open({ delTicket: t.id }) }}>
            <button type="button" onClick={() => open({ ticket: t.id })} style={{ ...BTN_ROW, ...LINE }}>
              <Icon name="doc" size={20} />
              <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{String(t.topic)}</b><span className="mut" style={{ fontSize: 12 }}>{t.createdAt}</span></span>
              <Pill tone="warn">{String(t.status)}</Pill>
            </button>
          </SwipeRow>
        ))}
        {tickets.length > 0 && <div style={{ paddingBottom: 10 }}><SwipeHint text="geser kiri untuk hapus pesan" /></div>}
      </Section>

      <Link href="/" className="btn ink-btn center">Ganti peran</Link>
      <button type="button" className="btn center" onClick={() => open('out')} style={{ gap: 8 }}>
        <Icon name="logout" size={18} /> Keluar
      </button>
      <button type="button" className="chip" style={{ alignSelf: 'center' }} onClick={() => open('reset')}>Reset data demo</button>
      <p className="mut num" style={{ fontSize: 12, textAlign: 'center' }}>OurGames 1.0 · MVP 1</p>

      <Sheet open={sheet === 'edit'} onClose={close} title="Edit profil"
        actions={<><button type="submit" form="edit-profil" className="btn center" disabled={!!invalid}>Simpan perubahan</button>{cancel}</>}>
        {draft && (
          <form id="edit-profil" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FIELDS.map(([k, label, type]) => (
              <Field key={k} id={'f-' + k} label={label} error={invalid?.[0] === k ? invalid[1] : undefined}>
                <input id={'f-' + k} type={type} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} aria-invalid={invalid?.[0] === k} style={INPUT} />
              </Field>
            ))}
            <span className="mut" style={{ fontSize: 12 }}>Nama dan OG ID diubah lewat Admin OBL karena terhubung ke data pendaftaran.</span>
          </form>
        )}
      </Sheet>

      <Sheet open={sheet === 'pin'} onClose={close} title="Ganti PIN"
        actions={<><button type="submit" form="ganti-pin" className="btn center" disabled={!!pinErr}>Simpan PIN baru</button>{cancel}</>}>
        <form id="ganti-pin" onSubmit={(e) => { e.preventDefault(); savePin(); }} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {([['old', 'PIN lama'], ['next', 'PIN baru'], ['again', 'Ulangi PIN baru']] as const).map(([k, label]) => (
            <Field key={k} id={'pin-' + k} label={label} error={pinErr?.[0] === k && (touched || pin[k]) ? pinErr[1] : undefined}>
              <input id={'pin-' + k} type="password" inputMode="numeric" autoComplete={k === 'old' ? 'current-password' : 'new-password'} maxLength={6} value={pin[k]} onChange={(e) => setPin({ ...pin, [k]: e.target.value.replace(/\D/g, '') })} style={INPUT} />
            </Field>
          ))}
          <span className="mut" style={{ fontSize: 12 }}>PIN dipakai untuk masuk dan menyetujui pembayaran. Semua perangkat lain diminta masuk ulang.</span>
        </form>
      </Sheet>

      <Sheet open={sheet === 'help'} onClose={close} title="Hubungi OBL"
        actions={<><button type="submit" form="hubungi-obl" className="btn center" disabled={!!helpErr}>Kirim pesan</button>{cancel}</>}>
        <form id="hubungi-obl" onSubmit={(e) => { e.preventDefault(); sendHelp(); }} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Field id="help-topic" label="Topik">
            <select id="help-topic" value={help.topic} onChange={(e) => setHelp({ ...help, topic: e.target.value })} style={INPUT}>
              {TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field id="help-msg" label="Pertanyaan" error={helpErr && (touched || help.message) ? helpErr : undefined}>
            <textarea id="help-msg" rows={4} value={help.message} onChange={(e) => setHelp({ ...help, message: e.target.value })} style={{ ...INPUT, height: 'auto', padding: 12, resize: 'vertical' }} placeholder="Contoh: kapan hasil trial U15 diumumkan?" />
          </Field>
          <span className="mut" style={{ fontSize: 12 }}>Balasan dikirim ke {contact.email} dalam 1 hari kerja.</span>
        </form>
      </Sheet>

      <Sheet open={!!ticket} onClose={close} title={ticket ? String(ticket.topic) : 'Pesan'} actions={<button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>}>
        {ticket && (
          <>
            <KV k="Dikirim" v={ticket.createdAt} />
            <KV k="Status" v={String(ticket.status)} />
            <p style={{ fontSize: 14 }}>{String(ticket.message)}</p>
            <span className="mut" style={{ fontSize: 12 }}>Tim OBL membalas ke {contact.email}.</span>
          </>
        )}
      </Sheet>

      <Sheet open={!!delTicket} onClose={close} title="Hapus pesan ini?"
        actions={<><button type="button" className="btn center" onClick={() => { if (delTicket) removeItem('akunTickets', delTicket.id, role, 'Pesan ke OBL'); close(); }}>Ya, hapus</button>{cancel}</>}>
        <KV k="Topik" v={delTicket ? String(delTicket.topic) : ''} />
        <p className="mut" style={{ fontSize: 13 }}>Pesan hilang dari daftarmu. Tim OBL tetap menyimpan salinannya sampai pertanyaan dijawab.</p>
      </Sheet>

      <Sheet open={!!device} onClose={close} title="Keluarkan perangkat?"
        actions={<><button type="button" className="btn center" onClick={() => { if (device) saveProfile({ devicesOut: [...devicesOut, device] }, 'Perangkat aktif'); close(); }}>Ya, keluarkan</button>{cancel}</>}>
        <KV k="Perangkat" v={device ?? ''} />
        <p className="mut" style={{ fontSize: 13 }}>Perangkat ini harus masuk ulang dengan PIN. Pakai ini bila perangkat hilang atau bukan milikmu.</p>
      </Sheet>

      <Sheet open={sheet === 'qr'} onClose={close} title="OG ID" actions={<button type="button" className="btn ink-btn center" onClick={close}>Tutup</button>}>
        <div style={{ alignSelf: 'center', background: '#ffffff', padding: 12, borderRadius: 16 }}><QR value={p.ogId} size={180} /></div>
        <KV k="Nama" v={p.name} />
        <KV k="OG ID" v={p.ogId} strong />
        <span className="mut" style={{ fontSize: 12 }}>Tunjukkan QR ini di meja registrasi OBL atau ke petugas booth.</span>
      </Sheet>

      <Sheet open={sheet === 'reset'} onClose={close} title="Reset data demo?"
        actions={<><button type="button" className="btn center" onClick={() => { reset(); close(); notify('Data demo kembali ke kondisi awal.'); }}>Ya, reset</button>{cancel}</>}>
        <p className="mut" style={{ fontSize: 14 }}>Semua izin, absensi, feedback, XP, penukaran dan data yang kamu tambahkan kembali ke kondisi awal. Kamu kembali ke layar Masuk.</p>
      </Sheet>

      <Sheet open={sheet === 'out'} onClose={close} title="Keluar dari akun?"
        actions={<><button type="button" className="btn center" onClick={signOut}>Ya, keluar</button>{cancel}</>}>
        <p className="mut" style={{ fontSize: 14 }}>Kamu keluar sebagai {p.name}. Data demo tetap tersimpan, jadi peran lain bisa melanjutkan alur yang sama dari layar Masuk.</p>
      </Sheet>
    </Screen>
  );
}
