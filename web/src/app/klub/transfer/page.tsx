'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, FlipCard, Go, Icon, KV, Pill, Screen, Sheet, SwipeRow } from '@/components/ui';
import { PEOPLE, detail } from '@/lib/data';
import { useStore, type DemoState } from '@/lib/store';
import { Bar, Done, Faq, SQUAD, SectionHead, TRANSFER_HISTORY, Title, playerHref } from '../_parts';

const ROSTER_MAX = 15;

const RULES: [string, string][] = [
  ['Kapan jendela transfer dibuka?', 'Dua kali per musim: 1 sampai 18 Desember sebelum putaran kedua, dan 1 sampai 15 Maret sebelum babak final. Di luar jendela, transfer hanya untuk kasus pindah domisili.'],
  ['Dokumen apa yang wajib?', 'Surat persetujuan klub asal, izin wali di aplikasi OBL, dan kartu OBL ID pemain. OBL menolak permintaan tanpa izin wali.'],
  ['Berapa lama pemain bisa main untuk klub baru?', 'Setelah OBL mencatat transfer, pemain menunggu 14 hari sebelum boleh tampil di laga resmi. Latihan bersama klub boleh langsung.'],
  ['Apakah ada biaya transfer?', 'Untuk kelompok usia U12 sampai U16, OBL melarang biaya transfer antarklub. Klub hanya boleh meminta pengembalian iuran yang belum dipakai.']
];

const CHECKS = ['Persetujuan klub asal', 'Izin wali Satya', 'Masih ada slot sebelum roster dikunci (12/15)'];

