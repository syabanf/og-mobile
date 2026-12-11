'use client';

import { useState } from 'react';
import { Avatar, Go, Icon, KV, Pill, Screen, Sheet, Tilt } from '@/components/ui';
import { PEOPLE } from '@/lib/data';
import { useActions, useStore, type Item } from '@/lib/store';
import { Bar, COACHES, Done, Field, INPUT, SectionHead, coachHref } from '../_parts';

const BLANK = { name: 'Yudha Pratama', phone: '0812 7788 5127', team: 'U12' };
const PHONE = /^08[0-9 ]{8,13}$/;

const TEAMS = ['U15', 'U12'];

/** License per coach: name, issuer number, valid until, share of the license period used. */
const LICENSES: Record<string, { name: string; no: string; until: string; used: number; extra: string }> = {
  dh: { name: 'Lisensi PERBASI B', no: 'PB-B-2291', until: 'Mar 2028', used: 0.35, extra: 'P3K olahraga · berlaku s.d. Agu 2027' },
  rk: { name: 'Lisensi PERBASI C', no: 'PB-C-4410', until: 'Feb 2027', used: 0.9, extra: 'Strength & conditioning dasar' },
  yp: { name: 'Lisensi PERBASI C', no: 'PB-C-5127', until: 'Sedang diverifikasi', used: 0, extra: 'Unggah sertifikat P3K sebelum 20 Des' }
};

/** Weekly sessions per team. */
const SESSIONS = [
  { day: 'Sen 14', time: '16.00', title: 'Ball handling', team: 'U15', place: 'GOR Cempaka Putih' },
  { day: 'Rab 16', time: '16.00', title: 'Defense & fisik', team: 'U15', place: 'GOR Cempaka Putih' },
  { day: 'Kam 17', time: '15.30', title: 'Fundamental U12', team: 'U12', place: 'Lapangan SMP 216' },
  { day: 'Sab 19', time: '08.00', title: 'Walkthrough laga 5', team: 'U15', place: 'GOR Cempaka Putih' }
];

const REVIEWS = [
  { who: 'Sari Pratama', photo: '/img/av-sari.jpg', coach: 'Coach Dimas', id: 'dimas', stars: 5, text: 'Raka sekarang latihan shooting sendiri di rumah. Catatan latihannya jelas dan rutin dikirim.' },
  { who: 'Wali Bima S.', coach: 'Coach Rina', id: 'rina', stars: 5, text: 'Program fisiknya terukur. Bima tidak cedera lagi sejak ikut sesi Rabu.' },
  { who: 'Wali Haikal F.', coach: 'Coach Dimas', id: 'dimas', stars: 4, text: 'Bagus, tapi jadwal Sabtu sering mepet dengan les sekolah.' }
];

