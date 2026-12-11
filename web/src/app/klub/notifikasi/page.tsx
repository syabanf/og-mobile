'use client';

import { useRouter } from 'next/navigation';
import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { PEOPLE, detail } from '@/lib/data';
import { allRegistrations, useActions, useStore, type Activity, type DemoState } from '@/lib/store';
import { ARREARS, LEAGUES, PASSED, SQUAD, SectionHead, coachHref, playerHref } from '../_parts';

type Note = { icon: string; title: string; sub: string; href: string; tone?: 'ok' | 'warn' | 'muted'; tag?: string };

const CLUB_NAMES = new Set(['Raka Pratama', ...SQUAD.map((p) => p[1])]);

/** Owner to-dos derived from club state. */
function todos(state: DemoState): Note[] {
  const club = state.club;
  const media = state.consents.find((c) => c.from === 'Garuda Muda BC');
  return [
    club.rosterLocked
      ? { icon: 'lock', title: 'Roster terkunci', sub: `${PASSED} pemain terkirim ke OBL`, href: '/klub/skuad', tone: 'ok', tag: 'Selesai' }
      : { icon: 'lock', title: 'Kunci roster sebelum 15 Des', sub: `${SQUAD.length - PASSED} pemain belum lolos cek skill`, href: '/klub/skuad', tone: 'warn', tag: '4 hari' },
    club.transfer === 'open'
      ? { icon: 'users', title: 'Transfer Satya Mahendra menunggu', sub: 'Rajawali Utara → Garuda Muda BC · tenggat 18 Des', href: '/klub/transfer', tone: 'warn', tag: 'Putuskan' }
      : { icon: 'users', title: club.transfer === 'accepted' ? 'Transfer Satya diterima' : 'Transfer Satya ditolak', sub: club.transfer === 'accepted' ? 'OBL meninjau dokumen' : 'Rajawali Utara sudah diberi tahu', href: '/klub/transfer', tone: 'ok', tag: 'Diputuskan' },
    { icon: 'wallet', title: `${ARREARS.length} anggota belum bayar iuran Desember`, sub: `${ARREARS.filter((a) => a.months > 1).length} di antaranya menunggak lebih dari sebulan`, href: '/klub/keuangan', tone: 'warn', tag: 'Tagih' },
    ...(state.items.clubJoinRequests ?? []).map((r): Note => ({ icon: 'user', title: `${String(r.child)} minta gabung tim ${String(r.team)}`, sub: `${String(r.guardian)} · ${String(r.position)}${r.note ? ` · ${String(r.note)}` : ''}`, href: playerHref(String(r.child)), tone: 'warn', tag: String(r.status) })),
    ...(club.invited ? [{ icon: 'whistle', title: 'Yudha Pratama menunggu verifikasi OBL', sub: 'Lisensi PERBASI C sedang dicek', href: coachHref('yudha'), tone: 'muted' as const, tag: 'Proses' }] : []),
    ...(media ? [{ icon: 'shield', title: media.title, sub: `Izin wali Raka · ${media.status === 'pending' ? 'belum dijawab Ibu Sari' : media.status === 'approved' ? 'disetujui' : 'ditolak'}`, href: detail('consent', media.id), tone: media.status === 'approved' ? 'ok' as const : 'muted' as const, tag: media.status === 'pending' ? 'Menunggu' : media.status === 'approved' ? 'Disetujui' : 'Ditolak' }] : [])
  ];
}

/** Where an activity line leads for the club owner. */
function activityHref(a: Activity, state: DemoState): string {
  if (a.role === 'coach') return coachHref('dimas');
  if (a.role === 'wali') return detail('player', 'raka');
  const reg = allRegistrations(state).find((r) => a.text.includes(r.player));
  return reg ? detail('registration', reg.regNo) : '/klub';
}

const WEEK: Note[] = [
  { icon: 'ball', title: 'Laga 5 vs Elang Timur, Sabtu 16.00', sub: 'Kandang · GOR Cempaka Putih · kumpul 14.30', href: '/klub/kalender' },
  { icon: 'star', title: 'Voting MVP laga 4 tutup besok 20.00', sub: '31 suara masuk · Raka Pratama memimpin', href: detail('game', 'g4') },
  { icon: 'clip', title: 'Feedback laga 3 terkirim ke 11 pemain', sub: `${PEOPLE.dimas.name} · Kam 10 Des`, href: detail('game', 'g3') },
  { icon: 'calendar', title: 'Camp Bandung 20–22 Des untuk tim U12', sub: 'Gratis untuk pemain terdaftar OBL', href: detail('event', 'CAMP-BDG-2026') }
];

