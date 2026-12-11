'use client';

import { CATALOG } from './data';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/*
 * Demo state shared by every role. It lives in localStorage so the end-to-end
 * flows work across screens and reloads: a coach request shows up in the
 * guardian inbox, a guardian approval shows up on the coach's player profile,
 * a player's voucher code can be scanned at the tenant counter, and so on.
 */

export type Role = 'player' | 'wali' | 'coach' | 'klub' | 'tenant' | 'admin';
export type Decision = 'pending' | 'approved' | 'declined';
export type Attendance = 'Hadir' | 'Izin' | 'Absen';

export interface Consent {
  id: string;
  child: 'Raka' | 'Nadia';
  from: 'OBL' | 'Coach Dimas' | 'Garuda Muda BC';
  title: string;
  meta: string;
  status: Decision;
  /** Registration this consent unlocks (Registration.code), if any. */
  unlocks?: string;
}

export interface SignupForm {
  child: string;
  birth: string;
  school: string;
  position: string;
  size: string;
  guardian: string;
  guardianPhone: string;
  relation?: string;
  /** Campaign the sign-up came from (Instagram, Sekolah, Teman, ...). */
  source: string;
}

export type RegStatus = 'Menunggu izin wali' | 'Ditinjau OBL' | 'Diterima' | 'Ditolak wali' | 'Ditolak OBL';

export interface Registration {
  /** Event code, e.g. OBL-U16-JKT. Unique per player. */
  code: string;
  /** Sign-up number shown on the confirmation, e.g. REG-8K2Q. */
  regNo: string;
  player: string;
  title: string;
  meta: string;
  /** Step 1..5 of the registration track shown on Player Beranda. */
  step: number;
  status: RegStatus;
  submittedAt: string;
  form?: SignupForm;
  /** Admin's note when accepting or rejecting. */
  note?: string;
}

export interface Activity {
  at: string;
  role: Role;
  text: string;
}

export interface Feedback {
  game: string;
  scores: [number, number, number];
  note: string;
  sentAt: string;
}

export interface TrainingLog {
  title: string;
  meta: string;
  status: Attendance;
  note: string;
}

export interface Redemption {
  code: string;
  itemId: string;
  name: string;
  cost: number;
  status: 'Siap diambil' | 'Diserahkan';
}

export interface Bill {
  title: string;
  meta: string;
  amount: number;
  status: 'Lunas';
}

export interface DemoState {
  role: Role | null;
  onboarded: boolean;
  xp: number;
  registrations: Registration[];
  consents: Consent[];
  /** Raka's feedback history from Coach Game, newest first. */
  feedback: Feedback[];
  /** Raka's training history, newest first. Coach Absensi prepends to it. */
  training: TrainingLog[];
  /** Coach Absensi roster status for the current session. */
  roll: Record<string, Attendance>;
  rollSaved: boolean;
  clinicOffered: boolean;
  assessment: { scores: number[]; badge: boolean; sent: boolean };
  /** Badge ids Raka has earned (ids from lib/data BADGES). */
  badges: string[];
  bills: Bill[];
  redemptions: Redemption[];
  /** Tenant catalog items switched off by the tenant (hidden from Player Wallet). */
  catalogOff: Record<string, boolean>;
  club: {
    coaches: Record<string, string[]>; // coach id -> teams
    invited: boolean;
    rosterLocked: boolean;
    transfer: 'open' | 'accepted' | 'rejected';
    leagueJoined: Record<string, boolean>;
  };
  /** Sign-ups from other players, reviewed by Admin OBL next to Raka's. */
  queue: Registration[];
  /** Class ids (lib/data CLASSES) the family joined the waitlist for. */
  waitlist: string[];
  /** Admin OBL: events open for sign-up (lib/data EVENTS code -> open). */
  eventOpen: Record<string, boolean>;
  /** Admin OBL: announcement shown on the public OBL page and player home. */
  announcement: string;
  privacy: { publicStats: boolean; mediaPhotos: boolean; scouts: boolean };
  /** Newest first. Every cross-role action writes one line. */
  activity: Activity[];
  /**
   * Records users create, edit and delete from any "Tambah" button, keyed by collection
   * (e.g. 'products' for the tenant catalog, 'coachNotes', 'reminders', 'drills', 'events').
   * Each record has an id; other fields are free-form per collection.
   */
  items: Record<string, Item[]>;
  contracts: Contract[];
  /** Up to 3 earned badge ids Raka pins to his profile, Paspor and player card (in order). */
  featuredBadges: string[];
}