export default function KlubCoach() {
  const { state, update } = useStore();
  const actions = useActions();
  const { invited, coaches: assigned } = state.club;
  const list = COACHES.filter((c) => c.id !== 'yp' || invited);
  const invites = state.items.klubInvites ?? [];
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [drop, setDrop] = useState<Item | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  const errors = form && {
    name: form.name.trim().length < 3 && 'Isi nama lengkap, minimal 3 huruf.',
    phone: !PHONE.test(form.phone.trim()) && 'Nomor HP diawali 08, 10 sampai 13 angka.'
  };
  const valid = !!form && !errors?.name && !errors?.phone;

  const submit = () => {
    if (!form || !valid) return;
    const fields = { name: form.name.trim(), phone: form.phone.trim(), team: form.team };
    if (editing) {
      actions.updateItem('klubInvites', editing.id, fields, 'klub', `Undangan coach ${fields.name}`);
    } else {
      actions.addItem('klubInvites', { ...fields, status: 'Menunggu verifikasi OBL' }, 'klub', `Undangan coach ${fields.name}`);
      if (fields.name.toLowerCase() === 'yudha pratama') update((d) => { d.club.invited = true; });
      setSent(fields.name);
    }
    setForm(null);
    setEditing(null);
  };

  const toggle = (id: string, team: string) => update((d) => {
    const teams = d.club.coaches[id] ?? [];
    d.club.coaches[id] = teams.includes(team) ? teams.filter((t) => t !== team) : [...teams, team];
  });

  return (
    <Screen role="klub">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div><span className="lbl">Garuda Muda BC</span><h1 className="h1" style={{ marginTop: 2 }}>Coach</h1></div>
        <button type="button" className="btn center" onClick={() => { setEditing(null); setForm(BLANK); }} style={{ height: 44, padding: '0 16px', fontSize: 13 }}>+ Undang</button>
      </div>

      <Tilt className="ink grid3" style={{ padding: '16px 18px' }}>
        <a href="#lisensi"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>{list.length}</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>coach terdaftar ›</div></a>
        <a href="#jadwal"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>2</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>tim: U15, U12 ›</div></a>
        <a href="#ulasan"><div className="num" style={{ fontSize: 26, fontWeight: 600 }}>4,7</div><div style={{ fontSize: 12, color: '#BDB7B0' }}>rata-rata ulasan ›</div></a>
      </Tilt>

      <Go href="/klub/kontrak" className="card row" style={{ padding: '12px 14px' }}>
        <span style={{ width: 40, height: 40, borderRadius: 12, background: '#FBE3D8', color: '#8E2F0C', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="doc" size={20} /></span>
        <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Kontrak coach</b><span className="mut" style={{ fontSize: 12.5 }}>{state.contracts.filter((x) => x.status !== 'Aktif').length} perlu perhatian · {state.contracts.length} kontrak</span></span>
        <Icon name="chevron" size={18} />
      </Go>

      {sent && (
        <Done title={`Undangan terkirim ke ${sent}`} sub="OBL memverifikasi lisensi sebelum coach aktif, biasanya 2 hari kerja."
          actions={<button type="button" className="chip" onClick={() => setSent(null)} style={{ height: 40 }}>Tutup</button>} />
      )}

      {invites.length > 0 && (
        <>
          <SectionHead lbl={`Undangan terkirim · ${invites.length}`} />
          <div className="card" style={{ padding: '4px 16px' }}>
            {invites.map((v, i) => (
              <button key={v.id} type="button" className="row" onClick={() => { setEditing(v); setForm({ name: String(v.name), phone: String(v.phone), team: String(v.team) }); }}
                style={{ width: '100%', padding: '12px 0', border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
                <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 14.5 }}>{String(v.name)}</b><span className="mut" style={{ fontSize: 12 }}>{String(v.team)} · {String(v.phone)} · {String(v.status)}</span></span>
                {i === 0 && <Pill tone="warn">Baru</Pill>}
                <Icon name="chevron" size={16} />
              </button>
            ))}
          </div>
        </>
      )}

      {list.map((c) => {
        const person = PEOPLE[c.person];
        const teams = assigned[c.id] ?? [];
        const k = state.contracts.find((x) => x.coach === c.person);
        return (
          <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}>
            <Go href={coachHref(c.person)} className="row">
              <Avatar src={person.photo} alt={person.name} />
              <div className="grow"><div style={{ fontSize: 16, fontWeight: 700 }}>{person.name}</div><div className="mut" style={{ fontSize: 12.5 }}>{c.role}</div></div>
              <Pill tone={c.status === 'Aktif' ? 'ok' : 'warn'}>{c.status}</Pill>
              <Icon name="chevron" size={16} />
            </Go>
            <Go href={coachHref(c.person)} className="grid3" style={{ fontSize: 12 }}>
              <div><div className="mut">Ulasan</div><b className="num" style={{ fontSize: 14 }}>{c.rating}</b></div>
              <div><div className="mut">Pemain</div><b className="num" style={{ fontSize: 14 }}>{c.players}</b></div>
              <div><div className="mut">Kontrak s.d.</div><b style={{ fontSize: 14 }}>{k ? k.end : c.until}</b></div>
            </Go>
            {k && (
              <Go href="/klub/kontrak" className="row" style={{ gap: 8, fontSize: 12.5 }}>
                <span className="mut grow">Kontrak · {k.role}</span>
                <Pill tone={k.status === 'Aktif' ? 'ok' : k.status === 'Berakhir' || k.status === 'Diputus' ? 'muted' : 'warn'}>{k.status}</Pill>
              </Go>
            )}
            <div className="row" style={{ gap: 8, borderTop: '1px solid rgba(17,17,17,0.08)', paddingTop: 12 }}>
              <span className="mut grow" style={{ fontSize: 12, fontWeight: 600 }}>Tugaskan ke tim</span>
              {TEAMS.map((t) => {
                const on = teams.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    className={'chip' + (on ? ' on' : '')}
                    aria-pressed={on}
                    aria-label={`${t} untuk ${person.name}`}
                    onClick={() => toggle(c.id, t)}
                    style={{ height: 32, padding: '0 12px', fontSize: 12 }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div id="lisensi" />
      <SectionHead lbl="Lisensi & sertifikasi" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {list.map((c, i) => {
          const lic = LICENSES[c.id];
          const soon = lic.used >= 0.8;
          return (
            <Go key={c.id} href={coachHref(c.person)} style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 6, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                <span><b style={{ display: 'block', fontSize: 14.5 }}>{PEOPLE[c.person].name}</b><span className="mut" style={{ fontSize: 12 }}>{lic.name} · <span className="num">{lic.no}</span></span></span>
                <Pill tone={lic.used === 0 ? 'muted' : soon ? 'warn' : 'ok'}>{lic.used === 0 ? 'Proses' : soon ? 'Segera habis' : 'Berlaku'}</Pill>
              </div>
              {lic.used > 0 && <Bar value={lic.used} color={soon ? '#8E2F0C' : '#1E6B3A'} />}
              <span className="mut" style={{ fontSize: 12 }}>Berlaku s.d. {lic.until} · {lic.extra}</span>
            </Go>
          );
        })}
      </div>

      <div id="jadwal" />
      <SectionHead lbl="Jadwal coach minggu depan" href="/klub/kalender" action="KALENDER ↗" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {SESSIONS.map((s, i) => {
          const crew = list.filter((c) => (assigned[c.id] ?? []).includes(s.team));
          return (
            <Go key={s.day} href="/klub/kalender" className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <div style={{ width: 52, flex: 'none' }}><div style={{ fontSize: 12, fontWeight: 600 }}>{s.day}</div><div className="mut num" style={{ fontSize: 12 }}>{s.time}</div></div>
              <div className="grow"><b style={{ display: 'block', fontSize: 14 }}>{s.title} · {s.team}</b><span className="mut" style={{ fontSize: 12 }}>{s.place}</span></div>
              {crew.length > 0 ? (
                <div style={{ display: 'flex' }}>
                  {crew.map((c, k) => (
                    <span key={c.id} style={{ marginLeft: k ? -10 : 0, border: '2px solid #ffffff', borderRadius: '50%', display: 'flex' }}>
                      <Avatar src={PEOPLE[c.person].photo} alt={PEOPLE[c.person].name} size={28} />
                    </span>
                  ))}
                </div>
              ) : <Pill tone="warn">Belum ada coach</Pill>}
            </Go>
          );
        })}
      </div>
      <div className="mut" style={{ fontSize: 12, marginTop: -6 }}>Coach di jadwal mengikuti penugasan tim di atas.</div>

      <div id="ulasan" />
      <SectionHead lbl="Ulasan wali" />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {REVIEWS.map((r) => (
          <Go key={r.who} href={coachHref(r.id)} className="card" style={{ flex: 'none', scrollSnapAlign: 'start', width: 250, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <figure style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
            <div style={{ color: '#C94417', fontSize: 14, letterSpacing: 2 }} role="img" aria-label={`${r.stars} dari 5 bintang`}>{'★'.repeat(r.stars)}<span style={{ color: '#D9D3CC' }}>{'★'.repeat(5 - r.stars)}</span></div>
            <blockquote style={{ margin: 0, fontSize: 13.5, lineHeight: 1.4 }}>{r.text}</blockquote>
            <figcaption className="row" style={{ gap: 8, marginTop: 'auto' }}>
              {r.photo
                ? <Avatar src={r.photo} alt={r.who} size={28} />
                : <span aria-hidden="true" style={{ width: 28, height: 28, borderRadius: '50%', background: '#FBE3D8', color: '#8E2F0C', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>W</span>}
              <span style={{ fontSize: 12 }}><b>{r.who}</b><span className="mut"> · {r.coach}</span></span>
            </figcaption>
            </figure>
          </Go>
        ))}
      </div>
      <Sheet open={!!form} onClose={() => { setForm(null); setEditing(null); }} title={editing ? 'Ubah undangan coach' : 'Undang coach baru'}
        actions={<>
          <button type="button" className="btn center" disabled={!valid} onClick={submit}>{editing ? 'Simpan perubahan' : 'Kirim undangan'}</button>
          {editing && <button type="button" className="chip" onClick={() => { setDrop(editing); setForm(null); setEditing(null); }} style={{ height: 46, color: '#8E2F0C' }}>Batalkan undangan</button>}
          <button type="button" className="chip" onClick={() => { setForm(null); setEditing(null); }} style={{ height: 46 }}>Batal</button>
        </>}>
        {form && <>
          <Field id="inv-name" label="Nama coach" error={errors?.name}>
            <input id="inv-name" style={INPUT} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" />
          </Field>
          <Field id="inv-phone" label="Nomor HP" error={errors?.phone}>
            <input id="inv-phone" style={INPUT} value={form.phone} inputMode="tel" onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="off" />
          </Field>
          <Field id="inv-team" label="Tugaskan ke tim">
            <select id="inv-team" style={INPUT} value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })}>
              {TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <span className="mut" style={{ fontSize: 12.5, lineHeight: 1.4 }}>Coach menerima SMS berisi tautan untuk membuat akun OG dan mengunggah lisensi PERBASI.</span>
        </>}
      </Sheet>

      <Sheet open={!!drop} onClose={() => setDrop(null)} title="Batalkan undangan ini?"
        actions={<>
          <button type="button" className="btn center ink-btn" onClick={() => { if (drop) actions.removeItem('klubInvites', drop.id, 'klub', `Undangan coach ${String(drop.name)}`); setDrop(null); }}>Ya, batalkan undangan</button>
          <button type="button" className="chip" onClick={() => setDrop(null)} style={{ height: 46 }}>Kembali</button>
        </>}>
        {drop && <><KV k="Coach" v={String(drop.name)} /><KV k="Tim" v={String(drop.team)} /><span className="mut" style={{ fontSize: 12.5 }}>Tautan di SMS coach tidak berlaku lagi.</span></>}
      </Sheet>
    </Screen>
  );
}
