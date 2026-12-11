'use client';

import { Avatar, CountUp, Go, Icon, Screen, Tilt } from '@/components/ui';
import { PEOPLE, detail, rp } from '@/lib/data';
import { useStore } from '@/lib/store';
import { ActionCard, Bar, CALENDAR, DUES, FEE, GOR_RENT, LEAGUES, LOCK, MEMBERS, PASSED, SQUAD, SWAP, SectionHead, TODAY, TROPHY, WHISTLE, coachHref } from './_parts';

const GAMES = [
  { day: 'SAB', date: '19', vs: 'vs Elang Timur', meta: '16.00 · GOR Cempaka Putih · kandang' },
  { day: 'MIN', date: '27', vs: 'vs Satria Selatan', meta: '10.00 · GOR Bulungan · tandang' }
];

const TRANSFER = {
  open: ['2 permintaan transfer', '1 masuk, 1 keluar · tenggat 18 Des'],
  accepted: ['Satya Mahendra diterima', 'Menunggu review OBL · 1 keluar ditinjau'],
  rejected: ['Transfer Satya ditolak', 'Klub asal diberi tahu · 1 keluar ditinjau']
} as const;

const UPCOMING = CALENDAR.filter((e) => Number(e.date) > TODAY && e.kind !== 'Latihan').slice(0, 6);

