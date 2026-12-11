'use client';

import { useState } from 'react';
import { Avatar, CountUp, FlipCard, Go, Icon, KV, Pill, QR, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { PEOPLE, RAKA, detail, rp } from '@/lib/data';
import { rakaAttendance, useActions, useStore, type Item, type Role } from '@/lib/store';
import { ARREARS, Done, FEE, Field, INPUT, MEMBERS, OWN_CLUB, SQUAD, STANDINGS, SectionHead, clubSlug, playerHref } from '../klub/_parts';

type Member = 'player' | 'coach' | 'wali';
const MEMBER_ROLES: Role[] = ['player', 'coach', 'wali'];

/** U15 roster as members see it: Raka first, then the squad (Bima wears #7 on the U16 list, so he is left off U15). */
const ROSTER: { no: number; name: string; pos: string }[] = [
  { no: RAKA.no, name: RAKA.name, pos: 'Guard' },
  ...SQUAD.filter((p) => p[0] !== RAKA.no && p[3] <= 15).map((p) => ({ no: p[0], name: p[1], pos: p[2] }))
];
const CAPTAIN = 'Yoga Saputra';

/** This week: Sab 12 to Sab 19 Des. `training` is a state.training index, `game` a lib/data game id. */
const WEEK = [
  { key: 'g4', day: 'Sab 12', time: '16.00', title: 'Laga 4 vs Rajawali Utara', meta: 'Menang 68–61 · MVP Raka', kind: 'Laga', href: detail('game', 'g4') },
  { key: 't0', day: 'Sab 12', time: '08.00', title: 'Shooting form & footwork', meta: 'Coach Dimas · GOR Cempaka Putih', kind: 'Latihan', href: detail('training', 0) },
  { key: 't2', day: 'Sen 14', time: '16.00', title: 'Ball handling', meta: 'Coach Dimas · GOR Cempaka Putih', kind: 'Latihan', href: detail('training', 2) },
  { key: 't1', day: 'Rab 16', time: '16.00', title: 'Defense & fisik', meta: 'Coach Rina · GOR Cempaka Putih', kind: 'Latihan', href: detail('training', 1) },
  { key: 'l5', day: 'Sab 19', time: '16.00', title: 'Laga 5 vs Elang Timur', meta: 'Kandang · kumpul 14.30', kind: 'Laga', href: '' }
];

const ANNOUNCEMENTS = [
  { key: 'a-roster', title: 'Roster OBL dikunci 15 Des', body: 'Pemain yang belum lolos cek skill tetap latihan bersama klub, tapi belum bisa tampil di laga resmi.', at: '11 Des', href: '' },
  { key: 'a-cek', title: 'Cek skill ulang Minggu 13 Des', body: 'Untuk Kevin dan Gilang di GOR Cempaka Putih pukul 08.00. Bawa kartu pelajar.', at: '10 Des', href: '' },
  { key: 'a-camp', title: 'Camp Bandung 20–22 Des untuk U12', body: 'Gratis untuk pemain terdaftar OBL. Izin wali dibuka di aplikasi sampai 17 Des.', at: '09 Des', href: detail('event', 'CAMP-BDG-2026') },
  { key: 'a-iuran', title: 'Iuran Januari dibuka 31 Des', body: `Iuran ${rp(FEE)} per anggota, bisa dibayar lewat aplikasi wali.`, at: '08 Des', href: '' }
];

const SEED_POSTS = [
  { key: 'p1', author: 'Andi Wijaya', tag: 'Pemilik klub', photo: '', text: 'Terima kasih untuk semua wali yang datang ke laga 4. Tribun penuh dan anak-anak main lepas. Sampai jumpa Sabtu 19 Des!', at: '12 Des 19.20' },
  { key: 'p2', author: PEOPLE.dimas.name, tag: 'Head coach U15', photo: PEOPLE.dimas.photo, text: 'PR minggu ini: 50 tembakan bebas per hari, catat masuknya di aplikasi. Yang konsisten dapat menit lebih di laga 5.', at: '12 Des 21.05' },
  { key: 'p3', author: PEOPLE.sari.name, tag: 'Wali Raka', photo: PEOPLE.sari.photo, text: 'Ada yang mau berbagi tumpangan ke GOR Bulungan tanggal 27? Kami berangkat dari Rawamangun jam 08.30.', at: '13 Des 07.40' },
  { key: 'p4', author: PEOPLE.rina.name, tag: 'Coach fisik', photo: PEOPLE.rina.photo, text: 'Sesi Rabu fokus kelincahan. Pakai sepatu dengan grip bagus, lantai GOR baru dipoles.', at: '13 Des 10.15' }
];

const TROPHIES = [
  { title: 'Runner-up Piala Walikota Jakpus', year: '2025', meta: 'U14 · kalah 58–61 di final' },
  { title: 'Juara 3 Liga Pelajar DKI', year: '2024', meta: 'U13 · 7 menang dari 9 laga' },
  { title: 'Fair Play Award OBL', year: '2026', meta: 'Musim perdana · nol technical foul' },
  { title: 'MVP laga 4: Raka Pratama', year: '2026', meta: '16 poin · 7 assist' }
];

const COURTS = [
  { name: 'GOR Cempaka Putih', use: 'Kandang · latihan U15', hours: 'Sen, Rab, Sab 08.00 sampai 18.00', q: 'GOR+Cempaka+Putih+Jakarta' },
  { name: 'Lapangan SMP 216', use: 'Latihan U12', hours: 'Kam 15.00 sampai 17.30', q: 'SMPN+216+Jakarta' },
  { name: 'GOR Rawamangun', use: 'Cek skill dan laga cadangan', hours: 'Sesuai jadwal', q: 'GOR+Rawamangun+Jakarta' }
];

const CONTACTS = [
  { name: 'Andi Wijaya', role: 'Pemilik klub', phone: '0812 1100 2233' },
  { name: 'Maya Lestari', role: 'Sekretaris · jadwal dan izin', phone: '0813 4455 6677' },
  { name: 'Budi Hartono', role: 'Bendahara · iuran', phone: '0815 8899 0011' }
];

const RULES = [
  'Datang 15 menit sebelum latihan dan 90 menit sebelum laga.',
  'Izin tidak hadir dikirim wali lewat aplikasi paling lambat 2 jam sebelum sesi.',
  'Iuran dibayar sebelum tanggal 10 setiap bulan.',
  'Jersey laga dipinjamkan klub dan dikembalikan setelah laga.',
  'Tidak ada biaya transfer untuk pemain U12 sampai U16 sesuai aturan OBL.'
];

const DUES_HISTORY = [
  { month: 'Desember 2026', paid: '07 Des', ref: 'IUR-2612-RK' },
  { month: 'November 2026', paid: '05 Nov', ref: 'IUR-2611-RK' },
  { month: 'Oktober 2026', paid: '08 Okt', ref: 'IUR-2610-RK' }
];

const AUTHOR: Record<Member, { name: string; tag: string; photo: string }> = {
  player: { name: RAKA.name, tag: 'Pemain U15', photo: RAKA.photo },
  coach: { name: PEOPLE.dimas.name, tag: 'Head coach U15', photo: PEOPLE.dimas.photo },
  wali: { name: PEOPLE.sari.name, tag: 'Wali Raka', photo: PEOPLE.sari.photo }
};

type Panel = 'map' | 'standings' | 'join' | 'game5' | 'ann' | 'post' | 'dropPost' | 'pay' | 'contact' | 'rules' | null;

export default function View() {
  const { state } = useStore();
  const actions = useActions();
  const role = state.role;
  const [panel, setPanel] = useState<Panel>(null);
  const [ann, setAnn] = useState<(typeof ANNOUNCEMENTS)[number] | null>(null);
  const [court, setCourt] = useState(COURTS[0]);
  const [contact, setContact] = useState(CONTACTS[0]);
  const [copied, setCopied] = useState(false);
  const [join, setJoin] = useState({ team: 'U12', position: 'Guard', note: '', agree: false });
  const [post, setPost] = useState<{ id?: string; text: string }>({ text: '' });
  const [drop, setDrop] = useState<Item | null>(null);
  const [pay, setPay] = useState({ method: 'GoPay', agree: false });
  const [receipt, setReceipt] = useState<string | null>(null);

  if (!role || !MEMBER_ROLES.includes(role)) {
    return (
      <Screen role={role ?? undefined} tab="/akun">
        <div><span className="lbl">Garuda Muda BC</span><h1 className="h1" style={{ fontSize: 30 }}>Klub saya</h1></div>
        <Go href={role === 'klub' ? '/klub' : '/onboarding'} className="card row" style={{ padding: '14px 16px' }}>
          <Icon name="users" size={20} />
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{role === 'klub' ? 'Buka dasbor pemilik klub' : 'Masuk sebagai pemain, coach atau wali'}</b><span className="mut" style={{ fontSize: 12.5 }}>Halaman ini untuk anggota klub.</span></span>
          <Icon name="chevron" size={18} />
        </Go>
      </Screen>
    );
  }
  const me = role as Member;

  const close = () => setPanel(null);
  const rank = STANDINGS.findIndex(([c]) => c === OWN_CLUB) + 1;
  const saved = state.items.clubCalendarSaved ?? [];
  const read = state.items.clubAnnRead ?? [];
  const likes = state.items.clubLikes ?? [];
  const myPosts = (state.items.clubPosts ?? []);
  const joinReq = (state.items.clubJoinRequests ?? []).find((r) => r.child === 'Nadia Pratama');
  const duesPaid = state.items.clubDuesPaid ?? [];
  const janPaid = duesPaid.find((d) => d.child === 'Raka Pratama' && d.month === 'Januari 2027');
  const ownerEvents = state.items.klubEvents ?? [];
  const contract = state.contracts.find((c) => c.coach === 'dimas');
  const att = rakaAttendance(state);
  const pendingConsents = state.consents.filter((c) => c.status === 'pending' && c.from === 'Garuda Muda BC');

  const toggleSaved = (key: string, title: string) => {
    const rec = saved.find((s) => s.key === key && s.role === me);
    if (rec) actions.removeItem('clubCalendarSaved', rec.id, me, `Kalender ${title}`);
    else actions.addItem('clubCalendarSaved', { key, role: me, title }, me, `Kalender ${title}`);
  };
  const markRead = (key: string) => {
    const rec = read.find((r) => r.key === key && r.role === me);
    if (rec) actions.removeItem('clubAnnRead', rec.id, me, 'Tanda dibaca');
    else actions.addItem('clubAnnRead', { key, role: me }, me, 'Tanda dibaca');
  };
  const toggleLike = (key: string) => {
    const rec = likes.find((l) => l.key === key && l.role === me);
    if (rec) actions.removeItem('clubLikes', rec.id, me, 'Suka');
    else actions.addItem('clubLikes', { key, role: me }, me, 'Suka');
  };
  const openAnn = (a: (typeof ANNOUNCEMENTS)[number]) => { setAnn(a); setPanel('ann'); };
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked: the number stays visible in the Sheet */ }
    setCopied(true);
  };

  const postError = post.text.trim().length < 5 && 'Tulis minimal 5 huruf.';
  const savePost = () => {
    if (postError) return;
    const a = AUTHOR[me];
    if (post.id) actions.updateItem('clubPosts', post.id, { text: post.text.trim() }, me, 'Kiriman klub');
    else actions.addItem('clubPosts', { text: post.text.trim(), author: a.name, tag: a.tag, photo: a.photo, authorRole: me, at: 'Baru saja' }, me, 'Kiriman klub');
    setPost({ text: '' });
    close();
  };
  const sendJoin = () => {
    if (!join.agree) return;
    actions.addItem('clubJoinRequests', { child: 'Nadia Pratama', team: join.team, position: join.position, note: join.note.trim(), status: 'Menunggu klub', guardian: PEOPLE.sari.name }, 'wali', 'Permintaan gabung Nadia');
    close();
  };
  const payDues = () => {
    if (!pay.agree) return;
    const ref = 'IUR-2701-RK';
    actions.addItem('clubDuesPaid', { child: 'Raka Pratama', month: 'Januari 2027', amount: FEE, method: pay.method, receipt: ref }, 'wali', `Iuran Januari Raka (${ref})`);
    setReceipt(ref);
    close();
  };

  const posts = [
    ...myPosts.map((p) => ({ key: p.id, item: p, author: String(p.author), tag: String(p.tag), photo: String(p.photo ?? ''), text: String(p.text), at: String(p.at), own: p.authorRole === me })),
    ...SEED_POSTS.map((p) => ({ ...p, item: undefined as Item | undefined, own: false }))
  ];
  const announcements = [
    ...ownerEvents.map((e) => ({ key: e.id, title: String(e.title), body: `${String(e.date)} Des · ${String(e.meta || e.kind)}`, at: 'Agenda klub', href: '' })),
    { key: 'a-obl', title: 'Pengumuman OBL', body: state.announcement, at: 'OBL', href: '' },
    ...ANNOUNCEMENTS
  ];

  const cardFront = (name: string, sub: string, no: string, since: string) => (
    <div className="ink sheen" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 18 }}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#C94417', color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>GM</span>
        <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#BDB7B0' }}>KARTU ANGGOTA</span>
      </div>
      <b style={{ fontSize: 20, marginTop: 'auto' }}>{name}</b>
      <span style={{ fontSize: 12.5, color: '#D9D3CC' }}>{sub}</span>
      <div className="row" style={{ justifyContent: 'space-between', fontSize: 12, color: '#BDB7B0', paddingRight: 36 }}><span className="num">{no}</span><span>Sejak {since}</span></div>
    </div>
  );
  const cardBack = (no: string) => (
    <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: 16 }}>
      <QR value={no} size={120} />
      <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <b className="num" style={{ fontSize: 14 }}>{no}</b>
        <span className="mut" style={{ fontSize: 12 }}>Berlaku s.d. 30 Jun 2027</span>
        <span style={{ fontSize: 12.5 }}>Tunjukkan di meja klub saat latihan dan laga.</span>
      </span>
    </div>
  );

  return (
    <Screen role={me} tab="/akun">
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="grow"><span className="lbl">{me === 'wali' ? 'Klub anak' : 'Klub saya'}</span><h1 className="h1" style={{ fontSize: 30 }}>Garuda Muda BC</h1><span className="mut" style={{ fontSize: 12.5 }}>Jakarta Pusat · liga OBL U15 dan U16</span></div>
        <button type="button" className="chip" onClick={() => { setPost({ text: '' }); setPanel('post'); }} style={{ height: 40 }}>+ Kiriman</button>
      </div>

      <Tilt className="accent" style={{ borderRadius: 24, padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="row" style={{ gap: 12 }}>
          <span style={{ width: 52, height: 52, borderRadius: 16, background: '#111', color: '#E5582B', fontWeight: 700, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>
          <span className="grow" style={{ minWidth: 0 }}>
            <button type="button" onClick={() => { setCourt(COURTS[0]); setPanel('map'); }} style={{ border: 0, background: 'transparent', padding: 0, color: 'inherit', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', textAlign: 'left' }}>Kandang GOR Cempaka Putih ›</button>
            <Go href={detail('person', 'andi')} style={{ display: 'block', fontSize: 12.5 }}>Berdiri 2019 · pemilik Andi Wijaya ›</Go>
          </span>
        </div>
        <div className="grid3">
          <a href="#tim"><div className="num" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1 }}><CountUp value={MEMBERS} /></div><div style={{ fontSize: 12 }}>anggota ›</div></a>
          <button type="button" onClick={() => setPanel('standings')} style={{ border: 0, background: 'transparent', padding: 0, color: 'inherit', fontFamily: 'inherit', textAlign: 'left', cursor: 'pointer' }}><div className="num" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1 }}>#<CountUp value={rank} /></div><div style={{ fontSize: 12 }}>klasemen ›</div></button>
          <a href="#prestasi"><div className="num" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1 }}><CountUp value={TROPHIES.length} /></div><div style={{ fontSize: 12 }}>prestasi ›</div></a>
        </div>
      </Tilt>

      <SectionHead lbl="Kartu anggota" />
      {me === 'player' && <FlipCard height={176} label="Balik kartu anggota" front={cardFront(RAKA.name, `#${RAKA.no} · Guard · Tim U15`, 'GM-U15-007', 'Agu 2024')} back={cardBack('GM-U15-007')} />}
      {me === 'coach' && <FlipCard height={176} label="Balik kartu anggota" front={cardFront(PEOPLE.dimas.name, contract?.role ?? 'Head coach U15', 'GM-STF-001', 'Jul 2021')} back={cardBack('GM-STF-001')} />}
      {me === 'wali' && (
        <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
          <div style={{ flex: 'none', width: 'calc(100% - 40px)', scrollSnapAlign: 'start' }}>
            <FlipCard height={176} label="Balik kartu Raka" front={cardFront(RAKA.name, `#${RAKA.no} · Guard · Tim U15`, 'GM-U15-007', 'Agu 2024')} back={cardBack('GM-U15-007')} />
          </div>
          <div className="card" style={{ flex: 'none', width: 'calc(100% - 40px)', height: 176, scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', gap: 8, padding: 18 }}>
            <Avatar src={PEOPLE.nadia.photo} alt={PEOPLE.nadia.name} size={44} />
            <b style={{ fontSize: 17 }}>{PEOPLE.nadia.name}</b>
            {joinReq ? (
              <>
                <span className="mut" style={{ fontSize: 12.5 }}>Tim {String(joinReq.team)} · {String(joinReq.position)}</span>
                <Pill tone={joinReq.status === 'Diterima' ? 'ok' : 'warn'}>{String(joinReq.status)}</Pill>
              </>
            ) : (
              <>
                <span className="mut" style={{ fontSize: 12.5 }}>Belum masuk tim klub.</span>
                <button type="button" className="btn center" onClick={() => setPanel('join')} style={{ height: 40, fontSize: 13, marginTop: 'auto' }}>Daftarkan Nadia</button>
              </>
            )}
          </div>
        </div>
      )}

      <div id="tim" />
      {me === 'coach' ? (
        <>
          <SectionHead lbl="Tim yang saya latih" href="/coach/tim" action="KELOLA TIM ↗" />
          <div className="grid2" style={{ gap: 10 }}>
            {[{ t: 'U15', n: ROSTER.length, sub: 'Head coach' }, { t: 'U16', n: SQUAD.length, sub: 'Roster OBL' }].map((x) => (
              <Go key={x.t} href="/coach/tim" className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Tim {x.t}</span>
                <b className="num" style={{ fontSize: 24 }}><CountUp value={x.n} /></b>
                <span className="mut" style={{ fontSize: 12 }}>{x.sub} · pemain ›</span>
              </Go>
            ))}
          </div>
        </>
      ) : <SectionHead lbl={`Tim U15 · ${ROSTER.length} pemain`} />}
      <div className="card" style={{ padding: '4px 16px' }}>
        {ROSTER.map((p, i) => (
          <Go key={p.name} href={playerHref(p.name)} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="num" style={{ width: 30, fontSize: 18, fontWeight: 700, color: '#A3350F' }}>{p.no}</span>
            <span className="grow"><b style={{ fontSize: 14.5 }}>{p.name}</b> {p.name === CAPTAIN && <Pill tone="ink">Kapten</Pill>} {p.name === RAKA.name && me !== 'coach' && <Pill tone="warn">{me === 'wali' ? 'Anak' : 'Kamu'}</Pill>}<span className="mut" style={{ display: 'block', fontSize: 12 }}>{p.pos}</span></span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
      </div>
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {(['dimas', 'rina'] as const).map((id) => (
          <Go key={id} href={detail('coach', id)} className="card row" style={{ flex: 'none', width: 220, padding: 12, scrollSnapAlign: 'start' }}>
            <Avatar src={PEOPLE[id].photo} alt={PEOPLE[id].name} size={40} />
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{PEOPLE[id].name}</b><span className="mut" style={{ fontSize: 12 }}>{id === 'dimas' ? 'Head coach' : 'Coach fisik'}</span></span>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Jadwal klub minggu ini" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {WEEK.map((w, i) => {
          const on = saved.some((s) => s.key === w.key && s.role === me);
          const body = (
            <>
              <div style={{ width: 52, flex: 'none' }}><div style={{ fontSize: 12, fontWeight: 600 }}>{w.day}</div><div className="mut num" style={{ fontSize: 12 }}>{w.time}</div></div>
              <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{w.title}</b><span className="mut" style={{ fontSize: 12 }}>{w.kind} · {w.meta}</span></span>
            </>
          );
          return (
            <div key={w.key} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              {w.href
                ? <Go href={w.href} className="row grow" style={{ minWidth: 0 }}>{body}</Go>
                : <button type="button" className="row grow" onClick={() => setPanel('game5')} style={{ minWidth: 0, border: 0, background: 'transparent', padding: 0, textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>{body}</button>}
              <button type="button" className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggleSaved(w.key, w.title)} style={{ height: 32, padding: '0 10px', fontSize: 11.5 }}>{on ? 'Tersimpan' : '+ Kalender'}</button>
            </div>
          );
        })}
      </div>

      <SectionHead lbl="Pengumuman klub" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {announcements.map((a, i) => {
          const isRead = read.some((r) => r.key === a.key && r.role === me);
          return (
            <SwipeRow key={a.key} right={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => openAnn(a) }}
              left={{ label: isRead ? 'Belum dibaca' : 'Dibaca', icon: 'check', tone: 'ok', onAction: () => markRead(a.key) }}
              style={{ background: '#ffffff', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <button type="button" className="row" onClick={() => openAnn(a)} style={{ width: '100%', padding: '12px 0', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer', opacity: isRead ? 0.55 : 1 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: isRead ? 'transparent' : '#C94417', flex: 'none' }} />
                <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{a.title}</b><span className="mut" style={{ fontSize: 12, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.body}</span></span>
                <span className="mut" style={{ fontSize: 11.5, flex: 'none' }}>{a.at}</span>
              </button>
            </SwipeRow>
          );
        })}
      </div>
      <SwipeHint text="Geser kanan untuk tandai dibaca, kiri untuk buka" />

      <SectionHead lbl="Papan klub" onClick={() => { setPost({ text: '' }); setPanel('post'); }} action="+ TULIS" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {posts.map((p, i) => {
          const liked = likes.some((l) => l.key === p.key && l.role === me);
          const count = likes.filter((l) => l.key === p.key).length + (p.item ? 0 : 3 + (i % 4));
          const content = (
            <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="row" style={{ gap: 10 }}>
                {p.photo ? <Avatar src={p.photo} alt={p.author} size={32} /> : <span aria-hidden="true" style={{ width: 32, height: 32, borderRadius: 10, background: '#111', color: '#E5582B', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>}
                <span className="grow" style={{ minWidth: 0 }}><b style={{ fontSize: 13.5 }}>{p.author}</b> {p.own && <Pill tone="warn">Kamu</Pill>}<span className="mut" style={{ display: 'block', fontSize: 11.5 }}>{p.tag} · {p.at}</span></span>
              </div>
              <span style={{ fontSize: 13.5, lineHeight: 1.45 }}>{p.text}</span>
              <button type="button" aria-pressed={liked} onClick={() => toggleLike(p.key)} className={liked ? 'pop' : undefined} key={liked ? 'on' : 'off'}
                style={{ alignSelf: 'flex-start', border: 0, background: 'transparent', padding: '4px 0', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, color: liked ? '#C94417' : '#57524D', cursor: 'pointer' }}>
                {liked ? '♥' : '♡'} {count}
              </button>
            </div>
          );
          return p.own && p.item ? (
            <SwipeRow key={p.key} right={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => { setDrop(p.item!); setPanel('dropPost'); } }}
              left={{ label: 'Ubah', icon: 'doc', tone: 'warn', onAction: () => { setPost({ id: p.key, text: p.text }); setPanel('post'); } }}
              style={{ background: '#ffffff', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>{content}</SwipeRow>
          ) : <div key={p.key} style={{ borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>{content}</div>;
        })}
      </div>
      {myPosts.some((p) => p.authorRole === me) && <SwipeHint text="Geser kirimanmu ke kiri untuk hapus, ke kanan untuk ubah" />}

      <SectionHead lbl={me === 'coach' ? 'Honor dan kontrak' : 'Iuran'} />
      {me === 'coach' && contract && (
        <Go href="/coach/kontrak" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 15 }}>{contract.role}</b><Pill tone={contract.status === 'Aktif' ? 'ok' : 'warn'}>{contract.status}</Pill></div>
          <KV k="Fee per bulan" v={rp(contract.fee)} strong />
          <KV k="Periode" v={`${contract.start} s.d. ${contract.end}`} />
          <KV k="Sesi per bulan" v={`${contract.sessionsPerMonth} sesi`} />
          <span className="mut" style={{ fontSize: 12 }}>Buka kontrak lengkap ›</span>
        </Go>
      )}
      {me !== 'coach' && (
        <>
          {receipt && (
            <Done title="Iuran Januari terbayar" sub={`Raka Pratama · ${rp(FEE)} · ${pay.method}`} actions={<button type="button" className="chip" onClick={() => setReceipt(null)} style={{ height: 40 }}>Tutup</button>}>
              <KV k="Nomor kuitansi" v={receipt} strong />
              <KV k="Diterima" v="Bendahara Garuda Muda BC" />
            </Done>
          )}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <KV k="Raka · Desember 2026" v={<Pill tone="ok">Lunas</Pill>} />
            <KV k="Raka · Januari 2027" v={<Pill tone={janPaid ? 'ok' : 'warn'}>{janPaid ? `Lunas · ${String(janPaid.receipt)}` : `Belum · ${rp(FEE)}`}</Pill>} />
            {me === 'wali' && <KV k="Nadia" v={joinReq ? 'Iuran mulai setelah diterima klub' : 'Belum anggota'} />}
            {me === 'wali' && !janPaid && <button type="button" className="btn center" onClick={() => { setPay({ method: 'GoPay', agree: false }); setPanel('pay'); }}>Bayar iuran Januari</button>}
            {me === 'player' && !janPaid && <span className="mut" style={{ fontSize: 12.5 }}>Iuran dibayar wali lewat aplikasi wali. Ibu Sari sudah mendapat pengingat.</span>}
          </div>
          <div className="card" style={{ padding: '4px 16px' }}>
            {[...duesPaid.filter((d) => d.child === 'Raka Pratama').map((d) => ({ month: String(d.month), paid: 'Baru saja', ref: String(d.receipt) })), ...DUES_HISTORY].map((d, i) => (
              <div key={d.ref} className="row" style={{ padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
                <Icon name="check" size={16} />
                <span className="grow"><b style={{ display: 'block', fontSize: 13.5 }}>{d.month}</b><span className="mut num" style={{ fontSize: 11.5 }}>{d.ref} · {d.paid}</span></span>
                <b className="num" style={{ fontSize: 13 }}>{rp(FEE)}</b>
              </div>
            ))}
          </div>
          <span className="mut" style={{ fontSize: 12 }}>{ARREARS.length} anggota klub masih menunggak iuran Desember.</span>
        </>
      )}

      <div id="prestasi" />
      <SectionHead lbl="Prestasi klub" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {TROPHIES.map((t, i) => (
          <Go key={t.title} href={i === 3 ? detail('game', 'g4') : detail('news', 'mvp-laga4')} className={i === 0 ? 'ink sheen' : 'card'} style={{ flex: 'none', width: 200, padding: 14, scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ color: '#E3B341' }}><Icon name="trophy" size={22} /></span>
            <b style={{ fontSize: 14, lineHeight: 1.25 }}>{t.title}</b>
            <span className={i === 0 ? undefined : 'mut'} style={{ fontSize: 12, opacity: i === 0 ? 0.8 : 1 }}>{t.year} · {t.meta}</span>
          </Go>
        ))}
      </div>
      <div className="card" style={{ padding: '4px 16px' }}>
        {STANDINGS.slice(0, 4).map(([c, wl, pts], i) => {
          const own = c === OWN_CLUB;
          const cells = <><span className="num" style={{ width: 20 }}>{i + 1}</span><span className="grow" style={{ fontSize: 14 }}>{c}</span><span className="num" style={{ fontSize: 13 }}>{wl} · {pts}</span></>;
          const look = { padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined, fontWeight: own ? 700 : 500, color: own ? '#A3350F' : undefined };
          return own
            ? <button key={c} type="button" className="row" onClick={() => setPanel('standings')} style={{ ...look, width: '100%', border: 0, borderTop: look.borderTop, background: 'transparent', fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left' }}>{cells}</button>
            : <Go key={c} href={`/klub/liga/${clubSlug(c)}`} className="row" style={look}>{cells}</Go>;
        })}
      </div>

      <SectionHead lbl={me === 'coach' ? 'Kehadiran tim' : me === 'wali' ? 'Izin klub' : 'Posisi saya di klub'} />
      {me === 'coach' && (
        <Go href="/coach/absensi" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <KV k="Tim U15 · Desember" v="92%" strong />
          <KV k="Tim U16 · Desember" v="88%" />
          <span className="mut" style={{ fontSize: 12 }}>Isi absensi sesi berikutnya ›</span>
        </Go>
      )}
      {me === 'wali' && (
        <Go href="/wali/izin" className="card row" style={{ padding: '14px 16px' }}>
          <Icon name="shield" size={20} />
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{pendingConsents.length ? `${pendingConsents.length} izin dari klub menunggu` : 'Tidak ada izin klub yang menunggu'}</b><span className="mut" style={{ fontSize: 12.5 }}>{pendingConsents.map((c) => c.title).join(' · ') || 'Semua izin sudah dijawab'}</span></span>
          <Icon name="chevron" size={18} />
        </Go>
      )}
      {me === 'player' && (
        <Go href="/player/statistik" className="card grid3" style={{ padding: 14 }}>
          <div><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>#2</div><div className="mut" style={{ fontSize: 11.5 }}>poin di klub</div></div>
          <div><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>#1</div><div className="mut" style={{ fontSize: 11.5 }}>assist di klub</div></div>
          <div><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{att.present}/{att.total}</div><div className="mut" style={{ fontSize: 11.5 }}>hadir latihan ›</div></div>
        </Go>
      )}

      <SectionHead lbl="Fasilitas" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {COURTS.map((c, i) => (
          <button key={c.name} type="button" className="row" onClick={() => { setCourt(c); setPanel('map'); }} style={{ width: '100%', padding: '11px 0', border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
            <Icon name="home" size={18} />
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{c.name}</b><span className="mut" style={{ fontSize: 12 }}>{c.use} · {c.hours}</span></span>
            <Icon name="chevron" size={16} />
          </button>
        ))}
      </div>

      <SectionHead lbl="Kontak pengurus" onClick={() => setPanel('rules')} action="ATURAN KLUB" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {CONTACTS.map((c, i) => (
          <button key={c.name} type="button" className="row" onClick={() => { setContact(c); setCopied(false); setPanel('contact'); }} style={{ width: '100%', padding: '11px 0', border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
            <Icon name="user" size={18} />
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{c.name}</b><span className="mut" style={{ fontSize: 12 }}>{c.role}</span></span>
            <Icon name="chevron" size={16} />
          </button>
        ))}
      </div>

      <Sheet open={panel === 'map'} onClose={close} title={court.name}
        actions={<>
          <a href={`https://maps.google.com/?q=${court.q}`} target="_blank" rel="noreferrer" className="btn center">Buka di peta</a>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>
        </>}>
        <KV k="Dipakai untuk" v={court.use} />
        <KV k="Jam" v={court.hours} />
        <KV k="Parkir" v="Motor dan mobil, gratis untuk anggota" />
      </Sheet>

      <Sheet open={panel === 'standings'} onClose={close} title="Klasemen U15 Jakarta"
        actions={<>
          <Go href="/klub/liga" className="btn center">Buka halaman liga</Go>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>
        </>}>
        {STANDINGS.map(([c, wl, pts], i) => <KV key={c} k={`${i + 1}. ${c}`} v={`${wl} · ${pts} poin`} strong={c === OWN_CLUB} />)}
      </Sheet>

      <Sheet open={panel === 'game5'} onClose={close} title="Laga 5 vs Elang Timur"
        actions={<>
          <Go href={`/klub/liga/${clubSlug('Elang Timur')}`} className="btn center">Profil Elang Timur</Go>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>
        </>}>
        <KV k="Waktu" v="Sabtu 19 Des, 16.00" />
        <KV k="Tempat" v="GOR Cempaka Putih · kandang" />
        <KV k="Kumpul" v="14.30, jersey oranye" />
        <KV k="Rekor lawan" v="2–2 · peringkat 3" />
      </Sheet>

      <Sheet open={panel === 'ann' && !!ann} onClose={close} title={ann?.title ?? ''}
        actions={<>
          {ann?.href && <Go href={ann.href} className="btn center">Lihat detail</Go>}
          {ann && <button type="button" className="chip" onClick={() => { markRead(ann.key); close(); }} style={{ height: 46 }}>{read.some((r) => r.key === ann.key && r.role === me) ? 'Tandai belum dibaca' : 'Tandai dibaca'}</button>}
        </>}>
        <span style={{ fontSize: 14, lineHeight: 1.5 }}>{ann?.body}</span>
        <KV k="Dari" v="Pengurus Garuda Muda BC" />
        <KV k="Tanggal" v={ann?.at ?? ''} />
      </Sheet>

      <Sheet open={panel === 'post'} onClose={close} title={post.id ? 'Ubah kiriman' : 'Tulis di papan klub'}
        actions={<>
          <button type="button" className="btn center" disabled={!!postError} onClick={savePost}>{post.id ? 'Simpan' : 'Kirim'}</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Sebagai" v={`${AUTHOR[me].name} · ${AUTHOR[me].tag}`} />
        <Field id="post" label="Pesan" error={post.text !== '' && postError}>
          <textarea id="post" rows={4} value={post.text} onChange={(e) => setPost({ ...post, text: e.target.value })} style={{ ...INPUT, height: 'auto', padding: 12, resize: 'vertical' }} />
        </Field>
        <span className="mut" style={{ fontSize: 12 }}>Kiriman terlihat oleh semua anggota, coach dan wali Garuda Muda BC.</span>
      </Sheet>

      <Sheet open={panel === 'dropPost'} onClose={close} title="Hapus kiriman ini?"
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { if (drop) actions.removeItem('clubPosts', drop.id, me, 'Kiriman klub'); setDrop(null); close(); }}>Ya, hapus</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <span className="mut" style={{ fontSize: 13.5, lineHeight: 1.4 }}>“{String(drop?.text ?? '')}”</span>
      </Sheet>

      <Sheet open={panel === 'join'} onClose={close} title="Daftarkan Nadia ke klub"
        actions={<>
          <button type="button" className="btn center" disabled={!join.agree} onClick={sendJoin}>Kirim permintaan</button>
          {!join.agree && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Centang persetujuan wali untuk mengirim.</span>}
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Anak" v="Nadia Pratama · 11 th" />
        <Field id="j-team" label="Tim">
          <select id="j-team" style={INPUT} value={join.team} onChange={(e) => setJoin({ ...join, team: e.target.value })}><option>U12</option><option>U15</option></select>
        </Field>
        <Field id="j-pos" label="Posisi">
          <select id="j-pos" style={INPUT} value={join.position} onChange={(e) => setJoin({ ...join, position: e.target.value })}><option>Guard</option><option>Forward</option><option>Center</option><option>Belum tahu</option></select>
        </Field>
        <Field id="j-note" label="Catatan untuk klub (boleh kosong)">
          <input id="j-note" style={INPUT} value={join.note} onChange={(e) => setJoin({ ...join, note: e.target.value })} placeholder="Contoh: ikut Camp Bandung 20 Des" />
        </Field>
        <label className="row" style={{ fontSize: 13.5, gap: 10, alignItems: 'flex-start' }}>
          <input type="checkbox" checked={join.agree} onChange={(e) => setJoin({ ...join, agree: e.target.checked })} style={{ width: 20, height: 20, accentColor: '#C94417', flex: 'none' }} />
          Saya wali Nadia dan setuju dengan aturan klub serta iuran {rp(FEE)} per bulan setelah diterima.
        </label>
      </Sheet>

      <Sheet open={panel === 'pay'} onClose={close} title="Bayar iuran Januari"
        actions={<>
          <button type="button" className="btn center" disabled={!pay.agree} onClick={payDues}>Bayar {rp(FEE)}</button>
          {!pay.agree && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Centang konfirmasi untuk membayar.</span>}
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Untuk" v="Raka Pratama · Januari 2027" />
        <KV k="Penerima" v="Garuda Muda BC" />
        <KV k="Jumlah" v={rp(FEE)} strong />
        <Field id="pay-method" label="Metode">
          <select id="pay-method" style={INPUT} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}><option>GoPay</option><option>OVO</option><option>Transfer BCA</option><option>QRIS</option></select>
        </Field>
        <label className="row" style={{ fontSize: 13.5, gap: 10 }}>
          <input type="checkbox" checked={pay.agree} onChange={(e) => setPay({ ...pay, agree: e.target.checked })} style={{ width: 20, height: 20, accentColor: '#C94417' }} />
          Jumlah dan penerima sudah benar.
        </label>
        <span className="mut" style={{ fontSize: 12 }}>Demo: tidak ada uang yang berpindah. Pembayaran tercatat di data demo.</span>
      </Sheet>

      <Sheet open={panel === 'contact'} onClose={close} title={contact.name}
        actions={<>
          <button type="button" className="btn center" onClick={() => copy(contact.phone)}>{copied ? 'Nomor tersalin' : 'Salin nomor WhatsApp'}</button>
          <a href={`https://wa.me/62${contact.phone.replace(/\s/g, '').slice(1)}`} target="_blank" rel="noreferrer" className="btn center ink-btn">Buka WhatsApp</a>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>
        </>}>
        <KV k="Peran" v={contact.role} />
        <KV k="WhatsApp" v={contact.phone} />
        <KV k="Jam balas" v="Sen sampai Sab, 08.00 sampai 20.00" />
      </Sheet>

      <Sheet open={panel === 'rules'} onClose={close} title="Aturan Garuda Muda BC"
        actions={<button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>}>
        <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5, lineHeight: 1.45 }}>
          {RULES.map((r) => <li key={r}>{r}</li>)}
        </ol>
      </Sheet>
    </Screen>
  );
}