export default function KlubTransfer() {
  const { state, update, notify } = useStore();
  const transfer = state.club.transfer;
  const used = SQUAD.length + (transfer === 'accepted' ? 1 : 0);
  const [ask, setAsk] = useState<'accepted' | 'rejected' | null>(null);
  const [result, setResult] = useState<'accepted' | 'rejected' | null>(null);

  const decide = (value: DemoState['club']['transfer']) => {
    update((d) => { d.club.transfer = value; });
    setAsk(null);
    setResult(value === 'open' ? null : value);
    if (value === 'accepted') notify('Transfer Satya diterima. OBL meninjau dokumen.');
    if (value === 'rejected') notify('Transfer Satya ditolak. Klub asal diberi tahu.');
  };

  return (
    <Screen role="klub" tab="/klub/skuad">
      <Title lbl="ART PERBASI Pasal 15" size={34}>Transfer</Title>

      {result && (
        <Done
          title={result === 'accepted' ? 'Transfer Satya diterima' : 'Transfer Satya ditolak'}
          sub={result === 'accepted' ? 'OBL meninjau dokumen dalam 3 hari kerja' : 'Rajawali Utara sudah diberi tahu'}
          actions={<>
            <Go href={result === 'accepted' ? '/klub/skuad' : '/klub/notifikasi'} className="btn center" style={{ height: 40, fontSize: 13 }}>{result === 'accepted' ? 'Lihat skuad' : 'Ke notifikasi'}</Go>
            <button type="button" className="chip" onClick={() => setResult(null)} style={{ height: 40 }}>Tutup</button>
          </>}>
          <KV k="Nomor transfer" v="TRF-1211-SM" strong />
          <KV k="Slot roster" v={`${used} / ${ROSTER_MAX}`} />
        </Done>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pill tone="ink">Masuk</Pill>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>Diajukan 09 Des · tenggat 18 Des</span>
        </div>
        <FlipCard height={150} label="Balik kartu pemain"
          front={
            <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
              <Go href={playerHref(PEOPLE.satya.name)} className="row">
                <Avatar src={PEOPLE.satya.photo} alt={PEOPLE.satya.name} size={48} />
                <div className="grow"><div style={{ fontSize: 18, fontWeight: 600 }}>{PEOPLE.satya.name}</div><div style={{ fontSize: 13, color: '#BDB7B0' }}>Forward · 16 th · profil OBL ›</div></div>
              </Go>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '10px 12px', fontSize: 14, fontWeight: 600 }}>
                <span className="grow">Rajawali Utara</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E5582B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="pindah ke"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
                <span className="grow" style={{ textAlign: 'right', paddingRight: 30 }}>Garuda Muda BC</span>
              </div>
            </div>
          }
          back={
            <div className="accent" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, padding: 16, alignContent: 'center' }}>
              <div><div className="num" style={{ fontSize: 24, fontWeight: 700 }}>9,8</div><div style={{ fontSize: 11.5 }}>PTS/laga</div></div>
              <div><div className="num" style={{ fontSize: 24, fontWeight: 700 }}>5,1</div><div style={{ fontSize: 11.5 }}>REB/laga</div></div>
              <div><div className="num" style={{ fontSize: 24, fontWeight: 700 }}>34%</div><div style={{ fontSize: 11.5 }}>akurasi FG</div></div>
              <span style={{ gridColumn: '1 / -1', fontSize: 12.5 }}>4 laga untuk Rajawali Utara musim ini. Lolos cek skill OBL 02 Nov.</span>
            </div>
          }
        />
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
          {CHECKS.map((c) => (
            <li key={c} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#E3F1E7', color: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={12} stroke={3} /></span>
              {c}
            </li>
          ))}
        </ul>
        {transfer === 'open' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10 }}>
            <button type="button" className="btn center chip" onClick={() => setAsk('rejected')} style={{ height: 48, fontSize: 14, letterSpacing: '.06em', textTransform: 'uppercase' }}>Tolak</button>
            <button type="button" className="btn center" onClick={() => setAsk('accepted')}>Terima</button>
          </div>
        ) : (
          <div
            role="status"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: transfer === 'accepted' ? '#E3F1E7' : '#F4F2EF', color: transfer === 'accepted' ? '#1E6B3A' : '#111111', borderRadius: 14, padding: '12px 14px', fontSize: 14, fontWeight: 600 }}
          >
            <span>{transfer === 'accepted' ? 'Diterima. Menunggu review OBL.' : 'Ditolak. Klub asal diberi tahu.'}</span>
            <button type="button" onClick={() => decide('open')} style={{ border: 0, background: 'transparent', fontSize: 13, fontWeight: 600, color: 'inherit', textDecoration: 'underline', cursor: 'pointer', padding: '6px 0' }}>Batalkan</button>
          </div>
        )}
      </div>

      <Go href={detail('player', 'kevin')} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pill>Keluar</Pill>
          <Pill tone="warn">Review OBL</Pill>
        </div>
        <div style={{ fontSize: 17, fontWeight: 600 }}>Kevin Halim → Satria Selatan</div>
        <div className="mut" style={{ fontSize: 13 }}>Klub menyetujui 10 Des. OBL meninjau dokumen sebelum transfer dicatat.</div>
      </Go>

      <SectionHead lbl="Slot roster" href="/klub/skuad" action="SKUAD ↗" />
      <Go href="/klub/skuad" className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span><span className="num" style={{ fontSize: 30, fontWeight: 600 }}>{used}</span><span style={{ fontSize: 14, color: '#BDB7B0' }}> / {ROSTER_MAX} terisi</span></span>
          <span style={{ fontSize: 12, color: '#F7C9B3', fontWeight: 600 }}>{ROSTER_MAX - used} slot tersisa</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ROSTER_MAX}, minmax(0, 1fr))`, gap: 3 }} aria-hidden="true">
          {Array.from({ length: ROSTER_MAX }, (_, i) => (
            <div key={i} style={{ height: 8, borderRadius: 3, background: i < SQUAD.length ? '#E5582B' : i < used ? '#F7C9B3' : '#3A3530' }} />
          ))}
        </div>
        <span style={{ fontSize: 12, color: '#BDB7B0' }}>
          {transfer === 'accepted' ? 'Satya Mahendra memakai 1 slot setelah OBL mencatat transfer.' : 'Keluarnya Kevin Halim membuka 1 slot lagi setelah review OBL.'}
        </span>
      </Go>

      <SectionHead lbl="Riwayat transfer musim ini" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {transfer !== 'open' && (
          <HistoryRow date="11 Des" dir="Masuk" name={PEOPLE.satya.name} route="Rajawali Utara → Garuda Muda BC" status={transfer === 'accepted' ? 'Review OBL' : 'Ditolak klub'} first />
        )}
        {TRANSFER_HISTORY.map((h, i) => <HistoryRow key={h.name} {...h} first={transfer === 'open' && i === 0} />)}
      </div>

      <SectionHead lbl="Jendela transfer Desember" href="/klub/kalender" action="KALENDER ↗" />
      <Go href="/klub/kalender" className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
          <span>01 Des</span><span style={{ color: '#A3350F' }}>Hari ini, 11 Des</span><span>18 Des</span>
        </div>
        <Bar value={10 / 17} />
        <span className="mut" style={{ fontSize: 12.5 }}>7 hari lagi sebelum jendela ditutup. Roster dikunci 15 Des, jadi transfer masuk sebaiknya diputuskan sebelum itu.</span>
      </Go>

      <SectionHead lbl="Aturan transfer OBL" />
      <Faq items={RULES} />
      <div className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Setiap transfer tercatat di riwayat akun pemain.</div>

      <Sheet open={!!ask} onClose={() => setAsk(null)} title={ask === 'accepted' ? 'Terima transfer Satya?' : 'Tolak transfer Satya?'}
        actions={<>
          <button type="button" className={'btn center' + (ask === 'rejected' ? ' ink-btn' : '')} onClick={() => ask && decide(ask)}>{ask === 'accepted' ? 'Terima transfer' : 'Tolak transfer'}</button>
          <button type="button" className="chip" onClick={() => setAsk(null)} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Pemain" v={`${PEOPLE.satya.name} · Forward · 16 th`} />
        <KV k="Dari" v="Rajawali Utara" />
        <KV k="Ke" v="Garuda Muda BC" />
        {ask === 'accepted'
          ? <><KV k="Slot roster setelahnya" v={`${SQUAD.length + 1} / ${ROSTER_MAX}`} strong /><span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>OBL meninjau dokumen. Satya boleh tampil di laga resmi 14 hari setelah transfer dicatat.</span></>
          : <span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>Rajawali Utara dan wali Satya menerima pemberitahuan. Keputusan masih bisa dibatalkan sampai 18 Des.</span>}
      </Sheet>
    </Screen>
  );
}

function HistoryRow({ date, dir, name, route, status, first }: { date: string; dir: string; name: string; route: string; status: string; first?: boolean }) {
  const router = useRouter();
  const look = { display: 'flex', gap: 12, padding: '12px 0', borderTop: first ? undefined : '1px solid rgba(17,17,17,0.08)' } as const;
  const href = dir === 'Masuk' ? playerHref(name) : undefined;
  const cells = (
    <>
      <div style={{ width: 44, flex: 'none' }}>
        <div className="num" style={{ fontSize: 13, fontWeight: 600 }}>{date}</div>
        <div style={{ fontSize: 11, fontWeight: 600, color: dir === 'Masuk' ? '#1E6B3A' : '#8E2F0C' }}>{dir.toUpperCase()}</div>
      </div>
      <div className="grow">
        <b style={{ display: 'block', fontSize: 14.5 }}>{name}</b>
        <span className="mut" style={{ fontSize: 12 }}>{route}</span>
      </div>
      <span className="mut" style={{ fontSize: 11.5, fontWeight: 600, textAlign: 'right', width: 70, flex: 'none' }}>{status}</span>
    </>
  );
  if (!href) return <div style={look}>{cells}</div>;
  return (
    <SwipeRow right={{ label: 'Profil', icon: 'user', tone: 'ink', onAction: () => router.push(href) }} style={{ background: '#ffffff' }}>
      <Go href={href} style={look}>{cells}</Go>
    </SwipeRow>
  );
}
