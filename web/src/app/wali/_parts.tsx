import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Avatar, Go, KV, Pill, Sheet } from '@/components/ui';
import { detail, PEOPLE } from '@/lib/data';
import { useActions, useStore, type Consent, type DemoState } from '@/lib/store';

const MORE: CSSProperties = { fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', padding: '8px 0', background: 'none', border: 0, color: 'inherit', cursor: 'pointer' };

/** Section header: label on the left, a small "LIHAT SEMUA ↗" link or button on the right. */
export function SectionHead({ label, href, onClick, more = 'LIHAT SEMUA ↗' }: { label: ReactNode; href?: string; onClick?: () => void; more?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, marginBottom: -8 }}>
      <span className="lbl">{label}</span>
      {href && <Link href={href} style={MORE} transitionTypes={['nav-forward']}>{more}</Link>}
      {!href && onClick && <button type="button" onClick={onClick} style={MORE}>{more}</button>}
    </div>
  );
}

/** Round initials avatar for people without a photo. */
export function Initials({ name, size = 36, bg = '#57524D' }: { name: string; size?: number; bg?: string }) {
  const text = name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <span aria-hidden="true" style={{ width: size, height: size, borderRadius: '50%', background: bg, color: '#ffffff', fontSize: size * 0.34, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
      {text}
    </span>
  );
}

/** Thin horizontal progress bar; `value` is 0..1. */
export function Bar({ value, color = '#111111', track = 'rgba(17,17,17,0.08)', label }: { value: number; color?: string; track?: string; label: string }) {
  return (
    <div role="img" aria-label={label} style={{ height: 6, borderRadius: 3, background: track }}>
      <div className="grow-x" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, height: 6, borderRadius: 3, background: color }} />
    </div>
  );
}

/** Photo with a dark gradient overlay, used by the image carousels. */
export function Photo({ src, alt, height, position = 'center' }: { src: string; alt: string; height: number; position?: string }) {
  return (
    <div style={{ position: 'relative', height, overflow: 'hidden' }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local demo photo */}
      <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: position, display: 'block' }} />
      <span aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(17,15,13,0) 35%, rgba(17,15,13,0.7))' }} />
    </div>
  );
}

export const DETAILS: CSSProperties = { padding: '12px 0', fontSize: 14 };
export const SUMMARY: CSSProperties = { cursor: 'pointer', fontWeight: 600, listStyle: 'none', display: 'flex', justifyContent: 'space-between', gap: 10 };

/** Game id (g1..g4) for a label like "Laga 3 vs Satria Selatan"; Laga 4 when no number is found. */
export const gameId = (label: string) => `g${Math.min(4, Math.max(1, parseInt(label.match(/Laga (\d)/)?.[1] ?? '4', 10)))}`;

/** Nadia's camp sign-up look: pill label, pill tone, one-line explanation. */
export function nadiaLook(camp?: Consent): [string, 'warn' | 'ink' | 'muted', string] {
  if (camp?.status === 'approved') return ['Ditinjau', 'ink', 'Izin camp sudah Ibu berikan. Pendaftaran Nadia sedang ditinjau OBL.'];
  if (camp?.status === 'declined') return ['Ditolak', 'muted', 'Ibu menolak izin camp. Nadia tidak terdaftar di Youth Skills Camp.'];
  return ['Butuh izin', 'warn', 'Akun OG Nadia aktif. Pendaftaran tertahan sampai Ibu memberi izin.'];
}

export interface AgendaItem { day: string; time: string; who: 'Raka' | 'Nadia'; title: string; meta: string; href: string; tone?: 'warn' | 'ok' | 'muted'; note?: string }

/** The family's next week. Used on Beranda and /wali/agenda. */
export function familyAgenda(state: DemoState): AgendaItem[] {
  const camp = state.consents.find((c) => c.id === 'camp-nadia');
  return [
    { day: 'Rab 16', time: '16.00', who: 'Raka', title: 'Latihan defense & fisik', meta: 'Coach Rina · GOR Cempaka Putih', href: detail('class', 'def') },
    { day: 'Sab 19', time: '08.00', who: 'Raka', title: 'Kelas Shooting Form', meta: state.bills[0] ? `Sudah dibayar · ${state.bills[0].meta}` : 'Belum dibooking', href: detail('class', 'shoot') },
    { day: 'Sab 19', time: '15.00', who: 'Raka', title: 'Laga 5 vs Elang Timur', meta: 'Kumpul 14.00 · bawa jersey putih', href: '/wali/perkembangan' },
    {
      day: '20–22', time: 'Des', who: 'Nadia', title: 'Youth Skills Camp Bandung', meta: 'Berangkat Minggu 06.00 dari Jakarta', href: detail('event', 'CAMP-BDG-2026'),
      tone: camp?.status === 'approved' ? 'ok' : camp?.status === 'declined' ? 'muted' : 'warn',
      note: camp?.status === 'approved' ? 'Izin diberikan' : camp?.status === 'declined' ? 'Tidak ikut' : 'Butuh izin'
    }
  ];
}

export type PayMethod = 'va-bca' | 'qris' | 'gopay';

export const PAY_METHODS: { id: PayMethod; name: string; meta: string }[] = [
  { id: 'va-bca', name: 'Virtual Account BCA', meta: 'Bayar dari m-BCA atau ATM, terverifikasi otomatis' },
  { id: 'qris', name: 'QRIS', meta: 'Pindai dari aplikasi bank atau e-wallet mana pun' },
  { id: 'gopay', name: 'GoPay', meta: 'Diarahkan ke aplikasi Gojek untuk konfirmasi' }
];

