'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { PEOPLE, rp } from '@/lib/data';
import { useActions, useStore, type Item } from '@/lib/store';
import { ARREARS, Bar, DUES, Done, Field, INPUT, FEE, GOR_RENT, MEMBERS, SQUAD, SectionHead } from '../_parts';

/** Court rent booked for December. */
const RENT = [
  { place: 'GOR Cempaka Putih', use: 'Latihan U15 Sen, Rab, Sab · laga kandang 19 Des', hours: 26, amount: 3_640_000, status: 'Lunas' },
  { place: 'Lapangan SMP 216', use: 'Fundamental U12 setiap Kamis', hours: 8, amount: 720_000, status: 'Lunas' },
  { place: 'GOR Rawamangun', use: 'Cek skill ulang 13 Des', hours: 4, amount: 440_000, status: 'Jatuh tempo 13 Des' }
];

/** Other December spending besides court rent. */
const SPEND = [
  { what: 'Honor coach (2 orang)', amount: 6_000_000 },
  { what: 'Bola dan cone latihan', amount: 1_150_000 },
  { what: 'Transport laga tandang', amount: 600_000 }
];

/** Latest dues payments. */
const PAID = [
  { who: PEOPLE.sari.name, photo: PEOPLE.sari.photo, what: 'Iuran Desember · Raka dan Nadia', amount: 2 * FEE, when: 'Sen 07 Des' },
  { who: 'Hendra Santoso', what: 'Iuran Desember · Bima', amount: FEE, when: 'Sab 05 Des' },
  { who: 'Agus Nugroho', what: 'Iuran Desember · Fajar', amount: FEE, when: 'Jum 04 Des' }
];

