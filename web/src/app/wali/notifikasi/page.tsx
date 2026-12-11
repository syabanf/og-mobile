'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { detail, rp } from '@/lib/data';
import { useActions, useStore, type Activity } from '@/lib/store';
import { gameId, SectionHead, SWIPE_CARD } from '../_parts';

type Tone = 'warn' | 'ok' | 'muted' | 'ink';
interface Row { key: string; icon: string; title: string; meta: string; href: string; pill?: [string, Tone] }

const ICON_BOX: React.CSSProperties = { width: 38, height: 38, borderRadius: 12, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' };

/** Family-related lines from the shared activity log: guardian actions, plus coach and admin lines about Raka or Nadia. */
const forFamily = (a: Activity) => a.role === 'wali' || /Raka|Nadia|Ibu Sari/.test(a.text);

/** Where an activity line drills down to, based on who wrote it. */
const activityHref = (a: Activity) => (a.role === 'coach' ? '/wali/perkembangan' : a.role === 'player' ? detail('player', 'raka') : '/wali/izin');

interface ListProps { rows: Row[]; empty: string; next: [string, string]; read: string[]; onRead: (key: string) => void; onOpen: (href: string) => void; hint?: boolean }

function List({ rows, empty, next, read, onRead, onOpen, hint }: ListProps) {
  if (!rows.length) {
    return (
      <Go href={next[1]} className="card" style={{ display: 'block', fontSize: 13 }}>
        <span className="mut">{empty} </span><b>{next[0]} ↗</b>
      </Go>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {rows.map((r) => {
        const seen = read.includes(r.key);
        return (
        <SwipeRow
          key={r.key}
          className="card"
          style={{ ...SWIPE_CARD, opacity: seen ? 0.62 : 1 }}
          left={{ label: seen ? 'Belum dibaca' : 'Dibaca', icon: 'check', tone: 'ok', onAction: () => onRead(r.key) }}
          right={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => onOpen(r.href) }}
        >
        <Go href={r.href} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ ...ICON_BOX, background: r.pill?.[1] === 'warn' ? '#FBE3D8' : 'rgba(17,17,17,0.06)', color: r.pill?.[1] === 'warn' ? '#8E2F0C' : '#111111' }}>
            <Icon name={r.icon} size={18} />
          </span>
          <span className="grow">
            <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{r.title}</span>
            <span className="mut" style={{ display: 'block', fontSize: 12 }}>{r.meta}</span>
          </span>
          {r.pill ? <Pill tone={r.pill[1]}>{r.pill[0]}</Pill> : !seen && <span aria-label="Belum dibaca" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C94417', flex: 'none' }} />}
        </Go>
        </SwipeRow>
        );
      })}
      {hint && <SwipeHint text="Geser kiri buka, geser kanan tandai dibaca" />}
    </div>
  );
}

