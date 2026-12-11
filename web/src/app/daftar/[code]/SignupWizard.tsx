'use client';

import { useParams, useRouter } from 'next/navigation';
import { useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from 'react';
import { Go, Icon, KV, Screen, Sheet } from '@/components/ui';
import { RAKA } from '@/lib/data';
import { useActions, useStore, type SignupForm } from '@/lib/store';
import { NotFound, PageHead, Quota, feeLabel, findEvent, useShellRole } from '../../obl/_parts';

const STEPS = ['Akun OG', 'Data pemain', 'Wali & izin', 'Dari mana tahu OBL'];
const POSITIONS = ['Guard', 'Forward', 'Center', 'Belum tahu'];
const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const RELATIONS = ['Ibu', 'Ayah', 'Kakak', 'Wali lain'];
const SOURCES = ['Instagram OBL', 'TikTok OBL', 'Sekolah', 'Teman', 'Klub', 'Lainnya'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const ACCOUNT = { name: RAKA.name, og: RAKA.ogId, phone: '0812-7788-3021', email: 'raka.pratama@ourgames.id' };

const INPUT: CSSProperties = { width: '100%', height: 46, borderRadius: 14, border: '1px solid rgba(17,17,17,0.14)', background: 'rgba(255,255,255,0.85)', padding: '0 14px', fontSize: 15, fontFamily: 'inherit', color: '#111' };

interface Draft {
  child: string;
  birth: string; // yyyy-mm-dd from <input type="date">
  school: string;
  position: string;
  size: string;
  guardian: string;
  guardianPhone: string;
  relation: string;
  consentAck: boolean;
  source: string;
  agree: boolean;
}

const EMPTY: Draft = { child: RAKA.name, birth: '', school: '', position: '', size: '', guardian: 'Sari Pratama', guardianPhone: '', relation: 'Ibu', consentAck: false, source: '', agree: false };

const longDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return y ? `${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y}` : '';
};

/** Field errors for one step. Empty object means the step is complete. */
function errorsFor(step: number, f: Draft, years: [number, number] | null): Partial<Record<keyof Draft, string>> {
  const e: Partial<Record<keyof Draft, string>> = {};
  if (step === 1) {
    if (f.child.trim().length < 3) e.child = 'Tulis nama lengkap pemain, minimal 3 huruf.';
    const y = Number(f.birth.slice(0, 4));
    if (!f.birth) e.birth = 'Pilih tanggal lahir pemain.';
    else if (years && (y < years[0] || y > years[1])) e.birth = `Event ini untuk pemain lahir ${years[0]} sampai ${years[1]}.`;
    if (f.school.trim().length < 3) e.school = 'Tulis nama sekolah pemain.';
    if (!f.position) e.position = 'Pilih posisi, atau "Belum tahu".';
    if (!f.size) e.size = 'Pilih ukuran jersey.';
  }
  if (step === 2) {
    if (f.guardian.trim().length < 3) e.guardian = 'Tulis nama lengkap wali.';
    const digits = f.guardianPhone.replace(/\D/g, '');
    if (!/^(08|628)/.test(digits) || digits.length < 10 || digits.length > 14) e.guardianPhone = 'Nomor HP wali diawali 08, 10 sampai 13 angka.';
    if (!f.relation) e.relation = 'Pilih hubungan wali dengan pemain.';
    if (!f.consentAck) e.consentAck = 'Centang untuk lanjut. Tanpa izin wali, pendaftaran berhenti di sini.';
  }
  if (step === 3) {
    if (!f.source) e.source = 'Pilih salah satu sumber.';
    if (!f.agree) e.agree = 'Setujui aturan OBL untuk mengirim pendaftaran.';
  }
  return e;
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label htmlFor={id} style={{ fontSize: 13, fontWeight: 600 }}>{label}</label>
      {children}
      {error ? <span id={id + '-err'} role="alert" style={{ fontSize: 12.5, color: '#A3350F', fontWeight: 600 }}>{error}</span> : hint && <span className="mut" style={{ fontSize: 12 }}>{hint}</span>}
    </div>
  );
}

