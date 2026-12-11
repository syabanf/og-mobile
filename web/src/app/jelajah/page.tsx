'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, CountUp, FlipCard, Go, Icon, KV, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { CLASSES, COACHES, PEOPLE, detail, rp } from '@/lib/data';
import { useActions, useStore } from '@/lib/store';
import { Photo, SectionHead } from '../player/_parts';
import { Carousel, GrowBar, PageHead, useShellRole } from '../obl/_parts';

type CoachKey = keyof typeof COACHES;
type Klass = (typeof CLASSES)[number];
const COACH_KEYS = Object.keys(COACHES) as CoachKey[];
const seatsLeft = (c: Klass) => Math.max(0, c.seats - c.taken);

const HOW: [string, string, string][] = [
  ['Pilih kelas', 'Lihat jadwal, coach dan sisa kursi.', '#kelas'],
  ['Wali membayar', 'Lewat akun OG wali. Raka dapat 3% dalam bentuk XP.', '/wali/kelas'],
  ['Absensi tercatat', 'Coach mencatat kehadiran, wali melihatnya di menu Anak.', '/wali/perkembangan']
];

export default function Jelajah() {
  const { state } = useStore();
  const actions = useActions();
  const router = useRouter();
  const role = useShellRole();
  const [tab, setTab] = useState<'coach' | 'kelas'>('coach');
  const [sheetId, setSheetId] = useState<string | null>(null);
  const sheetClass = CLASSES.find((c) => c.id === sheetId);
  const sheetWaiting = !!sheetClass && state.waitlist.includes(sheetClass.id);
  const openList = CLASSES.filter((c) => seatsLeft(c) > 0);
  const waitlisted = CLASSES.filter((c) => state.waitlist.includes(c.id));
  const showKelas = () => {
    setTab('kelas');
    document.getElementById('daftar-jelajah')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <Screen role={role}>
      <PageHead label="Latihan bareng OBL" title="Coach & kelas" sub="Coach berlisensi Perbasi, kelas kecil di GOR Jakarta." action={<Go href="/wali/kelas" className="chip on">Booking</Go>} />

      <div className="grid3">
        <button type="button" className="ink" onClick={() => setTab('coach')} style={{ padding: '10px 12px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }}>
          <div className="num" style={{ fontSize: 22, fontWeight: 600 }}><CountUp value={COACH_KEYS.length} /></div>
          <div className="mut" style={{ fontSize: 11.5 }}>coach ↓</div>
        </button>
        <button type="button" className="card" onClick={showKelas} style={{ padding: '10px 12px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: '#111' }}>
          <div className="num" style={{ fontSize: 22, fontWeight: 600 }}><CountUp value={openList.length} />/{CLASSES.length}</div>
          <div className="mut" style={{ fontSize: 11.5 }}>kelas ada kursi ↓</div>
        </button>
        <a href="#waitlist" className="card" style={{ padding: '10px 12px', display: 'block' }}>
          <div className="num" style={{ fontSize: 22, fontWeight: 600 }}><CountUp value={waitlisted.length} /></div>
          <div className="mut" style={{ fontSize: 11.5 }}>waitlist kamu ↓</div>
        </a>
      </div>

      <div id="daftar-jelajah" className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', scrollMarginTop: 80 }}>
        <button type="button" aria-pressed={tab === 'coach'} className={tab === 'coach' ? 'on' : ''} onClick={() => setTab('coach')}>Coach</button>
        <button type="button" aria-pressed={tab === 'kelas'} className={tab === 'kelas' ? 'on' : ''} onClick={() => setTab('kelas')}>Kelas</button>
      </div>

      {tab === 'coach' && (
        <>
          {COACH_KEYS.map((k) => {
            const c = COACHES[k];
            const classes = CLASSES.filter((x) => x.coach === k);
            return (
              <FlipCard
                key={k}
                height={178}
                label={`Balik kartu Coach ${PEOPLE[k].name}`}
                front={
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14 }}>
                    <div className="row">
                      <Avatar src={PEOPLE[k].photo} alt={`Foto ${PEOPLE[k].name}`} size={50} />
                      <div className="grow">
                        <b style={{ fontSize: 15.5 }}>Coach {PEOPLE[k].name}</b>
                        <div className="mut" style={{ fontSize: 12 }}>{c.focus}</div>
                      </div>
                      <div style={{ textAlign: 'right', flex: 'none' }}>
                        <div className="num" style={{ fontSize: 16, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, color: '#C94417' }}><Icon name="star" size={13} />{c.rating.toFixed(1)}</div>
                        <div className="mut" style={{ fontSize: 11 }}>{c.reviews} ulasan</div>
                      </div>
                    </div>
                    <p style={{ fontSize: 13, lineHeight: 1.4 }}>{c.bio}</p>
                    <div className="row" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
                      <Go href={detail('coach', k)} className="chip" style={{ height: 32, fontSize: 12 }}>Profil coach</Go>
                      <span className="mut" style={{ fontSize: 11.5, paddingRight: 30 }}>Ketuk untuk jadwal</span>
                    </div>
                  </div>
                }
                back={
                  <div className="ink" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 14 }}>
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <span className="lbl">{c.license}</span>
                      <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>★ {c.rating.toFixed(1)} · {c.years} th</span>
                    </div>
                    {classes.map((x) => (
                      <Go key={x.id} href={detail('class', x.id)} className="row glass-dark" style={{ padding: '8px 10px', gap: 8 }}>
                        <div className="grow">
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{x.title}</div>
                          <div className="mut" style={{ fontSize: 11.5 }}>{x.schedule}</div>
                        </div>
                        <span style={{ fontSize: 11.5, fontWeight: 600, color: seatsLeft(x) ? '#F29A74' : '#BDB7B0' }}>{seatsLeft(x) ? `Sisa ${seatsLeft(x)}` : 'Penuh'}</span>
                      </Go>
                    ))}
                  </div>
                }
              />
            );
          })}

          <SectionHead label="Kelas yang masih ada kursi" onClick={showKelas} more="SEMUA KELAS ↓" />
          <Carousel label="Kelas yang masih ada kursi" width="70%">
            {openList.map((c) => (
              <Go key={c.id} href={detail('class', c.id)} className="card" style={{ padding: 0, overflow: 'hidden', width: '100%', display: 'flex', flexDirection: 'column' }}>
                <Photo src={c.img} alt="" height={78}>
                  <span className="lbl" style={{ color: '#F7D2C1' }}>{c.level}</span>
                </Photo>
                <div style={{ padding: '10px 12px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <b style={{ fontSize: 14, lineHeight: 1.2 }}>{c.title}</b>
                  <span className="mut" style={{ fontSize: 12 }}>{c.schedule}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#A3350F' }}>Sisa {seatsLeft(c)} kursi · {rp(c.price)}</span>
                </div>
              </Go>
            ))}
          </Carousel>
        </>
      )}

      {tab === 'kelas' && (
        <>
          {CLASSES.map((c) => {
            const left = seatsLeft(c);
            const full = left === 0;
            const waiting = state.waitlist.includes(c.id);
            const coach = PEOPLE[c.coach as CoachKey];
            const card = (
              <Go href={detail('class', c.id)} className="row" style={{ padding: 10, alignItems: 'stretch' }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local demo photo */}
                <img src={c.img} alt="" width={84} height={84} style={{ width: 84, height: 'auto', minHeight: 84, borderRadius: 14, objectFit: 'cover', flex: 'none' }} />
                <div className="grow" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
                    <b style={{ fontSize: 14.5, lineHeight: 1.15 }}>{c.title}</b>
                    {full ? <Pill tone="muted">{waiting ? 'Waitlist' : 'Penuh'}</Pill> : <Pill tone={left <= 3 ? 'warn' : 'ok'}>Sisa {left}</Pill>}
                  </div>
                  <span className="mut" style={{ fontSize: 12 }}>{coach.name.split(' ')[0]} · {c.schedule} · {c.level}</span>
                  <GrowBar value={c.taken / c.seats} color={full ? '#57524D' : '#C94417'} label={`${c.taken} dari ${c.seats} kursi terisi`} />
                  <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{rp(c.price)}</span>
                </div>
              </Go>
            );
            if (!full) return <div key={c.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>{card}</div>;
            return (
              <SwipeRow
                key={c.id}
                className="card"
                style={{ padding: 0 }}
                left={{ label: 'Lihat', icon: 'chevron', tone: 'ink', onAction: () => router.push(detail('class', c.id), { transitionTypes: ['nav-forward'] }) }}
                right={{ label: waiting ? 'Keluar' : 'Waitlist', icon: 'calendar', tone: waiting ? 'danger' : 'warn', onAction: () => setSheetId(c.id) }}
              >
                {card}
                <div className="row" style={{ padding: '0 10px 10px', gap: 8 }}>
                  <span className="mut grow" style={{ fontSize: 12 }}>{waiting ? 'Kamu di waitlist. Kami kabari saat ada kursi.' : 'Kelas penuh. Masuk waitlist, bayar nanti.'}</span>
                  <button type="button" className={'chip' + (waiting ? '' : ' on')} onClick={() => setSheetId(c.id)} aria-pressed={waiting}>
                    {waiting ? 'Keluar waitlist' : 'Masuk waitlist'}
                  </button>
                </div>
              </SwipeRow>
            );
          })}
          <SwipeHint text="Geser kelas penuh: kanan lihat kelas, kiri atur waitlist" />
        </>
      )}

      <SectionHead label={<span id="waitlist" style={{ scrollMarginTop: 80 }}>Waitlist kamu</span>} />
      {waitlisted.length === 0 ? (
        <button type="button" className="card row" onClick={showKelas} style={{ padding: '12px 14px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', color: '#111' }}>
          <span className="grow mut" style={{ fontSize: 13 }}>Belum ada waitlist. Buka tab Kelas lalu pilih kelas yang penuh.</span>
          <Icon name="chevron" size={18} />
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {waitlisted.map((c) => (
            <SwipeRow key={c.id} className="card" style={{ padding: 0 }} right={{ label: 'Keluar', icon: 'logout', tone: 'danger', onAction: () => setSheetId(c.id) }}>
              <Go href={detail('class', c.id)} className="row" style={{ padding: '12px 14px' }}>
                <Avatar src={PEOPLE[c.coach as CoachKey].photo} alt="" size={36} />
                <div className="grow">
                  <b style={{ fontSize: 14 }}>{c.title}</b>
                  <div className="mut" style={{ fontSize: 12 }}>{c.schedule} · {c.venue}</div>
                </div>
                <Pill tone="warn">Antre</Pill>
              </Go>
            </SwipeRow>
          ))}
          <SwipeHint text="Geser ke kiri untuk keluar dari waitlist" />
        </div>
      )}

      <SectionHead label="Cara ikut kelas" />
      <div className="grid3">
        {HOW.map(([t, d, href], i) => {
          const inner = (
            <>
              <span className="num" style={{ width: 24, height: 24, borderRadius: '50%', background: '#111', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>{i + 1}</span>
              <b style={{ fontSize: 13, lineHeight: 1.15 }}>{t}</b>
              <span className="mut" style={{ fontSize: 11.5, lineHeight: 1.3 }}>{d}</span>
            </>
          );
          const style = { padding: 12, display: 'flex', flexDirection: 'column' as const, gap: 6, textAlign: 'left' as const };
          return href.startsWith('#')
            ? <button key={t} type="button" className="card" onClick={showKelas} style={{ ...style, cursor: 'pointer', fontFamily: 'inherit', color: '#111' }}>{inner}</button>
            : <Go key={t} href={href} className="card" style={style}>{inner}</Go>;
        })}
      </div>

      {sheetClass && (
        <Sheet
          open
          onClose={() => setSheetId(null)}
          title={sheetWaiting ? 'Keluar dari waitlist?' : 'Masuk waitlist?'}
          actions={<>
            <button
              type="button"
              className={'btn center' + (sheetWaiting ? ' ink-btn' : '')}
              onClick={() => {
                if (sheetWaiting) actions.leaveWaitlist(sheetClass.id);
                else actions.joinWaitlist(sheetClass.id, sheetClass.title);
                setSheetId(null);
              }}
            >
              {sheetWaiting ? 'Ya, keluar waitlist' : 'Masuk waitlist'}
            </button>
            <button type="button" className="btn center" style={{ background: 'rgba(17,17,17,0.08)', color: '#111' }} onClick={() => setSheetId(null)}>Batal</button>
          </>}
        >
          <KV k="Kelas" v={<Go href={detail('class', sheetClass.id)}>{sheetClass.title} ↗</Go>} />
          <KV k="Coach" v={<Go href={detail('coach', sheetClass.coach)}>{PEOPLE[sheetClass.coach as CoachKey].name} ↗</Go>} />
          <KV k="Jadwal" v={sheetClass.schedule} />
          <KV k="Biaya bila dapat kursi" v={rp(sheetClass.price)} strong />
          <div className="divider" />
          <p className="mut" style={{ fontSize: 13, lineHeight: 1.45 }}>
            {sheetWaiting
              ? 'Tempat kamu di antrean hilang. Kalau mau ikut lagi, kamu masuk di urutan paling belakang.'
              : 'Belum ada pembayaran sekarang. Saat ada kursi kosong, wali mendapat notifikasi dan punya 24 jam untuk membayar di menu Kelas.'}
          </p>
        </Sheet>
      )}
    </Screen>
  );
}