export default function KlubHome() {
  const { state } = useStore();
  const club = state.club;
  const failed = SQUAD.length - PASSED;
  const [transferTitle, transferSub] = TRANSFER[club.transfer];
  const coachCount = club.invited ? 3 : 2;
  const leagues = LEAGUES.filter((l) => club.leagueJoined[l.id]);
  const paidNow = DUES[DUES.length - 1][1];

  // Owner actions from this session first, then the club's recent history.
  const feed: { who: string; photo?: string; text: string; when: string; href: string }[] = [
    ...(club.transfer === 'accepted' ? [{ who: 'Andi Wijaya', text: 'Kamu menerima transfer Satya Mahendra dari Rajawali Utara.', when: 'Baru saja', photo: PEOPLE.satya.photo, href: '/klub/transfer' }] : []),
    ...(club.transfer === 'rejected' ? [{ who: 'Andi Wijaya', text: 'Kamu menolak transfer Satya Mahendra. Rajawali Utara sudah diberi tahu.', when: 'Baru saja', href: '/klub/transfer' }] : []),
    ...(club.rosterLocked ? [{ who: 'Andi Wijaya', text: `Roster dikunci. ${PASSED} pemain terkirim ke OBL.`, when: 'Baru saja', href: '/klub/skuad' }] : []),
    ...(club.invited ? [{ who: 'Andi Wijaya', text: 'Undangan coach terkirim ke Yudha Pratama.', when: 'Baru saja', photo: PEOPLE.yudha.photo, href: coachHref('yudha') }] : []),
    ...leagues.map((l) => ({ who: 'Andi Wijaya', text: `Tim didaftarkan ke ${l.title}.`, when: 'Baru saja', href: '/klub/liga' })),
    { who: PEOPLE.dimas.name, photo: PEOPLE.dimas.photo, text: 'Mengirim feedback Laga 3 untuk 11 pemain U15.', when: 'Kam 10 Des', href: detail('game', 'g3') },
    { who: PEOPLE.rina.name, photo: PEOPLE.rina.photo, text: 'Menyimpan absensi latihan defense: 14 hadir, 1 izin.', when: 'Rab 09 Des', href: coachHref('rina') },
    { who: PEOPLE.sari.name, photo: PEOPLE.sari.photo, text: 'Membayar iuran Desember untuk Raka dan Nadia.', when: 'Sen 07 Des', href: '/klub/keuangan' }
  ];

  return (
    <Screen role="klub">
      <div className="row">
        <Go href="/akun" label="Profil klub dan akun" className="row grow" style={{ minWidth: 0 }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: '#111111', color: '#E5582B', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</div>
        <div className="grow">
          <h1 style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1 }}>Garuda Muda BC</h1>
          <div className="mut" style={{ fontSize: 13, fontWeight: 600 }}>Club Owner · Andi Wijaya</div>
        </div>
        </Go>
      </div>

      <Tilt className="accent" style={{ borderRadius: 24, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' }}>OBL U16 Putra Jakarta · Musim perdana</span>
        <div className="grid3">
          <Go href="/klub/liga"><div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}>#2</div><div style={{ fontSize: 12 }}>klasemen ›</div></Go>
          <Go href="/klub/statistik"><div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}>3–1</div><div style={{ fontSize: 12 }}>menang–kalah ›</div></Go>
          <Go href="/klub/skuad"><div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}><CountUp value={SQUAD.length} /></div><div style={{ fontSize: 12 }}>pemain skuad ›</div></Go>
        </div>
      </Tilt>

      <span className="lbl" style={{ marginTop: 2 }}>Perlu tindakan</span>
      {club.rosterLocked
        ? <ActionCard href="/klub/skuad" icon={LOCK} tint={['#E3F1E7', '#1E6B3A']} title="Roster terkunci" sub={`${PASSED} pemain lolos cek skill · terkirim ke OBL`} />
        : <ActionCard href="/klub/skuad" icon={LOCK} tint={['#FBE3D8', '#8E2F0C']} title="Roster dikunci 15 Des" sub={`${failed} pemain belum lolos cek skill`} />}
      <ActionCard
        href="/klub/transfer"
        icon={SWAP}
        tint={club.transfer === 'accepted' ? ['#E3F1E7', '#1E6B3A'] : ['rgba(17,17,17,0.06)', '#111111']}
        title={transferTitle}
        sub={transferSub}
      />
      <ActionCard
        href="/klub/coach"
        icon={WHISTLE}
        tint={['rgba(17,17,17,0.06)', '#111111']}
        title={`${coachCount} coach terdaftar`}
        sub={club.invited ? 'Yudha Pratama menunggu verifikasi OBL' : 'Dimas Hartono, Rina Kartika · tim U15, U12'}
      />
      {(() => {
        const soon = state.contracts.filter((k) => k.status === 'Segera berakhir' || k.status === 'Menunggu tanda tangan');
        return (
          <ActionCard
            href="/klub/kontrak"
            icon={<><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></>}
            tint={soon.length ? ['#FBE3D8', '#8E2F0C'] : ['#E3F1E7', '#1E6B3A']}
            title={soon.length ? `${soon.length} kontrak coach perlu perhatian` : 'Semua kontrak coach aktif'}
            sub={soon.length ? soon.map((k) => `${PEOPLE[k.coach as keyof typeof PEOPLE].name.split(' ')[0]}: ${k.status.toLowerCase()}`).join(' · ') : `${state.contracts.length} kontrak berjalan`}
          />
        );
      })()}
      {leagues.length > 0 && (
        <ActionCard
          href="/klub/liga"
          icon={TROPHY}
          tint={['#E3F1E7', '#1E6B3A']}
          title={`${leagues.length} pendaftaran liga terkirim`}
          sub={leagues.map((l) => l.code.split(' ·')[0]).join(', ') + ' · menunggu verifikasi OBL'}
        />
      )}

      <SectionHead lbl="Laga berikutnya" href="/klub/liga" action="JADWAL LIGA ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {GAMES.map((g, i) => (
          <Go key={g.date} href="/klub/kalender" className="row" style={{ padding: '12px 0', borderBottom: i < GAMES.length - 1 ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <div style={{ width: 46, textAlign: 'center' }}><div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{g.day}</div><div style={{ fontSize: 20, fontWeight: 700 }}>{g.date}</div></div>
            <div className="grow"><div style={{ fontSize: 15, fontWeight: 600 }}>{g.vs}</div><div className="mut" style={{ fontSize: 12 }}>{g.meta}</div></div>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
      </div>
      <Go href={detail('game', 'g4')} className="ink" style={{ borderRadius: 20, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span><b style={{ display: 'block', fontSize: 15 }}>Voting MVP laga 4 dibuka</b><span style={{ fontSize: 12, color: '#BDB7B0' }}>31 suara masuk · tutup besok 20.00</span></span>
        <span className="pill" style={{ background: '#C94417', color: '#ffffff' }}>Lihat</span>
      </Go>

      <SectionHead lbl="Kalender klub · Desember" href="/klub/kalender" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {UPCOMING.map((e) => (
          <Go key={e.date} href={e.href} className={e.hot ? 'accent' : 'card'} style={{ flex: 'none', scrollSnapAlign: 'start', width: 132, padding: 14, borderRadius: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span className="num" style={{ fontSize: 24, fontWeight: 600, lineHeight: 1 }}>{e.date}</span>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', opacity: 0.8 }}>{e.day}</span>
            </div>
            <b style={{ fontSize: 13.5, lineHeight: 1.2 }}>{e.title}</b>
            <span className={e.hot ? undefined : 'mut'} style={{ fontSize: 11.5, opacity: e.hot ? 0.85 : 1 }}>{e.meta}</span>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Keuangan ringkas" href="/klub/keuangan" />
      <Go href="/klub/keuangan" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
          <div>
            <div className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Iuran Desember terkumpul</div>
            <div className="num" style={{ fontSize: 24, fontWeight: 600 }}>{rp(paidNow * FEE)}</div>
          </div>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600, textAlign: 'right' }}>{paidNow} dari {MEMBERS} anggota</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${DUES.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end', height: 92 }} role="img" aria-label="Anggota yang membayar iuran per bulan, September sampai Desember">
          {DUES.map(([m, n], i) => (
            <div key={m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
              <span className="num" style={{ fontSize: 11, fontWeight: 600 }}>{n}</span>
              <div className="grow-y" style={{ width: '100%', height: `${(n / MEMBERS) * 60}px`, borderRadius: 8, background: i === DUES.length - 1 ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
              <span className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{m}</span>
            </div>
          ))}
        </div>
        <div className="divider" />
        <div className="grid2" style={{ fontSize: 12 }}>
          <div><div className="mut">Sewa GOR Desember</div><b className="num" style={{ fontSize: 14 }}>{rp(GOR_RENT)}</b></div>
          <div><div className="mut">Belum bayar</div><b className="num" style={{ fontSize: 14, color: '#8E2F0C' }}>{MEMBERS - paidNow} anggota</b></div>
        </div>
        <Bar value={paidNow / MEMBERS} />
      </Go>

      <SectionHead lbl="Aktivitas terbaru" href="/klub/notifikasi" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {feed.slice(0, 5).map((f, i) => (
          <Go key={f.text} href={f.href} className="row" style={{ padding: '12px 0', alignItems: 'flex-start', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            {f.photo
              ? <Avatar src={f.photo} alt={f.who} size={36} />
              : <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 12, background: '#111111', color: '#E5582B', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>GM</span>}
            <div className="grow">
              <div style={{ fontSize: 13.5, lineHeight: 1.35 }}><b>{f.who}</b> · {f.text}</div>
              <div className="mut" style={{ fontSize: 11.5, marginTop: 2 }}>{f.when}</div>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Kabar OBL" href="/klub/liga" />
      <Go href="/klub/liga" className="ink" style={{ padding: 0, overflow: 'hidden', display: 'block' }}>
        <div style={{ position: 'relative', height: 140 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/game.jpg" alt="Laga OBL U15 di GOR Cempaka Putih" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 35%', display: 'block' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,15,13,0) 30%, rgba(17,15,13,0.9))' }} />
          <span className="pill" style={{ position: 'absolute', top: 12, left: 12, background: '#C94417', color: '#ffffff' }}>Babak final</span>
        </div>
        <div style={{ padding: '12px 16px 16px' }}>
          <b style={{ display: 'block', fontSize: 16, lineHeight: 1.25 }}>Final four OBL U15 digelar Maret 2027 di GOR Bulungan</b>
          <span style={{ fontSize: 12, color: '#BDB7B0' }}>Garuda Muda BC peringkat 2 · 2 laga tersisa di putaran pertama</span>
        </div>
      </Go>
    </Screen>
  );
}
