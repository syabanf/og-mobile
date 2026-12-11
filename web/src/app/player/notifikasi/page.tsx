'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { NEWS, detail, fmt } from '@/lib/data';
import { useStore, type Activity } from '@/lib/store';
import { gameHref } from '../_data';
import { Photo, SectionHead } from '../_parts';

type Tone = 'ok' | 'warn' | 'muted' | 'ink';

interface Note { id: string; icon: string; title: string; meta: string; href: string; tone: Tone; pill: string }

/** Where an activity line drills down to, judged from its text. */
function activityHref(a: Activity): string {
  const reg = a.text.match(/REG-[A-Z0-9]{4}/)?.[0];
  if (reg) return detail('registration', reg);
  const code = a.text.match(/OG-[A-Z0-9]{5}/)?.[0];
  if (code) return '/player/wallet/voucher/' + code;
  if (a.text.includes('feedback')) return gameHref(a.text);
  if (a.text.includes('asesmen')) return '/player/statistik';
  if (a.text.includes('absensi')) return detail('training', 0);
  if (a.text.includes('membayar')) return detail('bill', 0);
  if (a.text.includes('izin')) return '/player/dokumen#izin';
  return '/player';
}

function Row({ n, first, read, onRead }: { n: Note; first: boolean; read: boolean; onRead: () => void }) {
  const router = useRouter();
  return (
    <SwipeRow left={{ label: read ? 'Sudah dibaca' : 'Dibaca', icon: 'check', tone: 'ok', onAction: onRead }} right={{ label: 'Buka', icon: 'arrow', tone: 'ink', onAction: () => router.push(n.href, { transitionTypes: ['nav-forward'] }) }}
      style={{ borderTop: first ? 0 : '1px solid rgba(17,17,17,0.08)', borderRadius: 0, background: '#fff', opacity: read ? 0.55 : 1 }}>
    <Go href={n.href} className="row" style={{ padding: '12px 0' }}>
      <span style={{ width: 34, height: 34, borderRadius: 11, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: n.tone === 'warn' ? '#FBE3D8' : n.tone === 'ok' ? '#E3F1E7' : 'rgba(17,17,17,0.06)', color: n.tone === 'warn' ? '#A3350F' : n.tone === 'ok' ? '#1E6B3A' : '#111' }}>
        <Icon name={n.icon} size={17} />
      </span>
      <div className="grow" style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.25 }}>{n.title}</div>
        <div className="mut" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.meta}</div>
      </div>
      <Pill tone={read ? 'muted' : n.tone}>{read ? 'Dibaca' : n.pill}</Pill>
    </Go>
    </SwipeRow>
  );
}

function Group({ label, id, notes, empty, read, onRead, hint }: { label: string; id: string; notes: Note[]; empty: ReactNode; read: (id: string) => boolean; onRead: (id: string) => void; hint?: boolean }) {
  return (
    <>
      <SectionHead label={<span id={id}>{label} · {notes.length}</span>} />
      <div className="card" style={{ padding: '4px 16px' }}>
        {notes.length ? notes.map((n, i) => <Row key={n.id} n={n} first={i === 0} read={read(n.id)} onRead={() => onRead(n.id)} />) : <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>{empty}</p>}
      </div>
      {hint && notes.length > 0 && <SwipeHint text="Geser kanan tandai dibaca, kiri untuk buka" />}
    </>
  );
}

