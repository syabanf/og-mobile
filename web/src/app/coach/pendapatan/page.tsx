'use client';

import { useState } from 'react';
import { BackLink, CountUp, Go, KV, Pill, Screen, Tilt } from '@/components/ui';
import { CLASSES, detail, rp } from '@/lib/data';
import { Chevron, SectionHead, rowLine } from '../_parts';

/* Coach share of class fees in Garuda Muda BC classes. */
const SHARE = 0.3;
const BONUS = { count: 33, each: 6000 };
const MONTHS = [
  { m: 'Agu', total: 3120000, paid: '31 Agu' },
  { m: 'Sep', total: 3640000, paid: '30 Sep' },
  { m: 'Okt', total: 3910000, paid: '31 Okt' },
  { m: 'Nov', total: 4050000, paid: '30 Nov' },
  { m: 'Des', total: 4320000, paid: '' }
];

export default function CoachPendapatan() {
  const [pick, setPick] = useState(MONTHS.length - 1);
  const classes = CLASSES.filter((c) => c.coach === 'dimas').map((c) => ({ ...c, gross: c.taken * c.price, cut: Math.round(c.taken * c.price * SHARE) }));
  const bonus = BONUS.count * BONUS.each;
  const total = classes.reduce((a, c) => a + c.cut, 0) + bonus;
  const max = Math.max(...MONTHS.map((x) => x.total));
  const cur = MONTHS[pick];

  return (
    <Screen role="coach" tab="/coach">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow"><span className="lbl">Bagian coach · Des 2026</span><h1 className="h1" style={{ fontSize: 26 }}>Pendapatan</h1></div>
      </div>

      <Tilt className="ink sheen" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Estimasi Desember</span>
        <a href="#rincian" className="num" style={{ fontSize: 34, fontWeight: 700, lineHeight: 1 }}>Rp<CountUp value={total} /> <span style={{ fontSize: 14 }}>↓</span></a>
        <div className="mut" style={{ fontSize: 13 }}>Payout 31 Des ke rekening yang terdaftar di Akun. {Math.round(SHARE * 100)}% dari biaya kelas ditambah bonus asesmen.</div>
        <Go href="/akun" className="divider row" style={{ paddingTop: 10, fontSize: 13 }}>
          <span className="grow">Atur rekening payout</span>
          <span aria-hidden="true">↗</span>
        </Go>
      </Tilt>

      <SectionHead title="5 bulan terakhir" />
      <div className="card" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${MONTHS.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end', height: 120 }}>
          {MONTHS.map((x, k) => (
            <button key={x.m} type="button" aria-pressed={k === pick} aria-label={`${x.m}: ${rp(x.total)}`} onClick={() => setPick(k)} style={{ height: '100%', border: 0, padding: 0, background: 'none', cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 4 }}>
              <span className="num" style={{ fontSize: 10, fontWeight: 600, color: '#57524D' }}>{(x.total / 1e6).toFixed(1).replace('.', ',')}jt</span>
              <span className="grow-y" style={{ width: '100%', height: `${(x.total / max) * 80}px`, borderRadius: 8, background: k === pick ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
              <span style={{ fontSize: 11, fontWeight: 600 }}>{x.m}</span>
            </button>
          ))}
        </div>
        <div className="divider" style={{ paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <KV k={`Total ${cur.m}`} v={rp(cur.total)} strong />
          <KV k="Status" v={cur.paid ? `Dibayar ${cur.paid}` : 'Dibayar 31 Des'} />
        </div>
      </div>

      <span id="rincian" />
      <SectionHead title="Rincian Desember" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {classes.map((c, i) => (
          <Go key={c.id} href={detail('class', c.id)} className="row" style={{ padding: '11px 0', ...rowLine(i, classes.length + 1) }}>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{c.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{c.taken} peserta × {rp(c.price)} = {rp(c.gross)}</div>
            </div>
            <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{rp(c.cut)}</span>
            <Chevron />
          </Go>
        ))}
        <Go href="/coach/asesmen" className="row" style={{ padding: '11px 0' }}>
          <div className="grow">
            <div style={{ fontSize: 14, fontWeight: 600 }}>Bonus asesmen</div>
            <div className="mut" style={{ fontSize: 12 }}>{BONUS.count} asesmen × {rp(BONUS.each)}</div>
          </div>
          <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{rp(bonus)}</span>
          <Chevron />
        </Go>
      </div>

      <SectionHead title="Riwayat payout" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {MONTHS.slice(0, -1).reverse().map((x, i, arr) => (
          <button key={x.m} type="button" onClick={() => setPick(MONTHS.indexOf(x))} className="row" style={{ width: '100%', padding: '11px 0', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit', ...rowLine(i, arr.length) }}>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>Payout {x.m} 2026</div>
              <div className="mut" style={{ fontSize: 12 }}>Ditransfer {x.paid}</div>
            </div>
            <span className="num" style={{ fontSize: 14, fontWeight: 600 }}>{rp(x.total)}</span>
            <Pill tone="ok">Lunas</Pill>
          </button>
        ))}
      </div>
    </Screen>
  );
}