export default function WaliNotifikasi() {
  const { state } = useStore();
  const router = useRouter();
  const { addItem, updateItem } = useActions();
  const readItem = (state.items.waliRead ?? [])[0];
  const read = (readItem?.keys as string[] | undefined) ?? [];
  const [unreadOnly, setUnreadOnly] = useState(false);
  const setRead = (keys: string[]) => {
    if (readItem) updateItem('waliRead', readItem.id, { keys }, 'wali', 'Status baca');
    else addItem('waliRead', { keys }, 'wali', 'Status baca');
  };
  const onRead = (key: string) => setRead(read.includes(key) ? read.filter((k) => k !== key) : [...read, key]);
  const onOpen = (href: string) => router.push(href);

  const pending = state.consents.filter((c) => c.status === 'pending');
  const action: Row[] = pending.map((c) => ({
    key: c.id, icon: 'shield', title: c.id === 'camp-nadia' ? 'Nadia minta izin ikut camp' : `Izin: ${c.title}`, meta: `${c.child} · dari ${c.from} · ${c.meta}`,
    href: detail('consent', c.id), pill: ['Butuh izin', 'warn']
  }));
  const decided: Row[] = state.consents.filter((c) => c.status !== 'pending').map((c) => ({
    key: c.id, icon: 'check', title: c.title, meta: `${c.child} · ${c.from}`, href: detail('consent', c.id),
    pill: c.status === 'approved' ? ['Disetujui', 'ok'] : ['Ditolak', 'muted']
  }));
  const regs: Row[] = state.registrations.map((r) => ({
    key: r.regNo, icon: 'doc', title: r.title, meta: `${r.regNo} · ${r.player} · ${r.submittedAt}`, href: detail('registration', r.regNo),
    pill: [r.status, r.status === 'Diterima' ? 'ok' : r.status === 'Menunggu izin wali' ? 'warn' : r.status === 'Ditinjau OBL' ? 'ink' : 'muted']
  }));
  const coach: Row[] = state.feedback.map((f, i) => ({
    key: `fb-${i}`, icon: 'whistle', title: `Feedback ${f.game}`, meta: `Coach Dimas · ${f.sentAt} · ${f.note}`, href: detail('game', gameId(f.game))
  }));
  if (state.assessment.sent) {
    coach.unshift({ key: 'asesmen', icon: 'clip', title: 'Asesmen Raka terkirim', meta: `Coach Dimas${state.assessment.badge ? ' · badge Baca Permainan' : ''} · +500 XP`, href: '/wali/perkembangan' });
  }
  const money: Row[] = [
    ...state.bills.map((b, i) => ({ key: `bill-${i}`, icon: 'wallet', title: `${b.title} lunas`, meta: `${b.meta} · ${rp(b.amount)}`, href: detail('bill', i), pill: [b.status, 'ok'] as [string, Tone] })),
    ...state.redemptions.map((r) => ({ key: r.code, icon: 'qr', title: `Raka menukar ${r.name}`, meta: `${r.code} · ${r.cost.toLocaleString('id-ID')} XP`, href: detail('redemption', r.code), pill: [r.status, r.status === 'Diserahkan' ? 'ok' : 'ink'] as [string, Tone] }))
  ];
  const log = state.activity.filter(forFamily);
  const vis = (rows: Row[]) => (unreadOnly ? rows.filter((r) => !read.includes(r.key)) : rows);
  const everyKey = [...action, ...regs, ...coach, ...money, ...decided].map((r) => r.key).concat(log.map((a, i) => `${a.at}-${i}`));
  const unread = everyKey.filter((k) => !read.includes(k)).length;

  return (
    <Screen role="wali">
      <div className="row">
        <BackLink href="/wali" />
        <div className="grow">
          <span className="lbl"><Go href="/akun">Ibu Sari</Go> · <Go href={detail('player', 'raka')}>Raka</Go> &amp; <Go href="/wali/nadia">Nadia</Go></span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Notifikasi</h1>
        </div>
        <button type="button" className="chip" style={{ height: 36 }} disabled={!unread} onClick={() => setRead(everyKey)}>Tandai dibaca</button>
      </div>
      <div className="row" role="group" aria-label="Saring notifikasi" style={{ gap: 8 }}>
        <button type="button" className={'chip' + (!unreadOnly ? ' on' : '')} aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)}>Semua · {everyKey.length}</button>
        <button type="button" className={'chip' + (unreadOnly ? ' on' : '')} aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)}>Belum dibaca · {unread}</button>
      </div>

      <div className={pending.length ? 'accent' : 'ink'} style={{ borderRadius: 24, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Go href="/wali/izin" style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.15 }}>
          {pending.length ? `${pending.length} izin menunggu jawaban Ibu ↗` : 'Semua izin sudah Ibu jawab ↗'}
        </Go>
        <div className="grid3" style={{ fontSize: 12 }}>
          <Go href={regs[0] ? regs[0].href : '/wali/izin'}><b className="num" style={{ display: 'block', fontSize: 20 }}>{regs.length}</b>pendaftaran ↗</Go>
          <Go href="/wali/perkembangan"><b className="num" style={{ display: 'block', fontSize: 20 }}>{coach.length}</b>dari coach ↗</Go>
          <Go href="/wali/tagihan"><b className="num" style={{ display: 'block', fontSize: 20 }}>{money.length}</b>tagihan &amp; XP ↗</Go>
        </div>
      </div>

      <SectionHead label="Butuh tindakan" href="/wali/izin" more="BUKA IZIN ↗" />
      <List hint read={read} onRead={onRead} onOpen={onOpen} rows={vis(action)} empty="Tidak ada permintaan izin yang menunggu." next={['Lihat riwayat izin', '/wali/izin']} />

      <SectionHead label="Pendaftaran anak" />
      <List hint={!vis(action).length} read={read} onRead={onRead} onOpen={onOpen} rows={vis(regs)} empty="Raka dan Nadia belum punya pendaftaran aktif." next={['Lihat camp untuk Nadia', '/wali/nadia']} />

      <SectionHead label="Dari coach" href="/wali/perkembangan" more="PERKEMBANGAN ↗" />
      <List read={read} onRead={onRead} onOpen={onOpen} rows={vis(coach)} empty="Belum ada feedback dari coach." next={['Buka perkembangan Raka', '/wali/perkembangan']} />

      <SectionHead label="Tagihan & XP" href="/wali/tagihan" />
      <List read={read} onRead={onRead} onOpen={onOpen} rows={vis(money)} empty="Belum ada tagihan atau penukaran XP." next={['Booking kelas', '/wali/kelas']} />

      <SectionHead label="Izin yang sudah dijawab" />
      <List read={read} onRead={onRead} onOpen={onOpen} rows={vis(decided)} empty="Belum ada keputusan izin." next={['Buka izin', '/wali/izin']} />

      <SectionHead label="Aktivitas keluarga" />
      <List
        read={read}
        onRead={onRead}
        onOpen={onOpen}
        rows={vis(log.map((a, i) => ({ key: `${a.at}-${i}`, icon: a.role === 'coach' ? 'whistle' : a.role === 'player' ? 'ball' : 'user', title: a.text, meta: a.at, href: activityHref(a) })))}
        empty="Belum ada aktivitas."
        next={['Kembali ke beranda', '/wali']}
      />
    </Screen>
  );
}
