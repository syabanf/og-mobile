'use client';

import { useState } from 'react';
import { Avatar, BackLink, Go, Icon, Pill, Screen } from '@/components/ui';
import { GAMES, PEOPLE, detail } from '@/lib/data';
import { rakaAttendance, useActions, useStore, type Attendance } from '@/lib/store';
import { GAME_BOX, gameHref } from '../_data';
import { Bar, Photo, SectionHead } from '../_parts';

const TONE: Record<Attendance, 'ok' | 'warn' | 'muted'> = { Hadir: 'ok', Izin: 'muted', Absen: 'warn' };

const FB_KEYS = ['Shooting', 'Defense', 'Komunikasi'] as const;

export default function PlayerRiwayat() {
  const { state } = useStore();
  const actions = useActions();
  const saved = (state.items.playerSaved ?? []).find((x) => x.game === 'g4');
  const [tab, setTab] = useState<'Laga' | 'Training'>('Laga');
  const isGame = tab === 'Laga';
  const [wl, setWl] = useState<'Semua' | 'Menang' | 'Kalah'>('Semua');
  const games = GAMES.filter((g) => wl === 'Semua' || (g.wl === 'M') === (wl === 'Menang'));
  const gameMonths = (['Des', 'Nov'] as const).map((m) => [m === 'Des' ? 'Desember' : 'November', games.filter((g) => g.meta.includes(m))] as const).filter(([, l]) => l.length);
  const att = rakaAttendance(state);
  const hours = (16.5 + (att.total - 11) * 1.5).toLocaleString('id-ID');
  const summary = isGame
    ? [{ k: 'menang', v: '3', href: '/player/klasemen' }, { k: 'kalah', v: '1', href: detail('game', 'g3') }, { k: 'poin total', v: '49', href: '/player/statistik/poin' }]
    : [{ k: 'sesi hadir', v: String(att.present), href: detail('training', 0) }, { k: 'izin / absen', v: String(att.total - att.present), href: '/player/jadwal' }, { k: 'jam latihan', v: hours, href: '/player/statistik/atletik' }];

  const decHadir = state.training.filter((t) => t.status === 'Hadir' && t.meta.includes('Des')).length;
  const months = [
    { m: 'Nov', laga: 2, poin: 24, sesi: 7 },
    { m: 'Des', laga: 2, poin: 25, sesi: decHadir }
  ];
  const metrics = [
    { k: 'Laga', key: 'laga', max: 4, href: '/player/klasemen' },
    { k: 'Poin', key: 'poin', max: 30, href: '/player/statistik/poin' },
    { k: 'Sesi hadir', key: 'sesi', max: 8, href: '/player/jadwal' }
  ] as const;
  const toggleSave = () => {
    if (saved) actions.removeItem('playerSaved', saved.id, 'player', 'Highlight Laga 4');
    else actions.addItem('playerSaved', { game: 'g4', title: 'Highlight Laga 4 vs Rajawali Utara' }, 'player', 'Highlight Laga 4');
  };

  return (
    <Screen role="player" tab="/player/statistik">
      <div className="row">
        <BackLink href="/player/statistik" label="Kembali ke statistik" />
        <div><span className="lbl">Musim perdana</span><h1 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1, textTransform: 'uppercase' }}>Riwayat</h1></div>
      </div>

      <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        {(['Laga', 'Training'] as const).map((t) => (
          <button key={t} type="button" className={t === tab ? 'on' : ''} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div className="ink grid3" style={{ padding: '14px 18px' }}>
        {summary.map((m) => (
          <Go key={m.k} href={m.href}><div className="num" style={{ fontSize: 22, fontWeight: 600 }}>{m.v}</div><div className="mut" style={{ fontSize: 12 }}>{m.k} ↗</div></Go>
        ))}
      </div>

      {isGame && (
        <div className="row" style={{ gap: 6 }}>
          {(['Semua', 'Menang', 'Kalah'] as const).map((f) => (
            <button key={f} type="button" className={'chip' + (f === wl ? ' on' : '')} aria-pressed={f === wl} onClick={() => setWl(f)}>
              {f} · {f === 'Semua' ? GAMES.length : GAMES.filter((g) => (g.wl === 'M') === (f === 'Menang')).length}
            </button>
          ))}
        </div>
      )}
      {isGame
        ? gameMonths.length ? gameMonths.map(([month, list]) => (
          <section key={month} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 className="lbl">{month} 2026 · {list.length} laga</h2>
            {list.map((g) => {
              const box = GAME_BOX[g.id];
              return (
                <Go key={g.id} href={detail('game', g.id)} className="card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="row">
                    <span className="num" aria-label={g.wl === 'M' ? 'Menang' : 'Kalah'} style={{ width: 30, height: 30, borderRadius: 9, background: g.wl === 'M' ? '#E3F1E7' : '#FBE3D8', color: g.wl === 'M' ? '#1E6B3A' : '#8E2F0C', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{g.wl}</span>
                    <div className="grow" style={{ minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600 }}>{g.vs}</div><div className="mut" style={{ fontSize: 12 }}>{g.meta}</div></div>
                    <div className="num" style={{ fontSize: 15, fontWeight: 600 }}>{g.score}</div>
                  </div>
                  {box && (
                    <div className="num" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 4, textAlign: 'center', background: 'rgba(17,17,17,0.04)', borderRadius: 12, padding: '6px 4px' }}>
                      {[['MIN', box.min], ['PTS', box.pts], ['REB', box.reb], ['AST', box.ast], ['STL', box.stl], ['FG', box.fg]].map(([k, v]) => (
                        <div key={k}><div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div><div className="mut" style={{ fontSize: 9.5, fontWeight: 600 }}>{k}</div></div>
                      ))}
                    </div>
                  )}
                </Go>
              );
            })}
          </section>
        )) : <p className="card mut" style={{ fontSize: 13 }}>Belum ada laga {wl.toLowerCase()} musim ini.</p>
        : state.training.map((x, i) => (
          <Go key={i + x.meta} href={detail('training', i)} className="card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{x.title}</span><Pill tone={TONE[x.status]}>{x.status}</Pill>
            </div>
            <div className="mut" style={{ fontSize: 12 }}>{x.meta}</div>
            <div style={{ fontSize: 12.5, lineHeight: 1.35 }}>{x.note}</div>
          </Go>
        ))}
      <SectionHead label="Highlight laga" />
      <div className="ink" style={{ padding: 0, overflow: 'hidden' }}>
        <Go href={detail('game', 'g4')} style={{ display: 'block' }}>
          <Photo src="/img/game.jpg" alt="Laga 4 Garuda Muda BC melawan Rajawali Utara" height={170} position="center 35%">
            <span className="pill" style={{ alignSelf: 'flex-start', background: '#C94417', color: '#fff' }}>MVP · Laga 4</span>
            <span style={{ fontSize: 20, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1.05 }}>Garuda Muda 68–61 Rajawali Utara ↗</span>
          </Photo>
          <div className="grid4" style={{ textAlign: 'center', padding: '12px 16px 0' }}>
            {[['16', 'PTS'], ['7', 'AST'], ['4', 'REB'], ['3', 'STL']].map(([v, k]) => (
              <div key={k}><div className="num" style={{ fontSize: 20, fontWeight: 600 }}>{v}</div><div className="mut" style={{ fontSize: 11, fontWeight: 600 }}>{k}</div></div>
            ))}
          </div>
        </Go>
        <div style={{ padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <Go href={detail('game', 'g4')} className="btn center" style={{ flex: 1, height: 40, fontSize: 12 }}>Box score Laga 4</Go>
            <button type="button" aria-pressed={!!saved} aria-label={saved ? 'Hapus dari simpanan' : 'Simpan highlight'} className={'chip icon-btn' + (saved ? ' on' : '')} style={{ width: 40, height: 40, background: saved ? '#C94417' : 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }} onClick={toggleSave}>
              <Icon name="star" size={18} />
            </button>
          </div>
        </div>
      </div>

      <SectionHead label="Ringkasan bulanan" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {metrics.map((x) => (
          <Go key={x.key} href={x.href} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <b style={{ fontSize: 13 }}>{x.k} ↗</b>
            {months.map((mo, i) => (
              <div key={mo.m} className="row" style={{ gap: 10 }}>
                <span className="mut" style={{ width: 28, fontSize: 12, fontWeight: 600 }}>{mo.m}</span>
                <div className="grow"><Bar value={mo[x.key] / x.max} color={i ? '#C94417' : '#111'} label={`${x.k} ${mo.m} ${mo[x.key]}`} /></div>
                <span className="num" style={{ width: 24, textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{mo[x.key]}</span>
              </div>
            ))}
          </Go>
        ))}
        <div className="mut" style={{ fontSize: 12 }}>Desember dihitung sampai hari ini, Jum 11 Des.</div>
      </div>

      <SectionHead label="Catatan coach" more="COACH DIMAS ↗" href={detail('coach', 'dimas')} />
      {state.feedback.map((f) => (
        <Go key={f.game + f.sentAt} href={gameHref(f.game)} className="card" style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row" style={{ gap: 10 }}>
            <Avatar src={PEOPLE.dimas.photo} alt={'Coach ' + PEOPLE.dimas.name} size={32} />
            <div className="grow"><div style={{ fontSize: 14, fontWeight: 600 }}>{f.game}</div><div className="mut" style={{ fontSize: 12 }}>Coach Dimas · {f.sentAt}</div></div>
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.4 }}>{f.note}</div>
          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {FB_KEYS.map((k, i) => <span key={k} className="pill" style={{ background: 'rgba(17,17,17,0.06)' }}>{k} <b className="num">{f.scores[i]}/5</b></span>)}
          </div>
        </Go>
      ))}
    </Screen>
  );
}
