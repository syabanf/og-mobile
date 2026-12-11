'use client';

import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon, KV, Pill, Sheet } from '@/components/ui';
import { detail, EVENTS } from '@/lib/data';
import { allRegistrations, useActions, type Activity, type DemoState, type RegStatus, type Registration, type Role } from '@/lib/store';

const MORE = { fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', padding: '8px 0', color: '#111111' } as const;

/** Identity line on admin tab pages. The floating top bar owns the avatar, search and bell. */
export function AdminHeader() {
  return (
    <Link href="/akun" className="row" style={{ gap: 8, fontSize: 12.5 }} transitionTypes={['nav-forward']}>
      <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: '#1E6B3A', flex: 'none' }} />
      <span className="grow"><b>Admin OBL · Rizky Ananda</b><span className="mut"> · operasional liga Jakarta</span></span>
      <Icon name="chevron" size={14} />
    </Link>
  );
}

export function SectionHead({ lbl, href, action = 'LIHAT SEMUA ↗' }: { lbl: string; href?: string; action?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
      <span className="lbl">{lbl}</span>
      {href && <Link href={href} style={MORE} transitionTypes={['nav-forward']}>{action}</Link>}
    </div>
  );
}

/** Thin horizontal progress bar; value is 0 to 1. */
export function Bar({ value, color = '#C94417' }: { value: number; color?: string }) {
  return (
    <div aria-hidden="true" style={{ height: 6, borderRadius: 3, background: 'rgba(17,17,17,0.08)', overflow: 'hidden' }}>
      <div className="grow-x" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height: '100%', borderRadius: 3, background: color }} />
    </div>
  );
}

const TONE: Record<RegStatus, 'ok' | 'warn' | 'muted' | 'ink'> = {
  'Menunggu izin wali': 'warn',
  'Ditinjau OBL': 'ink',
  Diterima: 'ok',
  'Ditolak wali': 'muted',
  'Ditolak OBL': 'muted'
};

export function StatusPill({ status }: { status: RegStatus }) {
  return <Pill tone={TONE[status]}>{status}</Pill>;
}

export const ROLE_LABEL: Record<Role, string> = {
  player: 'Pemain',
  wali: 'Wali',
  coach: 'Coach',
  klub: 'Klub',
  tenant: 'Tenant',
  admin: 'Admin OBL'
};

/** Accessible on/off switch. */
export function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      style={{ width: 52, height: 30, borderRadius: 15, border: 0, padding: 3, cursor: 'pointer', background: on ? '#1E6B3A' : '#B9B3AC', display: 'flex', justifyContent: on ? 'flex-end' : 'flex-start', flex: 'none' }}
    >
      <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
    </button>
  );
}

export const FIELD: CSSProperties = {
  width: '100%', minWidth: 0, borderRadius: 14, border: '1px solid rgba(17,17,17,0.12)', padding: '0 14px', height: 46,
  fontFamily: 'inherit', fontSize: 15, background: 'rgba(255,255,255,0.8)', color: '#111111'
};

/** Rows of label/value pairs inside a card. A third item makes the row a link. */
export function Facts({ items }: { items: ([string, string] | [string, string, string])[] }) {
  return (
    <div className="card" style={{ padding: '2px 14px' }}>
      {items.map(([k, v, href], i) => {
        const style: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 0', fontSize: 14, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined };
        const body = <><span className="mut">{k}</span><b style={{ textAlign: 'right', overflowWrap: 'anywhere', flex: 1 }}>{v}</b>{href && <Icon name="chevron" size={14} />}</>;
        return href
          ? <Link key={k} href={href} style={style} transitionTypes={['nav-forward']}>{body}</Link>
          : <div key={k} style={style}>{body}</div>;
      })}
    </div>
  );
}

/** Query keys for /admin/pendaftaran?status=… so summaries can open the queue pre-filtered. */
export const STATUS_FILTERS: { key: string; label: string; test: (s: RegStatus) => boolean }[] = [
  { key: 'semua', label: 'Semua', test: () => true },
  { key: 'review', label: 'Perlu review', test: (s) => s === 'Ditinjau OBL' },
  { key: 'izin', label: 'Menunggu izin wali', test: (s) => s === 'Menunggu izin wali' },
  { key: 'diterima', label: 'Diterima', test: (s) => s === 'Diterima' },
  { key: 'ditolak', label: 'Ditolak', test: (s) => s.startsWith('Ditolak') }
];

export const queueHref = (params: Record<string, string>) => '/admin/pendaftaran?' + new URLSearchParams(params).toString();
export const regHref = (regNo: string) => `/admin/pendaftaran/${encodeURIComponent(regNo)}`;
export const eventHref = (code: string) => `/admin/event/${encodeURIComponent(code)}`;

