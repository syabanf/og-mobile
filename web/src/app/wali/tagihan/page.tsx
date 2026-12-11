'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowButton, BackLink, CountUp, Go, Icon, Pill, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { CLASSES, detail, fmt, rp } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { ContactSheet, DETAILS, PAY_METHODS, SectionHead, SUMMARY, SWIPE_CARD, type PayMethod } from '../_parts';

const POLICY: [string, string][] = [
  ['Kapan dana kembali?', 'Batal paling lambat 24 jam sebelum sesi: dana kembali penuh ke Wallet OBL dalam 1 hari kerja. Kurang dari 24 jam: sesi tetap dihitung.'],
  ['Bagaimana voucher XP dipakai?', 'Voucher kelas Rp10.000 dari XP Raka langsung memotong total di halaman booking. Satu voucher per pembayaran.'],
  ['Siapa yang mengirim kuitansi?', 'OBL mengirim kuitansi ke email Ibu setelah status berubah jadi Lunas. Kuitansi juga ada di detail tiap tagihan.']
];

export default function WaliTagihan() {
  const { state } = useStore();
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const { leaveWaitlist, addItem, updateItem } = useActions();
  const pref = (state.items.waliPay ?? [])[0];
  const main = (pref?.method as PayMethod | undefined) ?? 'va-bca';
  const [picking, setPicking] = useState(false);
  const [choice, setChoice] = useState<PayMethod>(main);
  const saveMain = () => {
    const name = PAY_METHODS.find((m) => m.id === choice)?.name ?? '';
    if (pref) updateItem('waliPay', pref.id, { method: choice }, 'wali', `Metode utama ${name}`);
    else addItem('waliPay', { method: choice }, 'wali', `Metode utama ${name}`);
    setPicking(false);
  };
  const total = state.bills.reduce((n, b) => n + b.amount, 0);
  const xpBack = state.bills.reduce((n, b) => n + Math.round(b.amount * 0.03), 0);
  const waiting = CLASSES.filter((c) => state.waitlist.includes(c.id));

  return (
    <Screen role="wali" tab="/wali/kelas">
      <div className="row">
        <BackLink href="/wali" />
        <div className="grow">
          <span className="lbl"><Go href="/akun">Ibu Sari</Go> · Garuda Muda BC</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Tagihan</h1>
        </div>
      </div>

      <Tilt style={{ borderRadius: 24 }}>
      <div className="ink sheen" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Total dibayar musim ini</span>
        <span className="num" style={{ fontSize: 30, fontWeight: 700, lineHeight: 1 }}>Rp<CountUp value={total} /></span>
        <div className="grid3 mut" style={{ fontSize: 12 }}>
          <a href="#semua">Tagihan<b style={{ display: 'block', color: '#ffffff', fontSize: 15 }}>{state.bills.length} ↓</b></a>
          <Go href="/wali/kelas">Belum bayar<b style={{ display: 'block', color: '#ffffff', fontSize: 15 }}>Rp0 ↗</b></Go>
          <Go href="/wali/perkembangan">XP Raka<b style={{ display: 'block', color: '#F29A74', fontSize: 15 }}>+<CountUp value={xpBack} /> ↗</b></Go>
        </div>
      </div>
      </Tilt>

      <div id="semua" style={{ scrollMarginTop: 24 }}><SectionHead label={`Semua tagihan · ${state.bills.length}`} /></div>
      {state.bills.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {state.bills.map((b, i) => (
            <SwipeRow
              key={i}
              className="card"
              style={SWIPE_CARD}
              left={{ label: 'Kuitansi', icon: 'doc', tone: 'ink', onAction: () => router.push(detail('bill', i)) }}
              right={{ label: 'Tanya admin', tone: 'warn', onAction: () => setAsk(true) }}
            >
            <Go href={detail('bill', i)} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ width: 38, height: 38, borderRadius: 12, background: '#E3F1E7', color: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
                <Icon name="doc" size={18} />
              </span>
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{b.title}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{b.meta} · {rp(b.amount)}</span>
              </span>
              <Pill tone="ok">{b.status}</Pill>
            </Go>
            </SwipeRow>
          ))}
          <SwipeHint text="Geser kiri tanya admin, geser kanan kuitansi" />
        </div>
      ) : (
        <div className="card mut" style={{ fontSize: 13 }}>Belum ada tagihan. Booking kelas pertama dari halaman Kelas.</div>
      )}
      <ArrowButton href="/wali/kelas">Booking kelas baru</ArrowButton>

      <SectionHead label="Waitlist kelas" />
      {waiting.length ? (
        <div className="card" style={{ padding: '6px 16px' }}>
          {waiting.map((c, i) => (
            <div key={c.id} className={'row' + (i ? ' divider' : '')} style={{ padding: '10px 0' }}>
              <Go href={detail('class', c.id)} className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{c.title}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{c.schedule} · {c.venue}</span>
              </Go>
              <button type="button" className="chip" style={{ height: 34 }} onClick={() => leaveWaitlist(c.id)}>Keluar</button>
            </div>
          ))}
        </div>
      ) : (
        <Go href={detail('class', 'def')} className="card" style={{ display: 'block', fontSize: 13 }}>
          <span className="mut">Ibu belum masuk waitlist. Kelas Defense &amp; Fisik sedang penuh: </span>
          <b>lihat kelas ↗</b>
        </Go>
      )}

      <SectionHead label="Penukaran XP Raka" />
      {state.redemptions.length ? (
        <div className="card" style={{ padding: '6px 16px' }}>
          {state.redemptions.map((r, i) => (
            <Go key={r.code} href={detail('redemption', r.code)} className={'row' + (i ? ' divider' : '')} style={{ padding: '10px 0' }}>
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{r.name}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{r.code} · {fmt(r.cost)} XP</span>
              </span>
              <Pill tone={r.status === 'Diserahkan' ? 'ok' : 'ink'}>{r.status}</Pill>
            </Go>
          ))}
        </div>
      ) : (
        <div className="card mut" style={{ fontSize: 13 }}>Raka belum menukar XP. Saldo sekarang {fmt(state.xp)} XP.</div>
      )}

      <SectionHead label="Metode pembayaran" onClick={() => { setChoice(main); setPicking(true); }} more="UBAH UTAMA ↗" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {PAY_METHODS.map((m, i) => (
          <button key={m.id} type="button" onClick={() => { setChoice(m.id); setPicking(true); }} className="row" style={{ padding: '10px 0', width: '100%', textAlign: 'left', background: 'none', border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{m.name}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{m.meta}</span>
            </span>
            <Pill tone={m.id === main ? 'ink' : 'muted'}>{m.id === main ? 'Utama' : 'Aktif'}</Pill>
          </button>
        ))}
      </div>

      <SectionHead label="Kebijakan pembayaran" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {POLICY.map(([q, a], i) => (
          <details key={q} className={i ? 'divider' : undefined} style={DETAILS}>
            <summary style={SUMMARY}>{q}<span aria-hidden="true">+</span></summary>
            <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 6 }}>{a}</p>
          </details>
        ))}
      </div>
      <Sheet
        open={picking}
        onClose={() => setPicking(false)}
        title="Metode pembayaran utama"
        actions={
          <>
            <button type="button" className="btn center" disabled={choice === main} onClick={saveMain}>Jadikan utama</button>
            {choice === main && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Metode ini sudah jadi utama</span>}
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setPicking(false)}>Batal</button>
          </>
        }
      >
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>Metode utama terpilih otomatis saat checkout kelas. Ibu tetap bisa menggantinya di tiap pembayaran.</p>
        {PAY_METHODS.map((m) => (
          <label key={m.id} className="card row" style={{ padding: '12px 14px', cursor: 'pointer', border: `2px solid ${choice === m.id ? '#C94417' : 'transparent'}` }}>
            <input type="radio" name="utama" checked={choice === m.id} onChange={() => setChoice(m.id)} style={{ width: 20, height: 20, margin: 0, accentColor: '#C94417' }} />
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{m.name}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{m.meta}</span>
            </span>
          </label>
        ))}
      </Sheet>
      <ContactSheet open={ask} onClose={() => setAsk(false)} who="admin" />
    </Screen>
  );
}
