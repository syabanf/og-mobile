'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Avatar, BackLink, FlipCard, Go, Icon, KV, Pill, Screen, Sheet } from '@/components/ui';
import { COACHES as DIRECTORY, PEOPLE, rp } from '@/lib/data';
import { useActions, useStore, type Contract } from '@/lib/store';
import { Bar, COACHES as CLUB_COACHES, CONTRACT_TONE, Done, Field, INPUT, SectionHead, playerHref } from '../../_parts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
/** "01 Jul 2025" → months since year 0, for the contract progress bar. */
const monthIndex = (s: string) => {
  const [, m, y] = s.split(' ');
  return Number(y) * 12 + Math.max(0, MONTHS.indexOf(m));
};
const NOW = monthIndex('11 Des 2026');
const END_OPTIONS = ['30 Jun 2027', '31 Des 2027', '30 Jun 2028', '31 Des 2028'];
const TEAMS = ['U15', 'U12'];
const PHONES: Record<string, string> = { dimas: '0812 3344 2291', rina: '0813 5566 4410', yudha: '0812 7788 5127' };

/** Performance and roster per coach for December. */
const WORK: Record<string, { attendance: number; progress: number; done: number; players: string[]; week: [string, string, string][] }> = {
  dimas: { attendance: 92, progress: 8, done: 9, players: ['Raka Pratama', 'Bima Santoso', 'Yoga Saputra', 'Kevin Halim', 'Fajar Nugroho'],
    week: [['Sen 14', '16.00', 'Ball handling · U15'], ['Sab 19', '08.00', 'Walkthrough laga 5 · U15'], ['Sab 19', '16.00', 'Laga 5 vs Elang Timur']] },
  rina: { attendance: 88, progress: 6, done: 8, players: ['Gilang Ramadhan', 'Bima Santoso', 'Nadia Pratama', 'Rafi Akbar'],
    week: [['Rab 16', '16.00', 'Defense & fisik · U15'], ['Kam 17', '15.30', 'Fundamental · U12']] },
  yudha: { attendance: 0, progress: 0, done: 0, players: [], week: [] }
};

type Panel = 'extend' | 'team' | 'draft' | 'end' | 'contact' | 'doc' | null;

