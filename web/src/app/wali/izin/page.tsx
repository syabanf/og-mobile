'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Avatar, BackLink, CountUp, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { detail } from '@/lib/data';
import { useActions, useStore, type Consent, type DemoState } from '@/lib/store';
import { DETAILS, SectionHead, SUMMARY, SWIPE_CARD } from '../_parts';

const FROM: Record<Consent['from'], [string, string]> = {
  'Coach Dimas': ['DH', '#111111'],
  'Garuda Muda BC': ['GM', '#57524D'],
  OBL: ['OBL', '#C94417']
};

const CHECKS = [
  'Saya wali sah Nadia Pratama dan data di akun OG-nya benar.',
  'Nadia boleh ikut latihan fisik dan cek skill selama camp.',
  'OBL boleh mencatat statistik Nadia. Data anak tidak tampil publik.'
];

const ROUND: React.CSSProperties = { width: 36, padding: 0 };

/** Decisions from before this demo session, oldest last. */
const PAST: { title: string; meta: string; ok: boolean; href: string }[] = [
  { title: 'Raka ikut Laga 1–4 Musim Perdana', meta: 'Garuda Muda BC · 18 Nov', ok: true, href: detail('game', 'g1') },
  { title: 'Akun OG Nadia dibuat', meta: 'OBL · 10 Nov', ok: true, href: '/wali/nadia' },
  { title: 'Nomor HP Raka tampil di grup tim', meta: 'Garuda Muda BC · 02 Nov', ok: false, href: '/akun' }
];

const SHARED: [string, string, string][] = [
  ['Statistik laga', 'Coach, klub, OBL', 'Selalu'],
  ['Foto & video laga', 'Media klub', 'Dengan izin'],
  ['Tanggal lahir & KK', 'Verifikasi OBL', 'Tidak publik'],
  ['Nomor HP & alamat', 'Hanya wali', 'Tidak dibagikan']
];

const FAQ = [
  ['Apa yang terjadi kalau saya menolak?', 'Pendaftaran atau kegiatan itu batal untuk anak Ibu. Pemohon mendapat notifikasi tanpa alasan. Ibu bisa mengubah keputusan selama pendaftaran masih buka.'],
  ['Siapa yang bisa meminta izin?', 'Hanya OBL, klub tempat anak terdaftar (Garuda Muda BC), dan coach yang ditugaskan klub. Permintaan dari pihak lain tidak bisa masuk.'],
  ['Bisakah izin dicabut?', 'Bisa, kecuali kegiatan sudah berjalan. Hubungi admin klub atau tekan Ubah keputusan pada izin yang ditolak.']
];

type Verdict = 'approved' | 'declined';

/** What a decision changes, in the guardian's words. */
function effect(state: DemoState, c: Consent, d: Verdict): string {
  const reg = c.unlocks && state.registrations.find((r) => r.code === c.unlocks);
  if (reg) {
    return d === 'approved'
      ? `Pendaftaran ${reg.regNo} (${reg.title}) lanjut ke tinjauan OBL.`
      : `Pendaftaran ${reg.regNo} batal dengan status Ditolak wali.`;
  }
  if (c.id === 'camp-nadia') return d === 'approved' ? 'Nadia terdaftar di Youth Skills Camp Bandung dan ditinjau OBL. Hasil cek skill masuk Paspor OG-nya.' : 'Nadia tidak ikut camp. OBL menerima penolakan tanpa alasan.';
  if (c.id === 'media-raka') return d === 'approved' ? 'Foto laga Raka boleh tampil di Instagram Garuda Muda BC.' : 'Foto Raka tidak dipakai di media klub. Wajahnya diburamkan di foto tim.';
  return d === 'approved' ? `${c.child} ikut ${c.title}. ${c.from} mendapat konfirmasi.` : `${c.child} tidak ikut ${c.title}.`;
}