export type ContractStatus = 'Aktif' | 'Segera berakhir' | 'Menunggu tanda tangan' | 'Berakhir' | 'Diputus';

/** Club ↔ coach contract, managed by the Club Owner and visible to the coach. */
export interface Contract {
  coach: string; // PEOPLE key: dimas | rina | yudha
  role: string; // Head coach U15, Asisten, ...
  teams: string[];
  start: string;
  end: string;
  /** Monthly fee in rupiah. */
  fee: number;
  sessionsPerMonth: number;
  status: ContractStatus;
  signedAt?: string;
  history: { at: string; text: string }[];
}

export interface Item {
  id: string;
  createdAt: string;
  [field: string]: string | number | boolean | string[] | undefined;
}

export const SEED: DemoState = {
  role: null,
  onboarded: false,
  xp: 12450,
  registrations: [
    { code: 'TRIAL-JKT-2026', regNo: 'REG-7KQ4', player: 'Raka Pratama', title: 'OBL U15 Open Trial Jakarta 2026', meta: 'TRIAL-JKT-2026 · 01–15 Des 2026', step: 4, status: 'Ditinjau OBL', submittedAt: '28 Nov 2026',
      form: { child: 'Raka Pratama', birth: '14 Mar 2012', school: 'SMPN 216 Jakarta', position: 'Guard', size: 'M', guardian: 'Sari Pratama', guardianPhone: '0812-xxxx-4410', source: 'Instagram OBL' } }
  ],
  consents: [
    { id: 'camp-nadia', child: 'Nadia', from: 'OBL', title: 'OBL Youth Skills Camp Bandung 2026', meta: 'CAMP-BDG-2026 · 20–22 Des · Bandung · Rp0', status: 'pending' },
    { id: 'media-raka', child: 'Raka', from: 'Garuda Muda BC', title: 'Foto laga Raka di media klub', meta: 'Garuda Muda BC · Instagram klub', status: 'pending' },
    { id: 'trial-raka', child: 'Raka', from: 'OBL', title: 'Trial OBL U15 Jakarta', meta: 'TRIAL-JKT-2026', status: 'approved', unlocks: 'TRIAL-JKT-2026' }
  ],
  feedback: [
    { game: 'Laga 3 vs Satria Selatan', scores: [3, 4, 4], note: 'Defense bagus. Shot selection masih terburu-buru di kuarter 2.', sentAt: '06 Des' }
  ],
  training: [
    { title: 'Shooting form & footwork', meta: 'Sab 12 Des · Coach Dimas', status: 'Hadir', note: '3PT latihan 11/25. Siku kanan sudah lurus.' },
    { title: 'Defense & fisik', meta: 'Rab 09 Des · Coach Rina', status: 'Hadir', note: 'Slide kaki lebih cepat dari minggu lalu.' },
    { title: 'Ball handling dasar', meta: 'Sen 07 Des · Coach Dimas', status: 'Izin', note: 'Izin sakit, dikirim Ibu Sari.' },
    { title: 'Shooting form & footwork', meta: 'Sab 05 Des · Coach Dimas', status: 'Hadir', note: 'Fokus follow-through, ulang di rumah 50 tembakan.' }
  ],
  roll: {},
  rollSaved: false,
  clinicOffered: false,
  assessment: { scores: [4, 5, 2, 3, 4], badge: true, sent: false },
  badges: ['pm', 'me', 'tc', 'rl', 'paint', 'layup', 'dingin', 'ft', 'pass'],
  bills: [{ title: 'Shooting Form · Raka', meta: '4 sesi · Des 2026', amount: 540000, status: 'Lunas' }],
  redemptions: [],
  catalogOff: { b: true },
  club: {
    coaches: { dh: ['U15'], rk: ['U15', 'U12'], yp: [] },
    invited: false,
    rosterLocked: false,
    transfer: 'open',
    leagueJoined: {}
  },
  queue: [
    { code: 'OBL-U16-JKT', regNo: 'REG-2M8D', player: 'Bima Santoso', title: 'Musim Perdana U16 Putra Jakarta', meta: 'OBL-U16-JKT · Jan–Mar 2027', step: 4, status: 'Ditinjau OBL', submittedAt: '09 Des 2026',
      form: { child: 'Bima Santoso', birth: '02 Feb 2011', school: 'SMPN 75 Jakarta', position: 'Forward', size: 'L', guardian: 'Hendra Santoso', guardianPhone: '0813-xxxx-2290', source: 'Sekolah' } },
    { code: 'TRIAL-JKT-2026', regNo: 'REG-5T1L', player: 'Kevin Halim', title: 'OBL U15 Open Trial Jakarta 2026', meta: 'TRIAL-JKT-2026 · 01–15 Des 2026', step: 4, status: 'Ditinjau OBL', submittedAt: '05 Des 2026',
      form: { child: 'Kevin Halim', birth: '19 Jul 2012', school: 'SMP Kanisius', position: 'Center', size: 'XL', guardian: 'Lina Halim', guardianPhone: '0815-xxxx-7781', source: 'Instagram OBL' } },
    { code: 'CAMP-BDG-2026', regNo: 'REG-9P3W', player: 'Alya Putri', title: 'OBL Youth Skills Camp Bandung 2026', meta: 'CAMP-BDG-2026 · 20–22 Des 2026', step: 2, status: 'Menunggu izin wali', submittedAt: '10 Des 2026',
      form: { child: 'Alya Putri', birth: '30 Okt 2014', school: 'SDN Merdeka 5 Bandung', position: 'Guard', size: 'S', guardian: 'Dewi Putri', guardianPhone: '0857-xxxx-1022', source: 'Teman' } },
    { code: 'TRIAL-JKT-2026', regNo: 'REG-1C6H', player: 'Fajar Nugroho', title: 'OBL U15 Open Trial Jakarta 2026', meta: 'TRIAL-JKT-2026 · 01–15 Des 2026', step: 5, status: 'Diterima', submittedAt: '30 Nov 2026', note: 'Dokumen lengkap.',
      form: { child: 'Fajar Nugroho', birth: '11 Jan 2012', school: 'SMPN 1 Depok', position: 'Guard', size: 'M', guardian: 'Agus Nugroho', guardianPhone: '0811-xxxx-3345', source: 'TikTok OBL' } }
  ],
  waitlist: [],
  eventOpen: { 'TRIAL-JKT-2026': true, 'CAMP-BDG-2026': true, 'OBL-U16-JKT': true, 'OBL-U12-SBY': false },
  announcement: 'Pendaftaran Musim Perdana U16 Jakarta ditutup 31 Des 2026. Cek skill 05 Jan di GOR Cempaka Putih.',
  privacy: { publicStats: true, mediaPhotos: false, scouts: false },
  items: {},
  featuredBadges: ['me', 'tc', 'pm'],
  contracts: [
    { coach: 'dimas', role: 'Head coach U15', teams: ['U15'], start: '01 Jul 2025', end: '30 Jun 2027', fee: 6500000, sessionsPerMonth: 12, status: 'Aktif', signedAt: '24 Jun 2025',
      history: [{ at: '24 Jun 2025', text: 'Kontrak 2 musim ditandatangani.' }, { at: '01 Jan 2026', text: 'Fee naik ke Rp6.500.000 setelah evaluasi.' }] },
    { coach: 'rina', role: 'Coach fisik U12 & U15', teams: ['U15', 'U12'], start: '01 Jan 2026', end: '31 Des 2026', fee: 4200000, sessionsPerMonth: 10, status: 'Segera berakhir', signedAt: '20 Des 2025',
      history: [{ at: '20 Des 2025', text: 'Kontrak 1 tahun ditandatangani.' }] },
    { coach: 'yudha', role: 'Coach mini basket', teams: [], start: '01 Jan 2027', end: '31 Des 2027', fee: 3000000, sessionsPerMonth: 8, status: 'Menunggu tanda tangan',
      history: [{ at: '10 Des 2026', text: 'Draf kontrak dikirim ke Yudha.' }] }
  ],
  activity: [
    { at: '11 Des 09.12', role: 'wali', text: 'Ibu Sari menyetujui izin Trial OBL U15 Jakarta.' },
    { at: '10 Des 16.40', role: 'coach', text: 'Coach Dimas mengirim feedback Laga 3 untuk Raka.' },
    { at: '28 Nov 19.05', role: 'player', text: 'Raka mendaftar OBL U15 Open Trial Jakarta 2026.' }
  ]
};