export default function KlubKeuangan() {
  const { state, notify } = useStore();
  const actions = useActions();
  const [reminded, setReminded] = useState<string[]>([]);
  const [month, setMonth] = useState<string>('Des');
  const [form, setForm] = useState<{ what: string; amount: string } | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [drop, setDrop] = useState<Item | null>(null);
  const [report, setReport] = useState<'ask' | 'sent' | null>(null);
  const added = state.items.klubExpenses ?? [];
  const paidNow = DUES[DUES.length - 1][1];
  const income = paidNow * FEE;
  const rent = RENT.reduce((sum, r) => sum + r.amount, 0);
  const spend = rent + SPEND.reduce((sum, s) => sum + s.amount, 0) + added.reduce((sum, x) => sum + Number(x.amount), 0);
  const picked = DUES.find(([m]) => m === month)!;

  const amount = form ? Number(form.amount.replace(/\D/g, '')) : 0;
  const errors = form && {
    what: form.what.trim().length < 3 && 'Tulis keperluan, minimal 3 huruf.',
    amount: (amount < 1000 || amount > 100_000_000) && 'Isi nominal antara Rp1.000 dan Rp100.000.000.'
  };
  const valid = !!form && !errors?.what && !errors?.amount;
  const closeForm = () => { setForm(null); setEditing(null); };
  const save = () => {
    if (!form || !valid) return;
    const fields = { what: form.what.trim(), amount };
    if (editing) actions.updateItem('klubExpenses', editing.id, fields, 'klub', `Pengeluaran ${fields.what}`);
    else actions.addItem('klubExpenses', fields, 'klub', `Pengeluaran ${fields.what}`);
    closeForm();
  };
  const owed = ARREARS.reduce((sum, a) => sum + a.months * FEE, 0);

  const remind = (names: string[]) => {
    setReminded((prev) => [...new Set([...prev, ...names])]);
    notify(names.length > 1 ? `Pengingat iuran dikirim ke wali ${names.length} anggota.` : `Pengingat iuran dikirim ke wali ${names[0]}.`);
  };

  return (
    <Screen role="klub" tab="/klub">
      <div className="row"><BackLink href="/klub" /><div className="grow"><span className="lbl">Desember 2026</span><h1 className="h1" style={{ fontSize: 28 }}>Keuangan klub</h1></div></div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ fontSize: 12, color: '#BDB7B0', fontWeight: 600 }}>Saldo kas bulan ini</span>
        <span className="num" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1 }}>{rp(income - spend)}</span>
        <div className="grid2" style={{ gap: 12, borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 12, fontSize: 12 }}>
          <div><div style={{ color: '#BDB7B0' }}>Masuk · iuran</div><b className="num" style={{ fontSize: 15, color: '#8FD3A6' }}>{rp(income)}</b></div>
          <div><div style={{ color: '#BDB7B0' }}>Keluar · sewa dan operasional</div><b className="num" style={{ fontSize: 15, color: '#F29A74' }}>{rp(spend)}</b></div>
        </div>
      </div>

      <SectionHead lbl="Iuran anggota" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <span><span className="num" style={{ fontSize: 22, fontWeight: 600 }}>{paidNow}</span><span className="mut" style={{ fontSize: 13 }}> dari {MEMBERS} anggota lunas</span></span>
          <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>{rp(FEE)} / bulan</span>
        </div>
        <Bar value={paidNow / MEMBERS} />
        {DUES.map(([m, n]) => (
          <button key={m} type="button" aria-pressed={m === month} onClick={() => setMonth(m)} className="row"
            style={{ gap: 10, fontSize: 13, border: 0, background: m === month ? 'rgba(201,68,23,0.08)' : 'transparent', borderRadius: 10, padding: '6px 6px', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer', width: '100%' }}>
            <span style={{ width: 32, fontWeight: 600, textAlign: 'left' }}>{m}</span>
            <span className="grow"><Bar value={n / MEMBERS} color={m === month ? '#C94417' : '#B9B3AC'} /></span>
            <span className="num mut" style={{ width: 96, textAlign: 'right', flex: 'none' }}>{rp(n * FEE)}</span>
          </button>
        ))}
        <div className="divider" />
        <KV k={`Lunas ${picked[0]}`} v={`${picked[1]} anggota`} />
        <KV k="Belum bayar" v={`${MEMBERS - picked[1]} anggota · ${rp((MEMBERS - picked[1]) * FEE)}`} />
        {picked[0] !== 'Des' && <span className="mut" style={{ fontSize: 12 }}>Tunggakan {picked[0]} yang belum lunas sudah dihitung di daftar tunggakan di bawah.</span>}
      </div>

      <SectionHead lbl={`Tunggakan · ${rp(owed)}`} onClick={() => remind(ARREARS.map((a) => a.name))} action="INGATKAN SEMUA" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {ARREARS.map((a, i) => {
          const no = SQUAD.find((p) => p[1] === a.name)?.[0];
          const href = no ? `/klub/pemain/${no}` : undefined;
          const sent = reminded.includes(a.name);
          const text = (
            <span className="grow" style={{ minWidth: 0 }}>
              <b style={{ display: 'block', fontSize: 14 }}>{a.name}</b>
              <span className="mut" style={{ fontSize: 12 }}>{a.team} · {a.months} bulan · terakhir bayar {a.last} · <span className="num">{rp(a.months * FEE)}</span></span>
            </span>
          );
          return (
            <div key={a.name} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              {href ? <Go href={href} className="row grow" style={{ minWidth: 0 }}>{text}</Go> : text}
              <button type="button" className={'chip' + (sent ? ' on' : '')} disabled={sent} onClick={() => remind([a.name])} style={{ height: 32, padding: '0 12px', fontSize: 12 }}>
                {sent ? 'Terkirim' : 'Ingatkan'}
              </button>
            </div>
          );
        })}
      </div>

      <SectionHead lbl={`Sewa GOR · ${rp(GOR_RENT)}`} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {RENT.map((r, i) => (
          <Go key={r.place} href="/klub/kalender" className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{r.place}</b><span className="mut" style={{ fontSize: 12 }}>{r.use} · {r.hours} jam</span></span>
            <span style={{ textAlign: 'right', flex: 'none' }}>
              <b className="num" style={{ display: 'block', fontSize: 13.5 }}>{rp(r.amount)}</b>
              <Pill tone={r.status === 'Lunas' ? 'ok' : 'warn'}>{r.status === 'Lunas' ? 'Lunas' : '13 Des'}</Pill>
            </span>
          </Go>
        ))}
      </div>

      <SectionHead lbl="Pengeluaran lain" onClick={() => { setEditing(null); setForm({ what: '', amount: '' }); }} action="+ TAMBAH" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {added.map((x, i) => (
          <SwipeRow key={x.id} left={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => setDrop(x) }} right={{ label: 'Ubah', icon: 'doc', tone: 'warn', onAction: () => { setEditing(x); setForm({ what: String(x.what), amount: String(x.amount) }); } }} style={{ background: '#ffffff' }}>
          <button type="button" onClick={() => { setEditing(x); setForm({ what: String(x.what), amount: String(x.amount) }); }} className="row"
            style={{ width: '100%', padding: '12px 0', fontSize: 13.5, border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'transparent', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}>
            <span className="grow">{String(x.what)}</span>
            {i === 0 && <Pill tone="warn">Baru</Pill>}
            <b className="num">{rp(Number(x.amount))}</b>
          </button>
          </SwipeRow>
        ))}
        {SPEND.map((s, i) => (
          <div key={s.what} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '12px 0', fontSize: 13.5, borderTop: i || added.length ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span>{s.what}</span><b className="num">{rp(s.amount)}</b>
          </div>
        ))}
      </div>
      {added.length > 0 && <SwipeHint text="Geser pengeluaran tambahan ke kanan untuk hapus, ke kiri untuk ubah" />}

      <SectionHead lbl="Pembayaran terbaru" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {PAID.map((p, i) => (
          <div key={p.who} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span style={{ width: 32, height: 32, borderRadius: '50%', background: '#E3F1E7', color: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="check" size={14} stroke={3} /></span>
            <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{p.who}</b><span className="mut" style={{ fontSize: 12 }}>{p.what} · {p.when}</span></span>
            <b className="num" style={{ fontSize: 13 }}>{rp(p.amount)}</b>
          </div>
        ))}
      </div>
      {report === 'sent'
        ? <Done title="Laporan terkirim" sub="Ke bendahara@garudamuda.id · PDF Desember 2026" actions={<button type="button" className="chip" onClick={() => setReport(null)} style={{ height: 40 }}>Tutup</button>} />
        : <button type="button" className="btn center" onClick={() => setReport('ask')}>Kirim laporan ke bendahara</button>}

      <Sheet open={report === 'ask'} onClose={() => setReport(null)} title="Kirim laporan Desember?"
        actions={<>
          <button type="button" className="btn center" onClick={() => { setReport('sent'); notify('Laporan keuangan Desember terkirim.'); }}>Kirim laporan</button>
          <button type="button" className="chip" onClick={() => setReport(null)} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Penerima" v="bendahara@garudamuda.id" />
        <KV k="Iuran masuk" v={rp(income)} />
        <KV k="Pengeluaran" v={rp(spend)} />
        <KV k="Saldo" v={rp(income - spend)} strong />
      </Sheet>

      <Sheet open={!!form} onClose={closeForm} title={editing ? 'Ubah pengeluaran' : 'Tambah pengeluaran'}
        actions={<>
          <button type="button" className="btn center" disabled={!valid} onClick={save}>{editing ? 'Simpan perubahan' : 'Simpan pengeluaran'}</button>
          {editing && <button type="button" className="chip" onClick={() => { setDrop(editing); closeForm(); }} style={{ height: 46, color: '#8E2F0C' }}>Hapus pengeluaran</button>}
          <button type="button" className="chip" onClick={closeForm} style={{ height: 46 }}>Batal</button>
        </>}>
        {form && <>
          <Field id="exp-what" label="Keperluan" error={errors?.what}>
            <input id="exp-what" style={INPUT} value={form.what} placeholder="Contoh: Air minum laga kandang" onChange={(e) => setForm({ ...form, what: e.target.value })} />
          </Field>
          <Field id="exp-amount" label="Nominal (Rp)" error={form.amount !== '' && errors?.amount}>
            <input id="exp-amount" style={INPUT} value={form.amount} inputMode="numeric" placeholder="250000" onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </Field>
        </>}
      </Sheet>
      <Sheet open={!!drop} onClose={() => setDrop(null)} title="Hapus pengeluaran ini?"
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { if (drop) actions.removeItem('klubExpenses', drop.id, 'klub', `Pengeluaran ${String(drop.what)}`); setDrop(null); }}>Ya, hapus</button>
          <button type="button" className="chip" onClick={() => setDrop(null)} style={{ height: 46 }}>Kembali</button>
        </>}>
        {drop && <><KV k="Keperluan" v={String(drop.what)} /><KV k="Nominal" v={rp(Number(drop.amount))} strong /><span className="mut" style={{ fontSize: 12.5 }}>Saldo kas dihitung ulang tanpa pengeluaran ini.</span></>}
      </Sheet>
    </Screen>
  );
}