export default function PlayerNotifikasi() {
  const { state, notify } = useStore();
  const [read, setRead] = useState(false);
  const [seen, setSeen] = useState<string[]>([]);
  const isRead = (id: string) => read || seen.includes(id);
  const markRead = (id: string) => setSeen((s) => (s.includes(id) ? s : [...s, id]));
  const g = { read: isRead, onRead: markRead };

  const regs: Note[] = state.registrations.map((r) => ({
    id: r.regNo, icon: 'trophy', title: r.title, meta: `${r.regNo} · ${r.status} · ${r.submittedAt}`, href: detail('registration', r.regNo),
    tone: r.status === 'Diterima' ? 'ok' : r.status.startsWith('Ditolak') ? 'muted' : 'warn', pill: `Langkah ${r.step}/5`
  }));
  const consents: Note[] = state.consents.filter((c) => c.child === 'Raka').map((c) => ({
    id: c.id, icon: 'shield', title: c.title, meta: `${c.from} · ${c.meta}`, href: detail('consent', c.id),
    tone: c.status === 'approved' ? 'ok' : c.status === 'declined' ? 'muted' : 'warn',
    pill: c.status === 'approved' ? 'Disetujui wali' : c.status === 'declined' ? 'Ditolak wali' : 'Menunggu wali'
  }));
  const coach: Note[] = [
    ...state.feedback.map((f, i) => ({ id: 'fb' + i, icon: 'whistle', title: 'Feedback ' + f.game, meta: `Coach Dimas · ${f.note}`, href: gameHref(f.game), tone: (i === 0 ? 'ok' : 'muted') as Tone, pill: f.sentAt })),
    ...state.training.slice(0, 2).map((t, i) => ({ id: 'tr' + i, icon: 'calendar', title: 'Absensi ' + t.title, meta: `${t.meta} · ${t.note}`, href: detail('training', i), tone: (t.status === 'Hadir' ? 'ok' : 'muted') as Tone, pill: t.status })),
    ...(state.assessment.sent ? [{ id: 'as', icon: 'clip', title: 'Asesmen bulanan dari Coach Dimas', meta: '+500 XP · skill teratas di Statistik', href: '/player/statistik', tone: 'ok' as Tone, pill: 'Baru' }] : [])
  ];
  const wallet: Note[] = [
    ...state.redemptions.map((r) => ({ id: r.code, icon: 'qr', title: 'Kode ' + r.code + ' · ' + r.name, meta: `−${fmt(r.cost)} XP · tunjukkan ke petugas tenant`, href: '/player/wallet/voucher/' + r.code, tone: (r.status === 'Siap diambil' ? 'warn' : 'ok') as Tone, pill: r.status })),
    ...state.bills.map((b, i) => ({ id: 'bill' + i, icon: 'wallet', title: 'Ibu Sari membayar ' + b.title, meta: `${b.meta} · +${fmt(Math.round(b.amount * 0.03))} XP`, href: detail('bill', i), tone: 'ok' as Tone, pill: b.status }))
  ];
  const activity = state.activity.filter((a) => a.role === 'player' || a.text.includes('Raka'));
  const urgent = [...consents, ...wallet, ...regs].filter((n) => n.tone === 'warn' && !isRead(n.id)).length;

  return (
    <Screen role="player" tab="/player">
      <div className="row">
        <BackLink href="/player" label="Kembali ke beranda" />
        <div className="grow"><span className="lbl">Kotak masuk Raka</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Notifikasi</h1></div>
      </div>

      <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="grid3">
          {[{ k: 'perlu dipantau', v: urgent }, { k: 'dari coach', v: coach.length }, { k: 'aktivitas', v: activity.length }].map((m) => (
            <div key={m.k}><div className="num" style={{ fontSize: 24, fontWeight: 600 }}>{m.v}</div><div className="mut" style={{ fontSize: 12 }}>{m.k}</div></div>
          ))}
        </div>
        <button type="button" className="chip" style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} disabled={read}
          onClick={() => { setRead(true); notify('Semua notifikasi ditandai sudah dibaca.'); }}>
          {read ? 'Semua sudah dibaca' : 'Tandai semua dibaca'}
        </button>
      </div>

      {state.announcement && (
        <div id="pengumuman" className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start', borderLeft: '4px solid #C94417' }}>
          <span style={{ width: 34, height: 34, borderRadius: 11, background: '#FBE3D8', color: '#A3350F', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="megaphone" size={18} /></span>
          <div className="grow">
            <span className="lbl">Pengumuman Admin OBL</span>
            <p style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 4 }}>{state.announcement}</p>
            <Go href="/player/kompetisi" style={{ display: 'inline-block', marginTop: 6, fontSize: 12, fontWeight: 600 }}>LIHAT KOMPETISI ↗</Go>
          </div>
        </div>
      )}

      <Group {...g} hint label="Pendaftaran" id="pendaftaran" notes={regs} empty="Belum ada pendaftaran. Pilih liga di Kompetisi." />
      <Group {...g} label="Izin wali" id="izin" notes={consents} empty="Tidak ada permintaan izin untuk Raka." />
      <Group {...g} label="Dari coach" id="coach" notes={coach} empty="Coach belum mengirim catatan minggu ini." />
      <Group {...g} label="Wallet & tagihan" id="wallet" notes={wallet} empty="Belum ada penukaran atau tagihan." />

      <SectionHead label={<span id="kabar">Kabar OBL</span>} />
      <div className="hscroll" style={{ scrollSnapType: 'x mandatory' }}>
        {NEWS.map((n) => (
          <Go key={n.id} href={detail('news', n.id)} className="card" style={{ scrollSnapAlign: 'start', flex: 'none', width: 236, padding: 0, overflow: 'hidden' }}>
            <Photo src={n.img} alt="" height={110}>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#F29A74' }}>{n.tag.toUpperCase()}</span>
            </Photo>
            <div style={{ padding: '10px 14px 14px' }}>
              <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{n.title}</div>
              <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>{n.date}</div>
            </div>
          </Go>
        ))}
      </div>

      <SectionHead label="Log aktivitas" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {activity.length ? activity.map((a, i) => (
          <Go key={a.at + i} href={activityHref(a)} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : 0, alignItems: 'flex-start' }}>
            <span className="num mut" style={{ width: 64, flex: 'none', fontSize: 11, fontWeight: 600, paddingTop: 2 }}>{a.at}</span>
            <span className="grow" style={{ fontSize: 13, lineHeight: 1.4 }}>{a.text}</span>
            <span aria-hidden="true" style={{ color: '#C94417', fontWeight: 600 }}>↗</span>
          </Go>
        )) : <p className="mut" style={{ fontSize: 13, padding: '12px 0' }}>Belum ada aktivitas.</p>}
      </div>
    </Screen>
  );
}