export default function SignupWizard() {
  const { code } = useParams<{ code: string }>();
  const { state, ready } = useStore();
  const actions = useActions();
  const router = useRouter();
  const role = useShellRole();
  const event = findEvent(decodeURIComponent(code));
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [f, setF] = useState<Draft>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof Draft, boolean>>>({});
  const [confirming, setConfirming] = useState(false);
  const [sent, setSent] = useState(false);

  if (!event) {
    return <Screen role={role}><NotFound back="/daftar" backLabel="Kembali ke pilih event" what="Event" /></Screen>;
  }

  const head = <PageHead label={`Daftar · ${event.code}`} title={event.title} sub={`${event.dates} · ${event.venue} · ${feeLabel(event.fee)}`} />;
  const reg = state.registrations.find((r) => r.code === event.code);

  if (ready && reg && !sent) {
    return (
      <Screen role={role}>
        {head}
        <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="lbl">Sudah terdaftar</span>
          <b style={{ fontSize: 17 }}>Raka sudah mendaftar event ini.</b>
          <span className="mut" style={{ fontSize: 13 }}>Nomor <span className="num">{reg.regNo}</span> · {reg.status}</span>
          <Go href={`/daftar/selesai/${reg.regNo}`} className="btn">Lihat status<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></Go>
        </div>
      </Screen>
    );
  }

  if (!state.eventOpen[event.code] && !sent) {
    return (
      <Screen role={role}>
        {head}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b style={{ fontSize: 16 }}>Pendaftaran event ini ditutup.</b>
          <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>Admin OBL belum membuka atau sudah menutup pendaftaran. Pilih event lain yang masih buka.</p>
          <button type="button" className="btn center" disabled>Pendaftaran ditutup</button>
          <Go href="/daftar" className="btn ink-btn center">Pilih event lain</Go>
        </div>
      </Screen>
    );
  }

  const m = event.ages.match(/(\d{4})\D+(\d{4})/);
  const years: [number, number] | null = m ? [Number(m[1]), Number(m[2])] : null;
  const stepErrors = errorsFor(step, f, years);
  // Inline messages appear once a field has been edited; the Next button stays disabled until the step is valid.
  const errors = Object.fromEntries(Object.entries(stepErrors).filter(([k]) => touched[k as keyof Draft])) as typeof stepErrors;
  const missing = Object.keys(stepErrors).length;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setTouched((t) => ({ ...t, [k]: true }));
  };
  /** A step can be opened when the user got that far and every step before it is still valid. */
  const canEnter = (i: number) => i >= 0 && i <= reached && STEPS.slice(0, i).every((_, j) => !Object.keys(errorsFor(j, f, years)).length);
  const goTo = (i: number) => {
    setStep(i);
    setReached((r) => Math.max(r, i));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // Swipe the step card left or right to move between steps already filled in. Gestures that start on a field are ignored.
  const onTouchStart = (e: TouchEvent) => {
    const t = e.target as HTMLElement;
    touchStart.current = t.closest('input, select, textarea, label') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const s0 = touchStart.current;
    touchStart.current = null;
    if (!s0) return;
    const dx = e.changedTouches[0].clientX - s0.x, dy = e.changedTouches[0].clientY - s0.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const target = dx < 0 ? step + 1 : step - 1;
    if (target < STEPS.length && canEnter(target)) goTo(target);
  };
  const describedBy = (k: keyof Draft) => (errors[k] ? `${k}-err` : undefined);

  const next = () => {
    if (missing) return;
    if (step < STEPS.length - 1) goTo(step + 1);
    else setConfirming(true);
  };

  const submit = () => {
    const form: SignupForm = {
      child: f.child.trim(), birth: longDate(f.birth), school: f.school.trim(), position: f.position, size: f.size,
      guardian: f.guardian.trim(), guardianPhone: f.guardianPhone.trim(), relation: f.relation, source: f.source
    };
    setSent(true);
    const regNo = actions.register(event.code, event.title, `${event.code} · ${event.dates}`, form);
    router.push('/daftar/selesai/' + regNo);
  };

  /** Review rows; each one opens the step where the value was entered. */
  const summary: [string, string, number][] = [
    ['Akun OG', `${ACCOUNT.name} · ${ACCOUNT.og}`, 0],
    ['Pemain', `${f.child} · lahir ${longDate(f.birth)}`, 1],
    ['Sekolah', f.school, 1],
    ['Posisi & jersey', `${f.position} · ukuran ${f.size}`, 1],
    ['Wali', `${f.guardian} (${f.relation}) · ${f.guardianPhone}`, 2]
  ];

  return (
    <Screen role={role}>
      {head}

      <ol aria-label="Langkah pendaftaran" style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
        {STEPS.map((s, i) => {
          const done = i !== step && canEnter(i);
          const on = i === step;
          return (
            <li key={s}>
              <button
                type="button"
                disabled={!done}
                onClick={() => goTo(i)}
                aria-current={on ? 'step' : undefined}
                aria-label={`Langkah ${i + 1}: ${s}${done ? ', selesai, buka lagi' : ''}`}
                style={{ width: '100%', border: 0, background: 'none', padding: 0, cursor: done ? 'pointer' : 'default', display: 'flex', flexDirection: 'column', gap: 6, textAlign: 'left', color: '#111' }}
              >
                <span style={{ height: 4, borderRadius: 2, background: done ? '#1E6B3A' : on ? '#C94417' : 'rgba(17,17,17,0.12)' }} />
                <span style={{ fontSize: 11, fontWeight: 600, lineHeight: 1.2, color: on ? '#111' : '#57524D' }}>{i + 1}. {s}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="card" data-noswipe onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 16 }}>
        <div>
          <span className="lbl">Langkah {step + 1} dari {STEPS.length}{reached > 0 ? ' · geser untuk pindah langkah' : ''}</span>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 2 }}>{STEPS[step]}</h2>
        </div>

        {step === 0 && (
          <>
            <div className="row" style={{ padding: 12, borderRadius: 16, background: 'rgba(17,17,17,0.04)' }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="user" size={20} /></span>
              <div className="grow">
                <b style={{ fontSize: 14 }}>Masuk dengan akun OG</b>
                <p className="mut" style={{ fontSize: 12.5, lineHeight: 1.35 }}>Kamu sudah masuk sebagai {ACCOUNT.name}. Data di bawah diambil dari akun OG dan tidak perlu diketik ulang.</p>
              </div>
            </div>
            <Field id="og-id" label="ID OG"><input id="og-id" style={{ ...INPUT, background: 'rgba(17,17,17,0.04)' }} value={ACCOUNT.og} readOnly /></Field>
            <Field id="og-name" label="Nama akun"><input id="og-name" style={{ ...INPUT, background: 'rgba(17,17,17,0.04)' }} value={ACCOUNT.name} readOnly /></Field>
            <Field id="og-phone" label="Nomor HP"><input id="og-phone" style={{ ...INPUT, background: 'rgba(17,17,17,0.04)' }} value={ACCOUNT.phone} readOnly /></Field>
            <Field id="og-email" label="Email" hint="Ubah HP atau email di Akun, bukan di formulir ini."><input id="og-email" style={{ ...INPUT, background: 'rgba(17,17,17,0.04)' }} value={ACCOUNT.email} readOnly /></Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field id="child" label="Nama lengkap pemain" error={errors.child}>
              <input id="child" style={INPUT} value={f.child} onChange={(e) => set('child', e.target.value)} autoComplete="name" aria-invalid={!!errors.child} aria-describedby={describedBy('child')} />
            </Field>
            <Field id="birth" label="Tanggal lahir" error={errors.birth} hint={event.ages}>
              <input id="birth" type="date" style={INPUT} value={f.birth} onChange={(e) => set('birth', e.target.value)} aria-invalid={!!errors.birth} aria-describedby={describedBy('birth')} />
            </Field>
            <Field id="school" label="Sekolah" error={errors.school}>
              <input id="school" style={INPUT} value={f.school} onChange={(e) => set('school', e.target.value)} placeholder="Contoh: SMPN 216 Jakarta" aria-invalid={!!errors.school} aria-describedby={describedBy('school')} />
            </Field>
            <div className="grid2">
              <Field id="position" label="Posisi" error={errors.position}>
                <select id="position" style={INPUT} value={f.position} onChange={(e) => set('position', e.target.value)} aria-invalid={!!errors.position} aria-describedby={describedBy('position')}>
                  <option value="">Pilih</option>
                  {POSITIONS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Field>
              <Field id="size" label="Ukuran jersey" error={errors.size}>
                <select id="size" style={INPUT} value={f.size} onChange={(e) => set('size', e.target.value)} aria-invalid={!!errors.size} aria-describedby={describedBy('size')}>
                  <option value="">Pilih</option>
                  {SIZES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>Wali terisi dari keluarga di akun OG Raka. Ganti bila yang mengurus izin orang lain.</p>
            <Field id="guardian" label="Nama wali" error={errors.guardian}>
              <input id="guardian" style={INPUT} value={f.guardian} onChange={(e) => set('guardian', e.target.value)} aria-invalid={!!errors.guardian} aria-describedby={describedBy('guardian')} />
            </Field>
            <Field id="guardianPhone" label="Nomor HP wali" error={errors.guardianPhone} hint="Nomor yang dipakai wali untuk akun OG.">
              <input id="guardianPhone" type="tel" inputMode="tel" style={INPUT} value={f.guardianPhone} onChange={(e) => set('guardianPhone', e.target.value)} placeholder="0812xxxxxxxx" autoComplete="tel" aria-invalid={!!errors.guardianPhone} aria-describedby={describedBy('guardianPhone')} />
            </Field>
            <Field id="relation" label="Hubungan dengan pemain" error={errors.relation}>
              <select id="relation" style={INPUT} value={f.relation} onChange={(e) => set('relation', e.target.value)}>
                {RELATIONS.map((r) => <option key={r}>{r}</option>)}
              </select>
            </Field>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="consentAck" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: 12, borderRadius: 16, background: 'rgba(17,17,17,0.04)', cursor: 'pointer' }}>
                <input id="consentAck" type="checkbox" checked={f.consentAck} onChange={(e) => set('consentAck', e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: '#C94417', flex: 'none' }} aria-describedby={describedBy('consentAck')} />
                <span style={{ fontSize: 13, lineHeight: 1.4 }}>Saya paham OBL mengirim permintaan izin ke akun OG {f.guardian.trim() || 'wali'}. Pendaftaran baru diteruskan ke admin OBL setelah wali menyetujui.</span>
              </label>
              {errors.consentAck && <span id="consentAck-err" role="alert" style={{ fontSize: 12.5, color: '#A3350F', fontWeight: 600 }}>{errors.consentAck}</span>}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <fieldset style={{ border: 0, margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }} aria-describedby={describedBy('source')}>
              <legend style={{ fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 8 }}>Dari mana kamu tahu OBL?</legend>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {SOURCES.map((s) => (
                  <button key={s} type="button" className={'chip' + (f.source === s ? ' on' : '')} aria-pressed={f.source === s} onClick={() => set('source', s)}>{s}</button>
                ))}
              </div>
              {errors.source && <span id="source-err" role="alert" style={{ fontSize: 12.5, color: '#A3350F', fontWeight: 600 }}>{errors.source}</span>}
            </fieldset>

            <div className="divider" />
            <span className="lbl">Cek lagi sebelum kirim</span>
            <Go href={`/obl/${event.code}`} className="row" style={{ justifyContent: 'space-between', gap: 12, padding: '4px 0' }} label={`Event ${event.title}, buka detail`}>
              <span className="mut" style={{ fontSize: 13, flex: 'none' }}>Event</span>
              <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'right', overflowWrap: 'anywhere', display: 'flex', alignItems: 'center', gap: 4 }}>{event.title} · {feeLabel(event.fee)}<Icon name="chevron" size={14} /></span>
            </Go>
            {summary.map(([k, v, i]) => (
              <button key={k} type="button" onClick={() => goTo(i)} aria-label={`${k}: ${v}. Ubah di langkah ${i + 1}`} className="row" style={{ justifyContent: 'space-between', gap: 12, padding: '4px 0', border: 0, background: 'none', color: '#111', cursor: 'pointer', textAlign: 'right', fontFamily: 'inherit' }}>
                <span className="mut" style={{ fontSize: 13, flex: 'none' }}>{k}</span>
                <span style={{ fontSize: 13, fontWeight: 600, overflowWrap: 'anywhere', display: 'flex', alignItems: 'center', gap: 4 }}>{v}<span style={{ color: '#A3350F', fontSize: 12 }}>Ubah</span></span>
              </button>
            ))}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="agree" style={{ display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}>
                <input id="agree" type="checkbox" checked={f.agree} onChange={(e) => set('agree', e.target.checked)} style={{ width: 20, height: 20, marginTop: 1, accentColor: '#C94417', flex: 'none' }} aria-describedby={describedBy('agree')} />
                <span style={{ fontSize: 13, lineHeight: 1.4 }}>Data di atas benar dan saya setuju dengan aturan OBL: satu klub per musim, cek usia dengan dokumen, dan statistik publik hanya dengan izin wali.</span>
              </label>
              {errors.agree && <span id="agree-err" role="alert" style={{ fontSize: 12.5, color: '#A3350F', fontWeight: 600 }}>{errors.agree}</span>}
            </div>
          </>
        )}
      </div>

      <div className="row">
        {step > 0 && <button type="button" className="btn ink-btn center" style={{ flex: 'none' }} onClick={() => setStep(step - 1)}>Kembali</button>}
        <button type="button" className="btn grow" onClick={next} disabled={sent || missing > 0} aria-describedby="next-why">
          {step === STEPS.length - 1 ? 'Cek & kirim' : 'Lanjut'}
          <span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span>
        </button>
      </div>
      <p id="next-why" className="mut" style={{ fontSize: 12, textAlign: 'center' }}>
        {missing > 0 ? `Lengkapi ${missing} isian di atas untuk lanjut.` : 'Isian tersimpan saat kamu pindah langkah.'} Biaya daftar {feeLabel(event.fee).toLowerCase()}.
      </p>

      <Go href={`/obl/${event.code}`} className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="row">
          <div className="grow">
            <span className="lbl">Event yang kamu daftar</span>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{event.dates} · {event.venue} · {event.ages}</div>
          </div>
          <Icon name="chevron" size={18} />
        </div>
        <Quota filled={event.filled} quota={event.quota} />
      </Go>

      <Sheet
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Kirim pendaftaran?"
        actions={<>
          <button type="button" className="btn" onClick={submit} disabled={sent}>Kirim pendaftaran<span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span></button>
          <button type="button" className="btn ink-btn center" onClick={() => setConfirming(false)}>Batal</button>
        </>}
      >
        <KV k="Event" v={event.code} />
        <KV k="Pemain" v={f.child} />
        <KV k="Biaya" v={feeLabel(event.fee)} strong />
        <KV k="Izin dikirim ke" v={`${f.guardian} (${f.relation})`} />
        <div className="divider" />
        <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>
          Setelah kamu kirim, {f.guardian} menerima permintaan izin di akun OG wali ({f.guardianPhone}). Status kamu jadi Menunggu izin wali. Admin OBL baru meninjau setelah wali setuju. Untuk membatalkan, hubungi admin OBL paling lambat 3 hari sebelum event.
        </p>
      </Sheet>
    </Screen>
  );
}