export default function View() {
  const { id } = useParams<{ id: string }>();
  const { state, update } = useStore();
  const actions = useActions();
  const [panel, setPanel] = useState<Panel>(null);
  const [done, setDone] = useState<{ title: string; sub: string } | null>(null);
  const [extend, setExtend] = useState({ end: END_OPTIONS[1], fee: '' });
  const [team, setTeam] = useState<{ role: string; teams: string[] }>({ role: '', teams: [] });
  const [reason, setReason] = useState('');
  const [doc, setDoc] = useState<string>('');
  const person = PEOPLE[id as keyof typeof PEOPLE];
  const dir = DIRECTORY[id as keyof typeof DIRECTORY];
  const k = state.contracts.find((c) => c.coach === id);

  if (!person || !dir || !k) {
    return (
      <Screen role="klub" tab="/klub/coach">
        <div className="row"><BackLink href="/klub/coach" /><div className="grow"><span className="lbl">Coach</span><h1 className="h1" style={{ fontSize: 26 }}>Data tidak ditemukan</h1></div></div>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 14, lineHeight: 1.45 }}>Coach ini tidak punya kontrak dengan Garuda Muda BC.</span>
          <Go href="/klub/coach" className="btn ink-btn center">Kembali ke daftar coach</Go>
        </div>
      </Screen>
    );
  }

  const club = CLUB_COACHES.find((c) => c.person === id);
  const work = WORK[id];
  const first = person.name.split(' ')[0];
  const onLeave = (state.items.klubCoachLeave ?? []).find((x) => x.coach === id);
  const start = monthIndex(k.start), end = monthIndex(k.end);
  const elapsed = Math.min(1, Math.max(0, (NOW - start) / Math.max(1, end - start)));
  const left = Math.max(0, end - NOW);
  const ended = k.status === 'Berakhir' || k.status === 'Diputus';

  const close = () => setPanel(null);
  const apply = (fields: Partial<Contract>, text: string, result: { title: string; sub: string }) => {
    actions.setContract(id, fields, text);
    setDone(result);
    close();
  };

  const fee = Number(extend.fee.replace(/\D/g, ''));
  const feeError = extend.fee !== '' && (fee < 500_000 || fee > 50_000_000) && 'Isi fee antara Rp500.000 dan Rp50.000.000.';
  const roleError = team.role.trim().length < 3 && 'Tulis peran, minimal 3 huruf.';
  const reasonError = reason.trim().length < 10 && 'Tulis alasan minimal 10 huruf. Alasan dikirim ke coach dan OBL.';

  const openExtend = () => { setExtend({ end: END_OPTIONS.find((e) => monthIndex(e) > end) ?? END_OPTIONS[3], fee: String(k.fee) }); setPanel('extend'); };
  const openTeam = () => { setTeam({ role: k.role, teams: [...k.teams] }); setPanel('team'); };
  const toggleLeave = () => {
    if (onLeave) actions.removeItem('klubCoachLeave', onLeave.id, 'klub', `Cuti ${person.name}`);
    else actions.addItem('klubCoachLeave', { coach: id, since: '11 Des 2026' }, 'klub', `Cuti ${person.name}`);
  };

  const DOCS = [
    { name: 'Kontrak kerja', meta: k.signedAt ? `Ditandatangani ${k.signedAt}` : 'Belum ditandatangani' },
    { name: dir.license, meta: `${dir.years} tahun melatih` },
    { name: 'Sertifikat P3K olahraga', meta: id === 'yudha' ? 'Belum diunggah' : 'Berlaku s.d. Agu 2027' }
  ];

  return (
    <Screen role="klub" tab="/klub/coach">
      <div className="row"><BackLink href="/klub/coach" /><div className="grow"><span className="lbl">Coach · Garuda Muda BC</span><h1 className="h1" style={{ fontSize: 26 }}>{person.name}</h1></div></div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="row" style={{ gap: 14 }}>
          <Avatar src={person.photo} alt={person.name} size={64} />
          <span className="grow" style={{ minWidth: 0 }}>
            <b style={{ display: 'block', fontSize: 16 }}>{k.role}</b>
            <span style={{ fontSize: 12.5, color: '#BDB7B0' }}>{dir.license} · {dir.focus}</span>
          </span>
        </div>
        <div className="grid3" style={{ gap: 8, borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 12 }}>
          <a href="#kinerja"><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{dir.rating.toLocaleString('id-ID')}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>{dir.reviews} ulasan ›</div></a>
          <a href="#pemain"><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{work.players.length}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>pemain ›</div></a>
          <a href="#riwayat"><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{dir.years}</div><div style={{ fontSize: 11.5, color: '#BDB7B0' }}>tahun melatih ›</div></a>
        </div>
        <span style={{ fontSize: 12.5, color: '#D9D3CC', lineHeight: 1.4 }}>{dir.bio}</span>
      </div>

      {done && (
        <Done title={done.title} sub={done.sub} actions={<>
          <Go href="/klub/kontrak" className="btn center" style={{ height: 40, fontSize: 13 }}>Semua kontrak</Go>
          <button type="button" className="chip" onClick={() => setDone(null)} style={{ height: 40 }}>Tutup</button>
        </>} />
      )}

      <SectionHead lbl="Status" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <KV k="Status kerja" v={<Pill tone={ended ? 'muted' : onLeave ? 'warn' : 'ok'}>{ended ? 'Tidak aktif' : onLeave ? `Cuti sejak ${String(onLeave.since)}` : 'Aktif melatih'}</Pill>} />
        <KV k="Tim" v={k.teams.length ? k.teams.join(', ') : 'Belum ada tim'} />
        <KV k="Verifikasi OBL" v={club?.status ?? 'Aktif'} />
        {!ended && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="chip" onClick={toggleLeave} style={{ height: 38 }}>{onLeave ? 'Akhiri cuti' : 'Catat cuti'}</button>
            <button type="button" className="chip" onClick={openTeam} style={{ height: 38 }}>Ubah tim atau peran</button>
          </div>
        )}
      </div>

      <SectionHead lbl="Kontrak" href="/klub/kontrak" action="SEMUA KONTRAK ↗" />
      <FlipCard height={176} label="Balik kartu kontrak"
        front={
          <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 18 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}><b style={{ fontSize: 16 }}>{k.role}</b><Pill tone={CONTRACT_TONE[k.status]}>{k.status}</Pill></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: '#BDB7B0' }}><span>{k.start}</span><span>{k.end}</span></div>
            <Bar value={elapsed} color={k.status === 'Segera berakhir' ? '#F29A74' : '#8FD3A6'} />
            <span style={{ fontSize: 12.5, color: '#D9D3CC' }}>{ended ? 'Kontrak sudah tidak berjalan.' : k.status === 'Menunggu tanda tangan' ? `Mulai ${k.start} setelah ${first} menandatangani.` : `${left} bulan lagi sampai kontrak berakhir.`}</span>
            <span style={{ fontSize: 11.5, color: '#BDB7B0', marginTop: 'auto' }}>Ketuk untuk melihat syarat kontrak</span>
          </div>
        }
        back={
          <div className="accent" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 18 }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Syarat kontrak</span>
            <span className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>Fee per bulan</span><b className="num">{rp(k.fee)}</b></span>
            <span className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>Sesi per bulan</span><b className="num">{k.sessionsPerMonth}</b></span>
            <span className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>Tim</span><b>{k.teams.join(', ') || 'Belum ada'}</b></span>
            <span className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>Ditandatangani</span><b>{k.signedAt ?? 'Belum'}</b></span>
          </div>
        }
      />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          {k.status === 'Menunggu tanda tangan' && <button type="button" className="btn center" onClick={() => setPanel('draft')}>Kirim ulang draf kontrak</button>}
          {ended && <button type="button" className="btn center" onClick={() => setPanel('draft')}>Tawarkan kontrak baru</button>}
          {(k.status === 'Aktif' || k.status === 'Segera berakhir') && <button type="button" className="btn center" onClick={openExtend}>Perpanjang kontrak</button>}
          <div className="grid2" style={{ gap: 8 }}>
            <button type="button" className="chip" onClick={() => setPanel('contact')} style={{ height: 44 }}>Hubungi {first}</button>
            <button type="button" className="chip" disabled={ended} onClick={() => { setReason(''); setPanel('end'); }} style={{ height: 44, color: ended ? undefined : '#8E2F0C' }}>Putus kontrak</button>
          </div>
          {ended && <span className="mut" style={{ fontSize: 12 }}>Putus kontrak tidak tersedia karena kontrak sudah {k.status.toLowerCase()}.</span>}
        </div>
      </div>

      <SectionHead lbl="Dokumen" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {DOCS.map((d, i) => (
          <button key={d.name} type="button" className="row" onClick={() => { setDoc(d.name); setPanel('doc'); }}
            style={{ width: '100%', padding: '12px 0', border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
            <Icon name="doc" size={18} />
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{d.name}</b><span className="mut" style={{ fontSize: 12 }}>{d.meta}</span></span>
            <Icon name="chevron" size={16} />
          </button>
        ))}
      </div>

      <div id="kinerja" />
      <SectionHead lbl="Kinerja Desember" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {work.players.length === 0 ? (
          <span className="mut" style={{ fontSize: 13 }}>Belum ada sesi. Data kinerja muncul setelah {first} mulai melatih {k.start}.</span>
        ) : <>
          <Go href="/klub/kalender" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>Sesi bulan ini</b><span className="num">{work.done} / {k.sessionsPerMonth}</span></span>
            <Bar value={work.done / k.sessionsPerMonth} />
          </Go>
          <Go href="/klub/skuad" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}><b>Kehadiran pemain di sesinya</b><span className="num">{work.attendance}%</span></span>
            <Bar value={work.attendance / 100} color="#1E6B3A" />
          </Go>
          <Go href="/klub/statistik" className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}><b>Rata-rata kenaikan skor pemain</b><span className="num" style={{ color: '#1E6B3A', fontWeight: 600 }}>▲ {work.progress} poin</span></Go>
          <Go href="/klub/coach#ulasan" className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}><b>Rating wali</b><span className="num">{dir.rating.toLocaleString('id-ID')} dari 5 · {dir.reviews} ulasan</span></Go>
        </>}
      </div>

      <SectionHead lbl="Jadwal minggu ini" href="/klub/kalender" action="KALENDER ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {work.week.map(([day, time, title], i) => (
          <Go key={day + time} href="/klub/kalender" className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <div style={{ width: 52, flex: 'none' }}><div style={{ fontSize: 12, fontWeight: 600 }}>{day}</div><div className="mut num" style={{ fontSize: 12 }}>{time}</div></div>
            <span className="grow" style={{ fontSize: 14, fontWeight: 600 }}>{title}</span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
        {work.week.length === 0 && (
          <button type="button" className="mut" onClick={openTeam} disabled={ended} style={{ fontSize: 13, padding: '12px 0', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer', width: '100%' }}>
            Belum ada jadwal. Tugaskan {first} ke tim supaya sesi masuk kalender.
          </button>
        )}
      </div>

      <div id="pemain" />
      <SectionHead lbl={`Pemain yang dilatih · ${work.players.length}`} href="/klub/skuad" action="SKUAD ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {work.players.map((n, i) => (
          <Go key={n} href={playerHref(n)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ fontSize: 14, fontWeight: 600 }}>{n}</span>
            <Icon name="chevron" size={16} />
          </Go>
        ))}
        {work.players.length === 0 && <div className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada pemain. Pemain ditambahkan otomatis dari tim yang ditugaskan.</div>}
      </div>

      <div id="riwayat" />
      <SectionHead lbl="Riwayat kontrak" />
      <ol className="card" style={{ listStyle: 'none', margin: 0, padding: '6px 16px' }}>
        {k.history.map((h, i) => (
          <li key={h.at + h.text} style={{ display: 'flex', gap: 12, padding: '10px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: i === 0 ? '#C94417' : '#B9B3AC', marginTop: 5, flex: 'none' }} />
            <span><b style={{ display: 'block', fontSize: 13.5 }}>{h.text}</b><span className="mut num" style={{ fontSize: 12 }}>{h.at}</span></span>
          </li>
        ))}
      </ol>

      <Sheet open={panel === 'extend'} onClose={close} title={`Perpanjang kontrak ${first}`}
        actions={<>
          <button type="button" className="btn center" disabled={!!feeError || extend.fee === ''} onClick={() => apply({ end: extend.end, fee, status: 'Aktif' }, `Kontrak ${person.name} diperpanjang s.d. ${extend.end}, fee ${rp(fee)}.`, { title: 'Kontrak diperpanjang', sub: `${person.name} s.d. ${extend.end} · ${rp(fee)} per bulan` })}>Simpan perpanjangan</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Berakhir sekarang" v={k.end} />
        <Field id="ext-end" label="Berakhir baru">
          <select id="ext-end" style={INPUT} value={extend.end} onChange={(e) => setExtend({ ...extend, end: e.target.value })}>
            {END_OPTIONS.filter((e) => monthIndex(e) > end).map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </Field>
        <Field id="ext-fee" label="Fee per bulan (Rp)" error={feeError}>
          <input id="ext-fee" style={INPUT} inputMode="numeric" value={extend.fee} onChange={(e) => setExtend({ ...extend, fee: e.target.value })} />
        </Field>
        {fee > 0 && !feeError && <KV k="Perubahan fee" v={fee === k.fee ? 'Tetap' : `${fee > k.fee ? 'Naik' : 'Turun'} ${rp(Math.abs(fee - k.fee))}`} />}
      </Sheet>

      <Sheet open={panel === 'team'} onClose={close} title="Ubah tim dan peran"
        actions={<>
          <button type="button" className="btn center" disabled={!!roleError} onClick={() => {
            if (club) update((d) => { d.club.coaches[club.id] = team.teams; });
            apply({ role: team.role.trim(), teams: team.teams }, `Peran ${person.name} jadi ${team.role.trim()} (${team.teams.join(', ') || 'tanpa tim'}).`, { title: 'Tim dan peran diperbarui', sub: `${team.role.trim()} · ${team.teams.join(', ') || 'tanpa tim'}` });
          }}>Simpan</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <Field id="team-role" label="Peran" error={roleError}>
          <input id="team-role" style={INPUT} value={team.role} onChange={(e) => setTeam({ ...team, role: e.target.value })} />
        </Field>
        <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <legend style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Tim</legend>
          {TEAMS.map((t) => (
            <label key={t} className="row" style={{ fontSize: 14, gap: 10 }}>
              <input type="checkbox" checked={team.teams.includes(t)} onChange={() => setTeam({ ...team, teams: team.teams.includes(t) ? team.teams.filter((x) => x !== t) : [...team.teams, t] })} style={{ width: 20, height: 20, accentColor: '#C94417' }} />
              Tim {t}
            </label>
          ))}
        </fieldset>
      </Sheet>

      <Sheet open={panel === 'draft'} onClose={close} title={ended ? 'Tawarkan kontrak baru?' : 'Kirim ulang draf kontrak?'}
        actions={<>
          <button type="button" className="btn center" onClick={() => apply(ended ? { status: 'Menunggu tanda tangan', signedAt: undefined } : {}, ended ? `Kontrak baru ditawarkan ke ${person.name}.` : `Draf kontrak dikirim ulang ke ${person.name}.`, { title: 'Draf kontrak terkirim', sub: `${first} menerima draf di aplikasi OG dan bisa menandatangani di sana` })}>Kirim draf</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Coach" v={person.name} />
        <KV k="Peran" v={k.role} />
        <KV k="Periode" v={`${k.start} s.d. ${k.end}`} />
        <KV k="Fee per bulan" v={rp(k.fee)} strong />
      </Sheet>

      <Sheet open={panel === 'end'} onClose={close} title={`Putus kontrak ${first}?`}
        actions={<>
          <button type="button" className="btn center ink-btn" disabled={!!reasonError} onClick={() => apply({ status: 'Diputus', end: '11 Des 2026' }, `Kontrak ${person.name} diputus: ${reason.trim()}`, { title: 'Kontrak diputus', sub: `${first} dan OBL sudah diberi tahu. Fee Desember dibayar prorata.` })}>Putus kontrak</button>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Batal</button>
        </>}>
        <KV k="Tim yang ditinggalkan" v={k.teams.join(', ') || 'Tidak ada'} />
        <KV k="Fee prorata Desember" v={rp(Math.round((k.fee * 11) / 31))} strong />
        <Field id="end-reason" label="Alasan" error={reason !== '' && reasonError}>
          <textarea id="end-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} style={{ ...INPUT, height: 'auto', padding: 12, resize: 'vertical' }} />
        </Field>
        <span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>Sesi {first} setelah hari ini dikosongkan dari kalender. Tindakan ini tidak bisa dibatalkan.</span>
      </Sheet>

      <Sheet open={panel === 'contact'} onClose={close} title={`Hubungi ${first}`}
        actions={<>
          <a href={`tel:${PHONES[id].replace(/\s/g, '')}`} className="btn center">Telepon {PHONES[id]}</a>
          <a href={`https://wa.me/62${PHONES[id].replace(/\s/g, '').slice(1)}`} target="_blank" rel="noreferrer" className="btn center ink-btn">Chat WhatsApp</a>
          <button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>
        </>}>
        <KV k="Nama" v={person.name} />
        <KV k="Nomor HP" v={PHONES[id]} />
        <KV k="Jam kerja" v="Sen sampai Sab, 08.00 sampai 18.00" />
      </Sheet>

      <Sheet open={panel === 'doc'} onClose={close} title={doc}
        actions={<button type="button" className="chip" onClick={close} style={{ height: 46 }}>Tutup</button>}>
        <KV k="Pemilik" v={person.name} />
        <KV k="Klub" v="Garuda Muda BC" />
        {doc === 'Kontrak kerja' ? <>
          <KV k="Periode" v={`${k.start} s.d. ${k.end}`} />
          <KV k="Status" v={k.status} />
          <KV k="Ditandatangani" v={k.signedAt ?? 'Belum'} />
        </> : <KV k="Diverifikasi OBL" v={id === 'yudha' ? 'Sedang diproses' : 'Ya'} />}
        <span className="mut" style={{ fontSize: 12.5 }}>Salinan dokumen tersimpan di arsip OBL dan bisa diminta lewat admin.</span>
      </Sheet>
    </Screen>
  );
}