/** Raka's attendance before this demo session: 10 present out of 11. */
export const BASE_ATTENDANCE = { present: 10, total: 11 };

const KEY = 'obl-demo-v2';

interface Store {
  state: DemoState;
  ready: boolean;
  update: (fn: (draft: DemoState) => void) => void;
  reset: () => void;
  toast: string | null;
  notify: (message: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(SEED);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate once from localStorage after mount
      if (saved) setState({ ...SEED, ...JSON.parse(saved) });
    } catch {
      localStorage.removeItem(KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const update = useCallback((fn: (draft: DemoState) => void) => {
    setState((prev) => {
      const draft = structuredClone(prev);
      fn(draft);
      return draft;
    });
  }, []);

  const reset = useCallback(() => setState({ ...SEED, onboarded: true }), []);

  const value = useMemo(() => ({ state, ready, update, reset, toast, notify: setToast }), [state, ready, update, reset, toast]);
  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

/* ---------- Cross-role actions. Screens call these instead of editing state by hand. ---------- */

const now = () => {
  const d = new Date();
  return `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()]} ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
};

function log(d: DemoState, role: Role, text: string) {
  d.activity.unshift({ at: now(), role, text });
}

/** Every registration Admin OBL sees: Raka's plus the seeded queue. */
export function allRegistrations(state: DemoState): Registration[] {
  return [...state.registrations, ...state.queue];
}

export function findRegistration(state: DemoState, regNo: string) {
  return allRegistrations(state).find((r) => r.regNo === regNo);
}

export function useActions() {
  const { state, update, notify } = useStore();
  return {
    /** Player Kompetisi or the /daftar form: register Raka. Under-18 → OBL consent request for the guardian. Returns the sign-up number. */
    register(code: string, title: string, meta: string, form?: SignupForm): string {
      const existing = state.registrations.find((r) => r.code === code);
      if (existing) return existing.regNo;
      const regNo = 'REG-' + Math.random().toString(36).slice(2, 6).toUpperCase();
      update((d) => {
        d.registrations.unshift({ code, regNo, player: 'Raka Pratama', title, meta, step: 2, status: 'Menunggu izin wali', submittedAt: now(), form });
        d.consents.unshift({ id: 'reg-' + code, child: 'Raka', from: 'OBL', title, meta: code + ' · daftar liga', status: 'pending', unlocks: code });
        log(d, 'player', `Raka mendaftar ${title} (${regNo}).`);
      });
      notify('Pendaftaran terkirim. Ibu Sari menerima permintaan izin.');
      return regNo;
    },
    /** Admin OBL: accept or reject a sign-up that passed guardian consent. */
    review(regNo: string, decision: 'Diterima' | 'Ditolak OBL', note: string) {
      update((d) => {
        const r = allRegistrations(d).find((x) => x.regNo === regNo);
        if (!r) return;
        r.status = decision;
        r.step = decision === 'Diterima' ? 5 : r.step;
        r.note = note;
        log(d, 'admin', `Admin OBL ${decision === 'Diterima' ? 'menerima' : 'menolak'} ${r.player} di ${r.title}.`);
      });
      notify(decision === 'Diterima' ? 'Pendaftaran diterima. Pemain dan wali mendapat konfirmasi.' : 'Pendaftaran ditolak. Wali menerima alasannya.');
    },
    /** Wali Kelas or class preview: join the waitlist of a full class. */
    joinWaitlist(classId: string, name: string) {
      update((d) => {
        if (d.waitlist.includes(classId)) return;
        d.waitlist.push(classId);
        log(d, 'wali', `Ibu Sari masuk waitlist ${name}.`);
      });
      notify('Masuk waitlist. Kami kabari saat ada kursi kosong.');
    },
    leaveWaitlist(classId: string) {
      update((d) => { d.waitlist = d.waitlist.filter((x) => x !== classId); });
      notify('Keluar dari waitlist.');
    },
    /** Akun: privacy switches for Raka's data. */
    setPrivacy(key: keyof DemoState['privacy'], value: boolean) {
      update((d) => {
        d.privacy[key] = value;
        const who = d.role === 'player' ? 'Raka' : 'Ibu Sari';
        log(d, d.role ?? 'wali', `${who} ${value ? 'mengizinkan' : 'menutup'} ${{ publicStats: 'statistik publik', mediaPhotos: 'foto di media', scouts: 'akses scout' }[key]}.`);
      });
      notify('Pengaturan privasi disimpan.');
    },
    /** Admin OBL: open or close sign-ups for an event. */
    setEventOpen(code: string, open: boolean) {
      update((d) => {
        d.eventOpen[code] = open;
        log(d, 'admin', `Admin OBL ${open ? 'membuka' : 'menutup'} pendaftaran ${code}.`);
      });
      notify(open ? 'Pendaftaran dibuka.' : 'Pendaftaran ditutup.');
    },
    /** Admin OBL: edit the announcement on the OBL page and player home. */
    setAnnouncement(text: string) {
      update((d) => {
        d.announcement = text;
        log(d, 'admin', 'Admin OBL mengubah pengumuman.');
      });
      notify('Pengumuman diperbarui.');
    },
    /** Any "Tambah" button: add a record to a collection. Returns the new id. */
    addItem(collection: string, fields: Omit<Item, 'id' | 'createdAt'>, role: Role, label: string): string {
      const id = collection.slice(0, 3) + '-' + Math.random().toString(36).slice(2, 7);
      update((d) => {
        (d.items[collection] ??= []).unshift({ ...fields, id, createdAt: now() } as Item);
        log(d, role, `${label} ditambahkan.`);
      });
      notify(`${label} ditambahkan.`);
      return id;
    },
    updateItem(collection: string, id: string, fields: Partial<Item>, role: Role, label: string) {
      update((d) => {
        const it = d.items[collection]?.find((x) => x.id === id);
        if (it) Object.assign(it, fields);
        log(d, role, `${label} diperbarui.`);
      });
      notify(`${label} diperbarui.`);
    },
    removeItem(collection: string, id: string, role: Role, label: string) {
      update((d) => {
        d.items[collection] = (d.items[collection] ?? []).filter((x) => x.id !== id);
        log(d, role, `${label} dihapus.`);
      });
      notify(`${label} dihapus.`);
    },
    /** Club Owner: extend, edit, send or end a coach contract. The coach sees the change on Akun and Beranda. */
    setContract(coach: string, fields: Partial<Contract>, text: string) {
      update((d) => {
        const c = d.contracts.find((x) => x.coach === coach);
        if (!c) return;
        Object.assign(c, fields);
        c.history.unshift({ at: now(), text });
        log(d, 'klub', `Klub: ${text}`);
      });
      notify(text);
    },
    /** Player: choose which earned badges show on the profile (max 3, in order). */
    setFeaturedBadges(ids: string[]) {
      update((d) => {
        d.featuredBadges = ids.filter((id) => d.badges.includes(id)).slice(0, 3);
        log(d, 'player', 'Raka mengatur badge yang dipajang di profil.');
      });
      notify('Badge pajangan disimpan.');
    },
    /** Coach: sign a pending contract. */
    signContract(coach: string) {
      update((d) => {
        const c = d.contracts.find((x) => x.coach === coach);
        if (!c) return;
        c.status = 'Aktif';
        c.signedAt = now();
        c.history.unshift({ at: now(), text: 'Coach menandatangani kontrak.' });
        log(d, 'coach', 'Coach menandatangani kontrak dengan Garuda Muda BC.');
      });
      notify('Kontrak ditandatangani.');
    },
    /** Akun: log out. Demo data stays so another role can continue the flow. */
    logout() {
      update((d) => { d.role = null; });
      notify('Kamu sudah keluar.');
    },
    /** Guardian Izin: approve or decline any consent. Approval advances a linked registration. */
    decide(id: string, decision: Exclude<Decision, 'pending'>) {
      update((d) => {
        const c = d.consents.find((x) => x.id === id);
        if (!c) return;
        c.status = decision;
        const reg = c.unlocks && d.registrations.find((r) => r.code === c.unlocks);
        if (reg && reg.status === 'Menunggu izin wali') {
          reg.status = decision === 'approved' ? 'Ditinjau OBL' : 'Ditolak wali';
          reg.step = decision === 'approved' ? 4 : reg.step;
        }
        log(d, 'wali', `Ibu Sari ${decision === 'approved' ? 'menyetujui' : 'menolak'} izin ${c.title}.`);
      });
      notify(decision === 'approved' ? 'Izin diberikan.' : 'Izin ditolak.');
    },
    /** Coach Training: offer the shooting clinic → consent request to Raka's guardian. */
    offerClinic() {
      update((d) => {
        if (d.clinicOffered) return;
        d.clinicOffered = true;
        log(d, 'coach', 'Coach Dimas menawarkan klinik shooting ke wali Raka.');
        d.consents.unshift({ id: 'clinic-raka', child: 'Raka', from: 'Coach Dimas', title: 'Klinik shooting · Raka', meta: 'Coach Dimas · Rab 23 Des, 16.00 · Rp0', status: 'pending' });
      });
      notify('Permintaan izin terkirim ke wali.');
    },
    /** Coach Absensi: save the roll call. Raka's status goes into his training history. */
    saveRoll(roll: Record<string, Attendance>) {
      update((d) => {
        d.roll = roll;
        if (!d.rollSaved) {
          d.training.unshift({ title: 'Ball handling · sesi 3/4', meta: 'Jum 11 Des · Coach Dimas', status: roll['Raka Pratama'] ?? 'Hadir', note: 'Absensi dicatat Coach Dimas.' });
        } else {
          d.training[0].status = roll['Raka Pratama'] ?? 'Hadir';
        }
        d.rollSaved = true;
        log(d, 'coach', `Coach Dimas menyimpan absensi Ball handling, Raka ${roll['Raka Pratama'] ?? 'Hadir'}.`);
      });
      notify('Absensi tersimpan. Pemain dan wali bisa melihatnya.');
    },
    /** Coach Game: send feedback. Only Raka's feedback is shown on player and guardian screens. */
    sendFeedback(player: string, scores: [number, number, number], note: string) {
      if (player === 'Raka') {
        update((d) => {
          d.feedback.unshift({ game: 'Laga 4 vs Rajawali Utara', scores, note, sentAt: '12 Des' });
          log(d, 'coach', 'Coach Dimas mengirim feedback Laga 4 untuk Raka.');
        });
      }
      notify(`Feedback terkirim ke ${player} dan walinya.`);
    },
    /** Coach Asesmen: send assessment; optional badge award and +500 XP. */
    sendAssessment(scores: number[], badge: boolean) {
      update((d) => {
        d.assessment = { scores, badge, sent: true };
        if (badge && !d.badges.includes('vision')) d.badges.push('vision');
        d.xp += 500;
        log(d, 'coach', `Coach Dimas mengirim asesmen Raka${badge ? ' dengan badge Baca Permainan' : ''}.`);
      });
      notify('Asesmen terkirim ke Raka dan Ibu Sari. +500 XP.');
    },
    /** Guardian Booking: pay a class. Adds a bill and 3% XP to Raka. */
    payClass(title: string, meta: string, amount: number) {
      update((d) => {
        d.bills.unshift({ title, meta, amount, status: 'Lunas' });
        d.xp += Math.round(amount * 0.03);
        log(d, 'wali', `Ibu Sari membayar ${title}.`);
      });
      notify(`Pembayaran berhasil. Raka mendapat ${Math.round(amount * 0.03).toLocaleString('id-ID')} XP.`);
    },
    /** Player Wallet: redeem an item. Returns the voucher code the tenant scans. */
    redeem(itemId: string, name: string, cost: number): string | null {
      if (cost > state.xp) return null;
      const code = 'OG-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      update((d) => {
        d.xp -= cost;
        d.redemptions.unshift({ code, itemId, name, cost, status: 'Siap diambil' });
        log(d, 'player', `Raka menukar ${name} (${code}).`);
      });
      notify(`Kode ${code} siap ditunjukkan ke tenant.`);
      return code;
    },
    /** Tenant Penukaran: hand over the item for a code. */
    handOver(code: string) {
      update((d) => {
        const r = d.redemptions.find((x) => x.code === code);
        if (r) r.status = 'Diserahkan';
        log(d, 'tenant', `Tenant menyerahkan barang untuk kode ${code}.`);
      });
      notify('Barang diserahkan. Payout tenant bertambah.');
    }
  };
}

/** Full tenant catalog: seed items plus products the tenant added. Player screens still hide ids in state.catalogOff. */
export function catalog(state: DemoState) {
  const added = (state.items.products ?? []).map((p) => ({
    id: p.id,
    tag: String(p.tag ?? 'PRODUK'),
    name: String(p.name ?? 'Produk baru'),
    cost: Number(p.cost ?? 0),
    meta: String(p.meta ?? ''),
    tenant: String(p.tenant ?? 'Vibe Sportswear')
  }));
  return [...CATALOG, ...added];
}

/** Raka's attendance numbers including the session Coach Absensi saved. */
export function rakaAttendance(state: DemoState) {
  const extra = state.rollSaved ? 1 : 0;
  const present = state.rollSaved && state.training[0].status === 'Hadir' ? 1 : 0;
  return { present: BASE_ATTENDANCE.present + present, total: BASE_ATTENDANCE.total + extra };
}