export type ContactId = 'dimas' | 'rina' | 'admin';

const CONTACT: Record<ContactId, { href: string; name: string; role: string; photo: string | null; hours: string; reply: string; phone: string }> = {
  dimas: { href: detail('coach', 'dimas'), name: PEOPLE.dimas.name, role: 'Head coach U15 Garuda Muda BC', photo: PEOPLE.dimas.photo, hours: 'Senin–Sabtu 07.00–20.00', reply: 'Biasanya balas kurang dari 1 jam', phone: '0812-xxxx-1190' },
  rina: { href: detail('coach', 'rina'), name: PEOPLE.rina.name, role: 'Coach fisik U15 & U12', photo: PEOPLE.rina.photo, hours: 'Senin–Jumat 09.00–18.00', reply: 'Biasanya balas di hari yang sama', phone: '0813-xxxx-5521' },
  admin: { href: detail('person', 'andi'), name: 'Admin Garuda Muda', role: 'Iuran, jersey, jadwal GOR', photo: null, hours: 'Senin–Sabtu 08.00–17.00', reply: 'Biasanya balas kurang dari 3 jam', phone: '021-xxxx-4400' }
};

/** Contact card before leaving the app for chat or a call. */
export function ContactSheet({ open, onClose, who }: { open: boolean; onClose: () => void; who: ContactId }) {
  const { notify } = useStore();
  const c = CONTACT[who];
  const leave = (how: string) => {
    notify(`${how} dengan ${c.name} dibuka.`);
    onClose();
  };
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`Hubungi ${c.name}`}
      actions={
        <>
          <button type="button" className="btn center" onClick={() => leave('Chat')}>Buka chat</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={() => leave('Panggilan')}>Telepon {c.phone}</button>
          <button type="button" className="chip" style={{ height: 44 }} onClick={onClose}>Batal</button>
        </>
      }
    >
      <Go href={c.href} className="row">
        {c.photo ? <Avatar src={c.photo} alt="" size={52} /> : <Initials name="Garuda Muda" size={52} bg="#C94417" />}
        <span className="grow">
          <span style={{ display: 'block', fontSize: 16, fontWeight: 600 }}>{c.name}</span>
          <span className="mut" style={{ display: 'block', fontSize: 13 }}>{c.role} · lihat profil ↗</span>
        </span>
      </Go>
      {who !== 'admin' && <ContractPill coach={who} />}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <KV k="Jam kontak" v={c.hours} />
        <KV k="Respons" v={c.reply} />
        <KV k="Tentang" v="Raka Pratama · U15" />
      </div>
    </Sheet>
  );
}

export interface SavedRef { ref: string; title: string; meta: string; href: string; kind: 'Pengumuman' | 'Kelas' }

/** Guardian bookmarks (collection waliSaved): Beranda announcements and Kelas cards. */
export function useSaved() {
  const { state } = useStore();
  const { addItem, removeItem } = useActions();
  const list = state.items.waliSaved ?? [];
  const find = (ref: string) => list.find((x) => x.ref === ref);
  return {
    list,
    has: (ref: string) => !!find(ref),
    toggle: (it: SavedRef) => {
      const hit = find(it.ref);
      if (hit) removeItem('waliSaved', hit.id, 'wali', `Simpanan "${it.title}"`);
      else addItem('waliSaved', { ...it }, 'wali', `Simpanan "${it.title}"`);
    }
  };
}

/** Profile link for any name: Ibu Sari is the signed-in guardian, coaches have coach pages, other adults are persons. */
export function personHref(name: string): string {
  const first = name.replace(/^(Ibu|Pak|Coach|Admin) /, '').split(' ')[0].toLowerCase();
  if (first === 'sari') return '/akun';
  if (first === 'dimas' || first === 'rina' || first === 'yudha') return detail('coach', first);
  if (first === 'garuda') return detail('person', 'andi');
  return detail('person', first);
}

const CONTRACT_TONE = { Aktif: 'ok', 'Segera berakhir': 'warn', 'Menunggu tanda tangan': 'warn', Berakhir: 'muted', Diputus: 'muted' } as const;

/** Small pill with the coach's club contract, e.g. "Kontrak aktif s/d Jun 2027". */
export function ContractPill({ coach }: { coach: string }) {
  const { state } = useStore();
  const c = (state.contracts ?? []).find((x) => x.coach === coach);
  if (!c) return null;
  const end = c.end.split(' ').slice(1).join(' ');
  const text = c.status === 'Aktif' ? `Kontrak aktif s/d ${end}` : c.status === 'Segera berakhir' ? `Kontrak berakhir ${end}` : c.status === 'Menunggu tanda tangan' ? 'Kontrak menunggu tanda tangan' : `Kontrak ${c.status.toLowerCase()}`;
  return <Pill tone={CONTRACT_TONE[c.status]}>{text}</Pill>;
}

/** Scroll-snap for .hscroll carousels: container and card styles. */
export const SNAP: CSSProperties = { scrollSnapType: 'x mandatory', scrollPaddingLeft: 2 };
export const SNAP_ITEM: CSSProperties = { scrollSnapAlign: 'start' };
/** Opaque card background for SwipeRow so the action underneath stays hidden until the drag. */
export const SWIPE_CARD: CSSProperties = { background: '#FAF7F4', padding: '10px 14px' };