/** The record an activity line is about: a sign-up, an event, admin content, a consent, or Raka's profile. */
export function activityHref(state: DemoState, a: Activity): string {
  const regs = allRegistrations(state);
  const byNo = regs.find((r) => a.text.includes(r.regNo));
  if (byNo) return regHref(byNo.regNo);
  const byPlayer = regs.find((r) => a.text.includes(r.player) && a.text.includes(r.title));
  if (byPlayer) return regHref(byPlayer.regNo);
  const ev = EVENTS.find((e) => a.text.includes(e.code));
  if (ev) return eventHref(ev.code);
  if (a.text.includes('pengumuman') || a.text.startsWith('Banner ')) return '/admin/konten';
  if (a.text.startsWith('Draf event ')) return '/admin/event';
  if (a.role === 'admin' && a.text.startsWith('Pemain ')) return '/admin/pemain';
  const consent = state.consents.find((c) => a.text.includes(c.title));
  if (consent) {
    const reg = consent.unlocks && state.registrations.find((r) => r.code === consent.unlocks);
    return reg ? regHref(reg.regNo) : detail('consent', consent.id);
  }
  return detail('player', 'raka');
}

export interface FormField {
  key: string;
  label: string;
  placeholder?: string;
  number?: boolean;
  max?: number;
}

type Values = Record<string, string>;

/**
 * Add or edit form in a bottom sheet. Every field is required; number fields must be above 0.
 * With onDelete the sheet also offers "Hapus", which asks once more before deleting.
 */
export function ItemFormSheet({ open, title, fields, initial, submitLabel, onSubmit, onDelete, onClose }: {
  open: boolean; title: string; fields: FormField[]; initial?: Values; submitLabel: string;
  onSubmit: (values: Values) => void; onDelete?: () => void; onClose: () => void;
}) {
  // Mounted only while open, so the form starts from `initial` each time.
  return open ? <FormBody {...{ title, fields, initial, submitLabel, onSubmit, onDelete, onClose }} /> : null;
}

function FormBody({ title, fields, initial, submitLabel, onSubmit, onDelete, onClose }: Omit<Parameters<typeof ItemFormSheet>[0], 'open'>) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(fields.map((f) => [f.key, initial?.[f.key] ?? ''])));
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  const errorOf = (f: FormField) => {
    const v = values[f.key].trim();
    if (!v) return `${f.label} wajib diisi.`;
    if (f.number && !(Number(v) > 0)) return `${f.label} harus angka di atas 0.`;
    return null;
  };
  const valid = fields.every((f) => !errorOf(f));

  if (confirmDelete && onDelete) {
    return (
      <Sheet open onClose={onClose} title="Hapus data ini?" actions={<>
        <button type="button" className="btn center" style={{ background: '#8E2F0C' }} onClick={() => { onDelete(); onClose(); }}>Ya, hapus</button>
        <button type="button" className="btn ink-btn center" onClick={() => setConfirmDelete(false)}>Batal</button>
      </>}>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}><b>{values[fields[0].key]}</b> akan dihapus dari daftar dan tidak bisa dikembalikan. Log aktivitas tetap mencatat penghapusan ini.</span>
      </Sheet>
    );
  }

  return (
    <Sheet open onClose={onClose} title={title} actions={<>
      <button type="button" className="btn center" disabled={!valid} onClick={() => { onSubmit(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]))); onClose(); }}>{submitLabel}</button>
      {!valid && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Lengkapi semua kolom untuk menyimpan.</span>}
      {onDelete && <button type="button" className="btn center" style={{ background: 'transparent', color: '#8E2F0C', border: '1px solid #8E2F0C' }} onClick={() => setConfirmDelete(true)}>Hapus</button>}
      <button type="button" className="btn ink-btn center" onClick={onClose}>Batal</button>
    </>}>
      {fields.map((f) => {
        const err = touched[f.key] ? errorOf(f) : null;
        return (
          <div key={f.key}>
            <label htmlFor={'f-' + f.key} style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{f.label}</label>
            <input
              id={'f-' + f.key}
              value={values[f.key]}
              inputMode={f.number ? 'numeric' : undefined}
              maxLength={f.max}
              placeholder={f.placeholder}
              aria-invalid={!!err}
              onChange={(e) => setValues({ ...values, [f.key]: f.number ? e.target.value.replace(/\D/g, '') : e.target.value })}
              onBlur={() => setTouched({ ...touched, [f.key]: true })}
              style={err ? { ...FIELD, borderColor: '#8E2F0C' } : FIELD}
            />
            {err && <span style={{ fontSize: 12, color: '#8E2F0C' }}>{err}</span>}
          </div>
        );
      })}
    </Sheet>
  );
}

