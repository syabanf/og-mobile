'use client';

import { NoAccess } from '@/components/notices';
import { Card } from '@/components/ui';
import { daysTo, tgl } from '@/lib/format';
import { GATES, PAID, gateDone } from '@/lib/gates';
import { canOpen } from '@/lib/nav';
import { update, useStore } from '@/lib/store';

export default function Release() {
  const { state, role } = useStore();
  if (!canOpen(role, '/rilis')) return <NoAccess />;
  const g2 = GATES.find((g) => g.id === 'G2')!;
  const open = g2.items.length - gateDone(state.gates, 'G2');
  return (
    <div className="stack">
      <div><h1>Rilis & gate</h1><p className="mut" style={{ marginTop: 6 }}>Syarat tiap gate dari PRD R2. Pendaftaran gratis dan fitur berbayar dibuka terpisah.</p></div>
      <div className="grid">
        {GATES.map((g) => {
          const done = gateDone(state.gates, g.id);
          const left = daysTo(g.date);
          const complete = done === g.items.length;
          return (
            <section key={g.id} id={g.id} className="card c6">
              <div className="head"><h2>{g.id} · {g.title}</h2><span className={`tag ${complete ? 'ok' : left < 14 ? 'warn' : 'off'}`}>{complete ? 'Lengkap' : left < 0 ? `Lewat ${-left} hari` : `${left} hari lagi`}</span></div>
              <p className="mut sm" style={{ marginBottom: 8 }}>Target {tgl(g.date)}. <span className="num">{done}/{g.items.length}</span> syarat terpenuhi.</p>
              {g.items.map((item, i) => {
                const key = `${g.id}:${i}`;
                return <label key={key} className="item" style={{ cursor: 'pointer' }}><input type="checkbox" checked={!!state.gates[key]} onChange={(e) => { const on = e.target.checked; update((d) => { d.gates[key] = on; if (g.id === 'G2' && !on) d.paid = {}; return `${g.id}, "${item}" ${on ? 'ditandai terpenuhi' : 'dibatalkan'}.`; }); }} /><span className="grow">{item}</span></label>;
              })}
            </section>
          );
        })}
      </div>
      <div id="berbayar" />
      <Card title="Fitur berbayar">
        <p className={open ? 'alert' : 'mut'}>{open ? `${open} syarat G2 belum terpenuhi. Fitur berbayar tetap mati.` : role === 'finance' ? 'Syarat G2 lengkap. Finance bisa menyalakan fitur.' : 'Syarat G2 lengkap. Hanya Finance yang bisa menyalakan fitur.'}</p>
        {Object.entries(PAID).map(([key, f]) => (
          <div key={key} className="item" style={{ paddingTop: 14 }}>
            <span className="grow"><b style={{ display: 'block' }}>{f.title}</b><span className="mut sm">{f.note}</span></span>
            <span className={`tag ${state.paid[key] ? 'ok' : 'off'}`}>{state.paid[key] ? 'Menyala' : 'Mode uji'}</span>
            <button type="button" className={`btn ${state.paid[key] ? '' : 'accent'}`} disabled={role !== 'finance' || (open > 0 && !state.paid[key])} onClick={() => update((d) => { d.paid[key] = !d.paid[key]; return `${f.title} ${d.paid[key] ? 'dinyalakan' : 'dimatikan'}.`; })}>{state.paid[key] ? 'Matikan' : 'Nyalakan'}</button>
          </div>
        ))}
      </Card>
    </div>
  );
}
