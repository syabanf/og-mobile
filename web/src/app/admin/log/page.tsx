'use client';

import { useState } from 'react';
import { BackLink, CountUp, Go, Icon, Screen } from '@/components/ui';
import { useStore, type Role } from '@/lib/store';
import { activityHref, ROLE_LABEL, SectionHead } from '../_parts';

export default function AdminLog() {
  const { state } = useStore();
  const [role, setRole] = useState<Role | null>(null);
  const roles = [...new Set(state.activity.map((a) => a.role))];
  const rows = state.activity.filter((a) => !role || a.role === role);

  return (
    <Screen role="admin" tab="/admin">
      <div className="row"><BackLink href="/admin" /><div className="grow"><span className="lbl">{state.activity.length} catatan</span><h1 className="h1" style={{ fontSize: 28 }}>Log aktivitas</h1></div></div>

      <div className="ink" style={{ fontSize: 13, lineHeight: 1.45, color: '#D9D3CC', padding: 14 }}>
        Setiap aksi lintas peran tercatat di sini: pendaftaran pemain, izin wali, absensi coach, penukaran di tenant dan keputusan admin. Log tidak bisa diubah atau dihapus.
      </div>

      <div className="grid3">
        {roles.map((r) => {
          const n = state.activity.filter((x) => x.role === r).length;
          return (
            <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(role === r ? null : r)} className="card" style={{ padding: 12, textAlign: 'left', fontFamily: 'inherit', cursor: 'pointer', color: role === r ? '#ffffff' : '#111111', background: role === r ? '#111111' : undefined }}>
              <span className="num" style={{ display: 'block', fontSize: 22, fontWeight: 600 }}><CountUp value={n} /></span>
              <span style={{ fontSize: 12, fontWeight: 600, opacity: 0.8 }}>{ROLE_LABEL[r]}</span>
            </button>
          );
        })}
      </div>

      <div className="hscroll" role="group" aria-label="Filter peran">
        <button type="button" className={'chip' + (!role ? ' on' : '')} aria-pressed={!role} onClick={() => setRole(null)}>Semua</button>
        {roles.map((r) => (
          <button key={r} type="button" className={'chip' + (role === r ? ' on' : '')} aria-pressed={role === r} onClick={() => setRole(r)}>{ROLE_LABEL[r]}</button>
        ))}
      </div>

      <SectionHead lbl={`${rows.length} aktivitas`} />
      <ol className="card" style={{ listStyle: 'none', margin: 0, padding: '4px 16px' }}>
        {rows.map((a, i) => (
          <li key={a.at + a.text + i} style={{ borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <Go href={activityHref(state, a)} className="row" style={{ padding: '11px 0' }}>
              <span className="grow">
                <span style={{ display: 'block', fontSize: 14, lineHeight: 1.35 }}>{a.text}</span>
                <span className="mut" style={{ fontSize: 12 }}><b>{ROLE_LABEL[a.role]}</b> · <span className="num">{a.at}</span></span>
              </span>
              <Icon name="chevron" size={16} />
            </Go>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