/** Confirm a hard-to-undo action: summary rows, a primary button and Batal. */
export function ConfirmSheet({ open, title, children, confirmLabel, tone, onConfirm, onClose }: {
  open: boolean; title: string; children: ReactNode; confirmLabel: string; tone?: 'ok' | 'danger'; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title} actions={<>
      <button type="button" className={'btn center' + (tone === 'ok' ? ' ok' : '')} style={tone === 'danger' ? { background: '#8E2F0C' } : undefined} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      <button type="button" className="btn ink-btn center" onClick={onClose}>Batal</button>
    </>}>
      {children}
    </Sheet>
  );
}

/** Small "Baru" marker for records the admin added in this demo. */
export const NewPill = () => <Pill tone="warn">Baru</Pill>;

/** Open/close switch for an event's sign-ups. Flipping it asks for confirmation first. */
export function EventToggle({ code, title, open, onConfirm }: { code: string; title: string; open: boolean; onConfirm: (next: boolean) => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Toggle on={open} label={`Pendaftaran ${title}`} onChange={() => setAsking(true)} />
      <ConfirmSheet open={asking} title={open ? 'Tutup pendaftaran?' : 'Buka pendaftaran?'} confirmLabel={open ? 'Ya, tutup' : 'Ya, buka'} tone={open ? 'danger' : 'ok'} onConfirm={() => onConfirm(!open)} onClose={() => setAsking(false)}>
        <KV k="Event" v={title} />
        <KV k="Kode" v={code} strong />
        <KV k="Status sekarang" v={open ? 'Dibuka' : 'Ditutup'} />
        <KV k="Setelah ini" v={open ? 'Ditutup' : 'Dibuka'} />
        <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>
          {open ? 'Tombol Daftar hilang dari app pemain dan halaman OBL. Pendaftaran yang sudah masuk tetap bisa direview.' : 'Tombol Daftar muncul di app pemain dan halaman OBL mulai sekarang.'}
        </span>
      </ConfirmSheet>
    </>
  );
}

export const EVENT_FIELDS: FormField[] = [
  { key: 'title', label: 'Nama event', placeholder: 'OBL U14 Trial Bekasi 2027', max: 60 },
  { key: 'city', label: 'Kota', placeholder: 'Bekasi', max: 30 },
  { key: 'venue', label: 'Tempat', placeholder: 'GOR Patriot Candrabhaga', max: 50 },
  { key: 'dates', label: 'Tanggal', placeholder: '06–07 Mar 2027', max: 30 },
  { key: 'quota', label: 'Kuota pemain', placeholder: '80', number: true, max: 4 }
];

export const DOCS = ['Akta lahir atau kartu pelajar', 'Pas foto 3x4 terbaru', 'Kartu keluarga untuk cek nama wali'];
export type ReviewDecision = 'Diterima' | 'Ditolak OBL';

/**
 * Accept or reject a sign-up from anywhere (queue swipe, notifications, detail page).
 * Terima needs every document ticked, Tolak needs a note. A sign-up still waiting for the
 * guardian gets a locked sheet that explains why.
 */
export function ReviewSheet({ reg, decision, initialNote = '', initialDocs, onDone, onClose }: {
  reg: Registration | null; decision: ReviewDecision | null; initialNote?: string; initialDocs?: boolean[];
  onDone?: (reg: Registration, decision: ReviewDecision) => void; onClose: () => void;
}) {
  return reg && decision ? <ReviewBody key={reg.regNo + decision} {...{ reg, decision, initialNote, initialDocs, onDone, onClose }} /> : null;
}