export default function WaliIzin() {
  const { state, update } = useStore();
  const { decide } = useActions();
  const [checks, setChecks] = useState([true, false, false]);
  const [ask, setAsk] = useState<{ id: string; d: Verdict } | null>(null);
  const [done, setDone] = useState<{ id: string; d: Verdict; text: string } | null>(null);
  const asked = ask && state.consents.find((c) => c.id === ask.id);
  const confirm = () => {
    if (!ask || !asked) return;
    const text = effect(state, asked, ask.d);
    decide(ask.id, ask.d);
    if (ask.id !== 'camp-nadia') setDone({ ...ask, text });
    setAsk(null);
  };
  const doneConsent = done && state.consents.find((c) => c.id === done.id);

  const camp = state.consents.find((c) => c.id === 'camp-nadia');
  const others = state.consents.filter((c) => c.id !== 'camp-nadia');
  const openCount = state.consents.filter((c) => c.status === 'pending').length;
  const ready = checks.every(Boolean);
  const decided = state.consents.filter((c) => c.status !== 'pending');
  const kids = (['Raka', 'Nadia'] as const).map((child) => {
    const mine = state.consents.filter((c) => c.child === child);
    return { child, pending: mine.filter((c) => c.status === 'pending').length, approved: mine.filter((c) => c.status === 'approved').length };
  });

  const reopenCamp = () => {
    update((d) => {
      const c = d.consents.find((x) => x.id === 'camp-nadia');
      if (c) c.status = 'pending';
    });
    setChecks([true, false, false]);
  };

  return (
    <Screen role="wali">
      <div className="row">
        <BackLink href="/wali" />
        <div>
          <span className="lbl">Raka &amp; Nadia</span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Izin wali</h1>
        </div>
      </div>

      {done && doneConsent && (
        <div className="card" role="status" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
          <span style={{ width: 48, height: 48, borderRadius: '50%', background: done.d === 'approved' ? '#E3F1E7' : 'rgba(17,17,17,0.08)', color: done.d === 'approved' ? '#1E6B3A' : '#57524D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700 }}>
            {done.d === 'approved' ? <Icon name="check" size={24} stroke={2.5} /> : '✕'}
          </span>
          <div style={{ fontSize: 20, fontWeight: 600, textTransform: 'uppercase' }}>{done.d === 'approved' ? 'Izin diberikan' : 'Izin ditolak'}</div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{doneConsent.title}</div>
          <div className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>{done.text} {doneConsent.from} sudah mendapat notifikasi.</div>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Go href={detail('consent', done.id)} className="btn ink-btn center">Lihat detail izin</Go>
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setDone(null)}>Tutup</button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span className="lbl">Permintaan lain · {openCount} menunggu</span>
        {others.map((r) => {
          const [initials, tint] = FROM[r.from];
          return (
            <SwipeRow
              key={r.id}
              className="card"
              style={SWIPE_CARD}
              left={r.status === 'pending' ? { label: 'Setujui', icon: 'check', tone: 'ok', onAction: () => setAsk({ id: r.id, d: 'approved' }) } : undefined}
              right={r.status === 'pending' ? { label: 'Tolak', tone: 'danger', onAction: () => setAsk({ id: r.id, d: 'declined' }) } : undefined}
            >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Go href={detail('consent', r.id)} className="row grow" style={{ gap: 10 }}>
                <span style={{ width: 34, height: 34, borderRadius: 10, background: tint, color: '#ffffff', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{initials}</span>
                <span className="grow">
                  <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{r.title}</span>
                  <span className="mut" style={{ display: 'block', fontSize: 12 }}>{r.meta}</span>
                </span>
              </Go>
              {r.status === 'pending' ? (
                <>
                  <button type="button" onClick={() => setAsk({ id: r.id, d: 'declined' })} aria-label={`Tolak ${r.title}`} className="chip" style={ROUND}>✕</button>
                  <button type="button" onClick={() => setAsk({ id: r.id, d: 'approved' })} aria-label={`Setujui ${r.title}`} className="chip on" style={{ ...ROUND, background: '#C94417', borderColor: '#C94417' }}>✓</button>
                </>
              ) : (
                <span key={r.status} className="pop" style={{ display: 'inline-flex', flex: 'none' }}><Pill tone={r.status === 'approved' ? 'ok' : 'muted'}>{r.status === 'approved' ? 'Disetujui' : 'Ditolak'}</Pill></span>
              )}
            </div>
            </SwipeRow>
          );
        })}
        {others.some((r) => r.status === 'pending') && <SwipeHint text="Geser kanan setujui, geser kiri tolak" />}
      </div>

      {camp && (
        <>
          <Tilt style={{ borderRadius: 24 }}>
          <Go href={detail('event', 'CAMP-BDG-2026')} className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="lbl">CAMP-BDG-2026 · untuk Nadia (11 th)</span>
            <div style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.1, textTransform: 'uppercase' }}>OBL Youth Skills Camp Bandung 2026</div>
            <div className="grid3 mut" style={{ fontSize: 12, marginTop: 4 }}>
              <div>Tanggal<b style={{ display: 'block', color: '#ffffff', fontSize: 14 }}>20–22 Des</b></div>
              <div>Kota<b style={{ display: 'block', color: '#ffffff', fontSize: 14 }}>Bandung</b></div>
              <div>Biaya<b style={{ display: 'block', color: '#ffffff', fontSize: 14 }}>Rp0</b></div>
            </div>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', color: '#F29A74' }}>DETAIL EVENT ↗</span>
          </Go>
          </Tilt>

          {camp.status === 'pending' && (
            <>
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 16px' }}>
                {CHECKS.map((text, i) => (
                  <label key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 0', fontSize: 14, lineHeight: 1.35, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={checks[i]}
                      onChange={() => setChecks(checks.map((v, j) => (j === i ? !v : v)))}
                      style={{ width: 22, height: 22, margin: 0, accentColor: '#C94417', flex: 'none' }}
                    />
                    <span>{text}</span>
                  </label>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 10 }}>
                <button type="button" className="btn center" onClick={() => setAsk({ id: 'camp-nadia', d: 'declined' })} style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.85)', color: '#111111' }}>Tolak</button>
                <button type="button" className="btn" onClick={() => setAsk({ id: 'camp-nadia', d: 'approved' })} disabled={!ready} style={{ paddingRight: 6 }}>
                  Beri izin<span className="arr"><Icon name="check" size={16} stroke={2.5} /></span>
                </button>
              </div>
              {!ready && <div className="mut" style={{ fontSize: 12, textAlign: 'right' }}>Centang semua pernyataan dulu ({checks.filter(Boolean).length}/{CHECKS.length})</div>}
            </>
          )}

          {camp.status === 'approved' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
              <span style={{ width: 48, height: 48, borderRadius: '50%', background: '#E3F1E7', color: '#1E6B3A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={24} stroke={2.5} /></span>
              <div style={{ fontSize: 22, fontWeight: 600, textTransform: 'uppercase' }}>Izin terkirim</div>
              <div className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>Pendaftaran Nadia lanjut ke tim OBL untuk ditinjau. Ibu dan Nadia mendapat notifikasi saat dikonfirmasi.</div>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <Link href="/wali" className="btn ink-btn center">Kembali ke beranda</Link>
                <Go href="/wali/nadia" className="chip" style={{ height: 44 }}>Profil Nadia</Go>
              </div>
            </div>
          )}

          {camp.status === 'declined' && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 22, fontWeight: 600, textTransform: 'uppercase' }}>Izin ditolak</div>
              <div className="mut" style={{ fontSize: 14 }}>Nadia tidak terdaftar di camp ini. Ibu bisa memberi izin lagi selama pendaftaran masih buka.</div>
              <button type="button" className="chip" onClick={reopenCamp} style={{ alignSelf: 'flex-start', height: 44 }}>Ubah keputusan</button>
            </div>
          )}
        </>
      )}

      <SectionHead label="Ringkasan per anak" />
      <div className="grid2">
        {kids.map((k) => (
          <Go key={k.child} href={k.child === 'Raka' ? detail('player', 'raka') : '/wali/nadia'} className="card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="row" style={{ gap: 8 }}>
              <Avatar src={k.child === 'Raka' ? '/img/av-raka.jpg' : '/img/av-nadia.jpg'} alt={`${k.child} Pratama`} size={32} />
              <b style={{ fontSize: 15 }}>{k.child}</b>
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: 12 }}>
              <div><div key={k.pending} className="num pop" style={{ fontSize: 20, fontWeight: 600, color: k.pending ? '#C94417' : undefined }}>{k.pending}</div><span className="mut">menunggu</span></div>
              <div><div className="num" style={{ fontSize: 20, fontWeight: 600 }}><CountUp value={k.approved} /></div><span className="mut">disetujui</span></div>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead label="Riwayat keputusan" />
      <div className="card" style={{ padding: '6px 16px' }}>
        {[...decided.map((c) => ({ title: c.title, meta: `${c.child} · ${c.from}`, ok: c.status === 'approved', href: detail('consent', c.id) })), ...PAST].map((h, i) => (
          <Go key={h.title} href={h.href} className={i ? 'divider' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0' }}>
            <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: h.ok ? '#E3F1E7' : 'rgba(17,17,17,0.08)', color: h.ok ? '#1E6B3A' : '#57524D', fontSize: 13, fontWeight: 700 }}>
              {h.ok ? '✓' : '✕'}
            </span>
            <span className="grow">
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{h.title}</span>
              <span className="mut" style={{ display: 'block', fontSize: 12 }}>{h.meta}</span>
            </span>
            <span className="mut" style={{ fontSize: 12, fontWeight: 600 }}>{h.ok ? 'Disetujui' : 'Ditolak'}</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Data anak yang dibagikan" href="/akun" more="ATUR PRIVASI ↗" />
      <div className="ink" style={{ padding: '6px 16px' }}>
        {SHARED.map(([what, who, when], i) => (
          <Go key={what} href="/akun" className={i ? 'divider' : undefined} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', fontSize: 13 }}>
            <div className="grow">
              <b style={{ fontWeight: 600, fontSize: 14 }}>{what}</b>
              <div className="mut" style={{ fontSize: 12 }}>{who}</div>
            </div>
            <span className="pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#F29A74' }}>{when}</span>
          </Go>
        ))}
      </div>

      <SectionHead label="Pertanyaan wali" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {FAQ.map(([q, a], i) => (
          <details key={q} className={i ? 'divider' : undefined} style={DETAILS}>
            <summary style={SUMMARY}>{q}<span aria-hidden="true">+</span></summary>
            <p className="mut" style={{ fontSize: 13, lineHeight: 1.45, marginTop: 6 }}>{a}</p>
          </details>
        ))}
      </div>
      <Sheet
        open={!!asked}
        onClose={() => setAsk(null)}
        title={ask?.d === 'approved' ? 'Beri izin?' : 'Tolak izin?'}
        actions={
          <>
            <button type="button" className={ask?.d === 'approved' ? 'btn center' : 'btn ink-btn center'} onClick={confirm}>
              {ask?.d === 'approved' ? 'Ya, beri izin' : 'Ya, tolak izin'}
            </button>
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setAsk(null)}>Batal</button>
          </>
        }
      >
        {asked && ask && (
          <>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <KV k="Permintaan" v={asked.title} />
              <KV k="Untuk" v={`${asked.child} Pratama`} />
              <KV k="Dari" v={asked.from} />
              <KV k="Keterangan" v={asked.meta} />
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.45 }}>
              <b>{ask.d === 'approved' ? 'Yang terbuka setelah izin:' : 'Yang terjadi setelah ditolak:'}</b> {effect(state, asked, ask.d)}
            </div>
            <div className="mut" style={{ fontSize: 12 }}>Ibu bisa mengubah keputusan selama pendaftaran atau kegiatan belum berjalan.</div>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
