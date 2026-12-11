'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackLink, CountUp, Go, Icon, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { EVENTS } from '@/lib/data';
import { allRegistrations, useStore, type Registration } from '@/lib/store';
import { activityHref, Bar, ReviewSheet, ROLE_LABEL, SectionHead, StatusPill, SWIPE_ITEM, eventHref, queueHref, regHref, type ReviewDecision } from '../_parts';

const ROW = (i: number) => ({ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined });


function RegRows({ rows, empty, emptyHref, emptyAction, onAsk }: { rows: Registration[]; empty: string; emptyHref: string; emptyAction: string; onAsk: (r: Registration, d: ReviewDecision) => void }) {
  if (!rows.length) {
    return (
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="mut" style={{ fontSize: 14 }}>{empty}</span>
        <Go href={emptyHref} className="btn ink-btn center">{emptyAction}</Go>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {rows.map((r) => (
        <SwipeRow key={r.regNo} style={SWIPE_ITEM}
          left={{ label: r.status === 'Ditinjau OBL' ? 'Terima' : 'Terkunci', icon: r.status === 'Ditinjau OBL' ? 'check' : 'lock', tone: r.status === 'Ditinjau OBL' ? 'ok' : 'ink', onAction: () => onAsk(r, 'Diterima') }}
          right={{ label: r.status === 'Ditinjau OBL' ? 'Tolak' : 'Terkunci', icon: r.status === 'Ditinjau OBL' ? 'back' : 'lock', tone: r.status === 'Ditinjau OBL' ? 'danger' : 'ink', onAction: () => onAsk(r, 'Ditolak OBL') }}>
          <Go href={regHref(r.regNo)} className="row" style={{ padding: '12px 14px' }}>
            <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{r.player}</b><span className="mut" style={{ fontSize: 12 }}>{r.code} · dikirim {r.submittedAt}</span></span>
            <StatusPill status={r.status} />
          </Go>
        </SwipeRow>
      ))}
    </div>
  );
}

export default function AdminNotifikasi() {
  const { state } = useStore();
  const router = useRouter();
  const [ask, setAsk] = useState<{ reg: Registration; decision: ReviewDecision } | null>(null);
  const [read, setRead] = useState<string[]>([]);
  const regs = allRegistrations(state);
  const review = regs.filter((r) => r.status === 'Ditinjau OBL');
  const waiting = regs.filter((r) => r.status === 'Menunggu izin wali');
  const nearFull = EVENTS.map((e) => ({ e, filled: e.filled + regs.filter((r) => r.code === e.code).length })).filter(({ e, filled }) => filled / e.quota >= 0.75);
  const others = state.activity.filter((a) => a.role !== 'admin').slice(0, 6);
  const total = review.length + waiting.length + nearFull.length;

  return (
    <Screen role="admin" tab="/admin">
      <div className="row"><BackLink href="/admin" /><div className="grow"><span className="lbl">{total} perlu perhatian</span><h1 className="h1" style={{ fontSize: 28 }}>Notifikasi</h1></div></div>

      <Go href={review.length ? queueHref({ status: 'review' }) : '/admin/pendaftaran'} className="ink row">
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="bell" size={22} /></span>
        <span className="grow" style={{ fontSize: 13, color: '#D9D3CC', lineHeight: 1.4 }}>
          <b style={{ display: 'block', fontSize: 16, color: '#ffffff' }}><CountUp value={review.length} /> menunggu keputusanmu</b>
          {waiting.length} lagi masih menunggu izin wali.
        </span>
        <span className="arr"><Icon name="arrow" size={16} stroke={2.5} /></span>
      </Go>

      <SectionHead lbl={`Perlu keputusan · ${review.length}`} href={review.length ? queueHref({ status: 'review' }) : undefined} />
      <RegRows rows={review} empty="Semua pendaftaran yang lolos izin wali sudah diputuskan." emptyHref="/admin/pendaftaran" emptyAction="Lihat semua pendaftaran" onAsk={(reg, decision) => setAsk({ reg, decision })} />
      {review.length > 0 && <SwipeHint text="Geser kiri untuk Tolak, kanan untuk Terima" />}

      <SectionHead lbl={`Menunggu izin wali · ${waiting.length}`} href={waiting.length ? queueHref({ status: 'izin' }) : undefined} />
      <RegRows rows={waiting} empty="Tidak ada pendaftaran yang menunggu izin wali." emptyHref={queueHref({ status: 'diterima' })} emptyAction="Lihat yang sudah diterima" onAsk={(reg, decision) => setAsk({ reg, decision })} />

      <SectionHead lbl="Kuota hampir penuh" href="/admin/event" action="KELOLA ↗" />
      {nearFull.length ? (
        <div className="card" style={{ padding: '4px 16px' }}>
          {nearFull.map(({ e, filled }, i) => (
            <Go key={e.code} href={eventHref(e.code)} style={{ ...ROW(i), display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="row"><b className="grow" style={{ fontSize: 14 }}>{e.title}</b><span className="num" style={{ fontSize: 12.5 }}>{filled}/{e.quota}</span></div>
              <Bar value={filled / e.quota} color="#8E2F0C" />
            </Go>
          ))}
        </div>
      ) : <div className="card mut" style={{ fontSize: 14 }}>Semua event masih di bawah 75% kuota.</div>}

      <div className="row" style={{ justifyContent: 'space-between', marginTop: 2 }}>
        <span className="lbl">Dari peran lain · {others.length - others.filter((a) => read.includes(a.at + a.text)).length} belum dibaca</span>
        <button type="button" className="chip" onClick={() => setRead(others.map((a) => a.at + a.text))}>Tandai semua</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {others.map((a, i) => {
          const key = a.at + a.text;
          const isRead = read.includes(key);
          const href = activityHref(state, a);
          return (
            <SwipeRow key={key + i} style={{ ...SWIPE_ITEM, opacity: isRead ? 0.6 : 1 }}
              left={{ label: isRead ? 'Belum dibaca' : 'Dibaca', icon: 'check', tone: 'ink', onAction: () => setRead(isRead ? read.filter((k) => k !== key) : [...read, key]) }}
              right={{ label: 'Buka', icon: 'arrow', tone: 'warn', onAction: () => router.push(href) }}>
              <Go href={href} className="row" style={{ padding: '12px 14px' }}>
                <span className="grow"><span style={{ display: 'block', fontSize: 14, lineHeight: 1.35, fontWeight: isRead ? 400 : 600 }}>{a.text}</span><span className="mut" style={{ fontSize: 12 }}>{ROLE_LABEL[a.role]} · {a.at}{isRead ? ' · dibaca' : ''}</span></span>
                <Icon name="chevron" size={16} />
              </Go>
            </SwipeRow>
          );
        })}
        <SwipeHint text="Geser kiri untuk membuka, kanan untuk tandai dibaca" />
        <Go href="/admin/log" className="btn ink-btn center">Lihat log lengkap · {state.activity.length}</Go>
      </div>
      <ReviewSheet reg={ask?.reg ?? null} decision={ask?.decision ?? null} onClose={() => setAsk(null)} />
    </Screen>
  );
}