function ReviewBody({ reg, decision, initialNote, initialDocs, onDone, onClose }: {
  reg: Registration; decision: ReviewDecision; initialNote: string; initialDocs?: boolean[];
  onDone?: (reg: Registration, decision: ReviewDecision) => void; onClose: () => void;
}) {
  const actions = useActions();
  const [docs, setDocs] = useState<boolean[]>(() => initialDocs ?? DOCS.map(() => false));
  const [note, setNote] = useState(initialNote);
  const accept = decision === 'Diterima';
  const guardian = reg.form?.guardian ?? 'Wali';

  if (reg.status !== 'Ditinjau OBL') {
    const waiting = reg.status === 'Menunggu izin wali';
    return (
      <Sheet open onClose={onClose} title={waiting ? 'Menunggu izin wali' : 'Sudah diputuskan'} actions={<>
        <Link href={regHref(reg.regNo)} className="btn center" transitionTypes={['nav-forward']}>Buka detail {reg.player}</Link>
        <button type="button" className="btn ink-btn center" onClick={onClose}>Tutup</button>
      </>}>
        <span style={{ fontSize: 14, lineHeight: 1.45 }}>
          {waiting
            ? `${reg.player} belum bisa diterima atau ditolak. ${guardian} belum menjawab permintaan izin di app wali. Pemain di bawah 18 tahun butuh izin wali dulu.`
            : `${reg.player} sudah berstatus ${reg.status}. Keputusan tidak bisa diubah dari antrian.`}
        </span>
        <KV k="No. daftar" v={reg.regNo} strong />
        <KV k="Status" v={<StatusPill status={reg.status} />} />
      </Sheet>
    );
  }

  const blocker = accept ? (docs.every(Boolean) ? null : `Centang semua dokumen dulu (${docs.filter(Boolean).length}/${DOCS.length}).`) : (note.trim() ? null : 'Tulis alasan penolakan untuk wali.');
  return (
    <Sheet open onClose={onClose} title={accept ? `Terima ${reg.player}?` : `Tolak ${reg.player}?`} actions={<>
      <button type="button" className={'btn center' + (accept ? ' ok' : '')} style={accept ? undefined : { background: '#8E2F0C' }} disabled={!!blocker}
        onClick={() => { actions.review(reg.regNo, decision, note.trim()); onDone?.(reg, decision); onClose(); }}>
        {accept ? 'Ya, terima' : 'Ya, tolak'}
      </button>
      {blocker && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>{blocker}</span>}
      <button type="button" className="btn ink-btn center" onClick={onClose}>Batal</button>
    </>}>
      <KV k="Pemain" v={reg.player} />
      <KV k="Event" v={reg.code} />
      <KV k="No. daftar" v={reg.regNo} strong />
      <KV k="Status baru" v={decision} />
      <div>
        <span className="lbl">Cek dokumen{accept ? '' : ' (opsional)'}</span>
        {DOCS.map((d, i) => (
          <label key={d} className="row" style={{ padding: '8px 0', fontSize: 14, cursor: 'pointer' }}>
            <input type="checkbox" checked={docs[i]} onChange={(e) => setDocs(docs.map((v, j) => (j === i ? e.target.checked : v)))} style={{ width: 20, height: 20, accentColor: '#1E6B3A', flex: 'none' }} />
            <span className="grow">{d}</span>
          </label>
        ))}
      </div>
      <div>
        <label htmlFor="review-note" className="lbl" style={{ display: 'block', marginBottom: 6 }}>Catatan untuk wali{accept ? ' (opsional)' : ''}</label>
        <textarea id="review-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder={accept ? 'Contoh: dokumen lengkap, sampai jumpa di GOR.' : 'Contoh: kartu pelajar buram, mohon unggah ulang.'} style={{ ...FIELD, height: 'auto', padding: 12, resize: 'vertical', lineHeight: 1.4 }} />
      </div>
      <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>
        {accept ? `${reg.player} masuk daftar peserta. ${guardian} mendapat konfirmasi di app.` : `${guardian} menerima catatanmu sebagai alasan penolakan. Keputusan tercatat di log.`}
      </span>
    </Sheet>
  );
}

/** Background for SwipeRow items: opaque so the action colour only shows while dragging. */
export const SWIPE_ITEM: CSSProperties = { background: '#FBFAF8', borderRadius: 18, boxShadow: '0 4px 14px rgba(140,60,20,0.08)', border: '1px solid rgba(255,255,255,0.9)' };

/** Scroll-snap carousel with a "n/total" counter and dots. Children are the cards. */
export function Carousel({ label, children, width = '78%' }: { label: string; children: ReactNode[]; width?: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div
        className="hscroll"
        role="region"
        aria-label={label}
        onScroll={(e) => {
          const el = e.currentTarget;
          const card = el.firstElementChild as HTMLElement | null;
          if (card) setIndex(Math.min(children.length - 1, Math.round(el.scrollLeft / (card.offsetWidth + 8))));
        }}
        style={{ scrollSnapType: 'x mandatory', scrollPaddingLeft: 20, gap: 8 }}
      >
        {children.map((c, i) => <div key={i} style={{ flex: `0 0 ${width}`, scrollSnapAlign: 'start', display: 'flex' }}>{c}</div>)}
      </div>
      <div className="row" style={{ justifyContent: 'center', gap: 6 }} aria-hidden="true">
        {children.map((_, i) => <span key={i} style={{ width: i === index ? 18 : 6, height: 6, borderRadius: 3, background: i === index ? '#C94417' : 'rgba(17,17,17,0.18)', transition: 'width .2s' }} />)}
        <span className="mut num" style={{ fontSize: 11, marginLeft: 6 }}>{index + 1}/{children.length}</span>
      </div>
    </div>
  );
}
