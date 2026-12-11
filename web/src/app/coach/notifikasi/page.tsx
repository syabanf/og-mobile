'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Icon, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { NEWS, detail } from '@/lib/data';
import { allRegistrations, useStore, type Decision } from '@/lib/store';
import { Chevron, SQUAD, SectionHead, gameIdOf, RegRow, rowLine } from '../_parts';

const DECISION: Record<Decision, [string, 'ok' | 'warn' | 'muted']> = {
  approved: ['Disetujui', 'ok'],
  pending: ['Menunggu', 'warn'],
  declined: ['Ditolak', 'muted']
};

/** Where an activity line leads, by what it mentions. */
function activityHref(text: string) {
  if (text.includes('absensi')) return '/coach/absensi';
  if (text.includes('feedback')) return '/coach/game';
  if (text.includes('asesmen')) return '/coach/asesmen';
  if (text.includes('klinik') || text.includes('Klinik')) return detail('consent', 'clinic-raka');
  return '/coach/pemain';
}

export default function CoachNotifikasi() {
  const { state } = useStore();
  const router = useRouter();
  const [hidden, setHidden] = useState<string[]>([]);
  const hide = (id: string) => setHidden((h) => [...h, id]);
  const rakaFeedback = state.feedback[0]?.game.startsWith('Laga 4') ?? false;
  const clinic = state.consents.find((c) => c.id === 'clinic-raka');

  const todo = [
    !state.rollSaved && { title: 'Absensi Ball Handling belum disimpan', meta: 'Sesi 3/4 · Jum 11 Des 16.00', href: '/coach/absensi' },
    !rakaFeedback && { title: 'Feedback Laga 4 untuk Raka belum dikirim', meta: 'Menang 68–61 vs Rajawali Utara', href: '/coach/game' },
    !state.assessment.sent && { title: 'Asesmen bulanan Raka masih draf', meta: '5 skill · rekomendasi level', href: '/coach/asesmen' },
    !state.clinicOffered && { title: 'Klinik shooting belum ditawarkan', meta: '6 pemain dengan 3PT di bawah 30%', href: '/coach/training' }
  ].filter((t): t is { title: string; meta: string; href: string } => !!t && !hidden.includes(t.href));

  const consents = state.consents.filter((c) => (c.from === 'Coach Dimas' || c.child === 'Raka') && !hidden.includes(c.id));
  const squadNames = SQUAD.map((p) => p.name);
  const regs = allRegistrations(state).filter((r) => squadNames.includes(r.player));
  const activity = state.activity.filter((a) => a.role === 'coach' || /klinik/i.test(a.text));
  const unread = todo.length + consents.filter((c) => c.status === 'pending').length;

  return (
    <Screen role="coach" tab="/coach">
      <div className="row">
        <BackLink href="/coach" />
        <div className="grow"><span className="lbl">Coach Dimas · U15</span><h1 className="h1" style={{ fontSize: 26 }}>Notifikasi</h1></div>
      </div>

      <a href="#tugas" className="ink" style={{ borderRadius: 24, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 48, height: 48, borderRadius: 16, background: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="bell" size={24} /></span>
        <div className="grow">
          <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{unread === 0 ? 'Semua beres' : `${unread} perlu dilihat`}</div>
          <div className="mut" style={{ fontSize: 13 }}>{todo.length} tugas coach · {consents.filter((c) => c.status === 'pending').length} izin menunggu wali</div>
        </div>
      </a>

      <span id="tugas" />
      <SectionHead title="Perlu tindakan" onMore={hidden.length ? () => setHidden([]) : undefined} more={`TAMPILKAN ${hidden.length} DIBACA`} />
      {todo.length === 0 ? (
        <div className="card" style={{ padding: '14px 16px', fontSize: 14, fontWeight: 600 }}>Absensi, feedback, asesmen dan klinik hari ini sudah selesai.</div>
      ) : (
        <div className="card" style={{ padding: '2px 16px' }}>
          {todo.map((t, i) => (
            <SwipeRow key={t.href} left={{ label: 'Dibaca', icon: 'check', tone: 'ok', onAction: () => hide(t.href) }} right={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => router.push(t.href) }} style={{ borderRadius: 0, ...rowLine(i, todo.length) }}>
              <Go href={t.href} className="row" style={{ padding: '11px 0' }}>
                <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C94417', flex: 'none' }} />
                <div className="grow">
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{t.title}</div>
                  <div className="mut" style={{ fontSize: 12 }}>{t.meta}</div>
                </div>
                <Chevron />
              </Go>
            </SwipeRow>
          ))}
        </div>
      )}
      <SwipeHint text="geser kiri buka, kanan tandai dibaca" />

      <SectionHead title="Izin dari wali" href="/coach/pemain" more="PROFIL RAKA ↗" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {consents.length === 0 && (
          <Go href="/coach/training" className="row" style={{ padding: '12px 0', fontSize: 13 }}>
            <span className="grow mut">Belum ada permintaan izin. Tawarkan klinik shooting dari Training.</span>
            <Chevron />
          </Go>
        )}
        {consents.map((c, i) => (
          <SwipeRow key={c.id} left={{ label: 'Dibaca', icon: 'check', tone: 'ok', onAction: () => hide(c.id) }} right={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => router.push(detail('consent', c.id)) }} style={{ borderRadius: 0, ...rowLine(i, consents.length) }}>
            <Go href={detail('consent', c.id)} className="row" style={{ padding: '11px 0' }}>
              <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="shield" size={18} /></span>
              <div className="grow">
                <div style={{ fontSize: 14, fontWeight: 600 }}>{c.title}</div>
                <div className="mut" style={{ fontSize: 12 }}>{c.from} · {c.meta}</div>
              </div>
              <Pill tone={DECISION[c.status][1]}>{DECISION[c.status][0]}</Pill>
            </Go>
          </SwipeRow>
        ))}
        {clinic === undefined && <div className="mut" style={{ padding: '0 0 12px', fontSize: 12 }}>Izin klinik shooting muncul di sini setelah ditawarkan dari halaman Training.</div>}
      </div>

      <SectionHead title="Pendaftaran pemain U15" href="/coach/tim" more="TIM ↗" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {regs.length === 0 && (
          <Go href="/coach/tim" className="row" style={{ padding: '12px 0', fontSize: 13 }}>
            <span className="grow mut">Belum ada pemain skuad yang mendaftar event OBL. Lihat skuad di Tim U15.</span>
            <Chevron />
          </Go>
        )}
        {regs.map((r, i) => <RegRow key={r.regNo} r={r} last={i === regs.length - 1} />)}
      </div>

      <SectionHead title="Feedback terkirim" href="/coach/game" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {state.feedback.map((f, i) => (
          <Go key={f.game + f.sentAt} href={detail('game', gameIdOf(f.game))} className="row" style={{ padding: '11px 0', ...rowLine(i, state.feedback.length) }}>
            <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="ball" size={18} /></span>
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{f.game}</div>
              <div className="mut" style={{ fontSize: 12 }}>Raka · {f.scores.join(' / ')} · {f.sentAt}</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title="Aktivitas coach" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {activity.length === 0 && (
          <Go href="/coach/absensi" className="row" style={{ padding: '12px 0', fontSize: 13 }}>
            <span className="grow mut">Belum ada aktivitas coach. Mulai dari menyimpan absensi hari ini.</span>
            <Chevron />
          </Go>
        )}
        {activity.map((a, i) => (
          <Go key={a.at + a.text} href={activityHref(a.text)} className="row" style={{ padding: '11px 0', ...rowLine(i, activity.length) }}>
            <span className="num mut" style={{ width: 72, fontSize: 11, fontWeight: 600, flex: 'none' }}>{a.at}</span>
            <span className="grow" style={{ fontSize: 13, lineHeight: 1.35 }}>{a.text}</span>
            <Chevron />
          </Go>
        ))}
      </div>

      <SectionHead title="Pengumuman OBL" />
      <div className="card" style={{ padding: '12px 16px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <Icon name="megaphone" size={20} />
        <p style={{ fontSize: 13, lineHeight: 1.4 }}>{state.announcement}</p>
      </div>
      <div className="card" style={{ padding: '2px 16px' }}>
        {NEWS.map((n, i) => (
          <Go key={n.id} href={detail('news', n.id)} className="row" style={{ padding: '10px 0', ...rowLine(i, NEWS.length) }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local news photo */}
            <img src={n.img} alt="" style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', flex: 'none' }} />
            <div className="grow">
              <div style={{ fontSize: 14, fontWeight: 600 }}>{n.title}</div>
              <div className="mut" style={{ fontSize: 12 }}>{n.tag} · {n.date}</div>
            </div>
            <Chevron />
          </Go>
        ))}
      </div>
    </Screen>
  );
}