function NoteRow({ n, first }: { n: Note; first: boolean }) {
  const { state } = useStore();
  const actions = useActions();
  const router = useRouter();
  const read = (state.items.klubRead ?? []).find((r) => r.key === n.title);
  return (
    <SwipeRow
      left={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => router.push(n.href) }}
      right={read
        ? { label: 'Belum dibaca', icon: 'bell', tone: 'warn', onAction: () => actions.removeItem('klubRead', read.id, 'klub', 'Tanda dibaca') }
        : { label: 'Dibaca', icon: 'check', tone: 'ok', onAction: () => actions.addItem('klubRead', { key: n.title }, 'klub', 'Tanda dibaca') }}
      style={{ background: '#ffffff', borderTop: first ? undefined : '1px solid rgba(17,17,17,0.08)' }}
    >
      <Go href={n.href} className="row" style={{ padding: '12px 0', opacity: read ? 0.55 : 1 }}>
        <span style={{ width: 38, height: 38, borderRadius: 12, background: read ? 'rgba(17,17,17,0.04)' : '#FBE3D8', color: read ? '#57524D' : '#8E2F0C', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name={n.icon} size={18} /></span>
        <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14, lineHeight: 1.3 }}>{n.title}</b><span className="mut" style={{ fontSize: 12 }}>{n.sub}</span></span>
        {n.tag ? <Pill tone={n.tone}>{n.tag}</Pill> : <Icon name="chevron" size={16} />}
      </Go>
    </SwipeRow>
  );
}

export default function KlubNotifikasi() {
  const { state } = useStore();
  const list = todos(state);
  const open = list.filter((n) => n.tone === 'warn').length;
  const regs = allRegistrations(state).filter((r) => CLUB_NAMES.has(r.player));
  const activity = state.activity.filter((a) => a.role !== 'player' && a.role !== 'tenant').slice(0, 6);
  const leagues = LEAGUES.filter((l) => state.club.leagueJoined[l.id]);

  return (
    <Screen role="klub" tab="/klub">
      <div className="row"><BackLink href="/klub" /><div className="grow"><span className="lbl">Garuda Muda BC</span><h1 className="h1" style={{ fontSize: 28 }}>Notifikasi</h1></div></div>

      <div className="ink grid3" style={{ padding: '16px 18px' }}>
        <div><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{open}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>perlu tindakan</div></div>
        <div><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{regs.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>pendaftaran pemain</div></div>
        <div><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{activity.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>aktivitas baru</div></div>
      </div>

      <SectionHead lbl="Perlu tindakan" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {list.map((n, i) => <NoteRow key={n.title} n={n} first={i === 0} />)}
        {leagues.map((l) => <NoteRow key={l.id} n={{ icon: 'trophy', title: `Pendaftaran ${l.title} terkirim`, sub: 'Menunggu verifikasi OBL', href: '/klub/liga', tone: 'ok', tag: 'Terkirim' }} first={false} />)}
      </div>
      <SwipeHint text="Geser kanan untuk buka, geser kiri untuk tandai dibaca" />

      <SectionHead lbl="Pendaftaran pemain klub" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {regs.map((r, i) => (
          <Go key={r.regNo} href={detail('registration', r.regNo)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{r.player}</b><span className="mut" style={{ fontSize: 12 }}><span className="num">{r.regNo}</span> · {r.title}</span></span>
            <Pill tone={r.status === 'Diterima' ? 'ok' : r.status.startsWith('Ditolak') ? 'muted' : 'warn'}>{r.status}</Pill>
          </Go>
        ))}
        {regs.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada pendaftaran dari pemain klub.</div>}
      </div>

      <SectionHead lbl="Minggu ini" href="/klub/kalender" action="KALENDER ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {WEEK.map((n, i) => <NoteRow key={n.title} n={n} first={i === 0} />)}
      </div>

      <SectionHead lbl="Aktivitas coach, wali dan OBL" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {activity.map((a, i) => (
          <Go key={a.at + a.text} href={activityHref(a, state)} className="row" style={{ padding: '12px 0', alignItems: 'flex-start', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ minWidth: 0 }}><span style={{ display: 'block', fontSize: 13.5, lineHeight: 1.35 }}>{a.text}</span><span className="mut num" style={{ fontSize: 11.5 }}>{a.at}</span></span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
        {activity.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada aktivitas.</div>}
      </div>
      <div className="mut" style={{ fontSize: 12, lineHeight: 1.4 }}>Notifikasi klub dikirim juga ke email pemilik klub setiap pukul 19.00.</div>
    </Screen>
  );
}
