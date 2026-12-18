'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Card, Empty } from '@/components/ui';
import { ROLES } from '@/lib/access';
import { COLLS } from '@/lib/collections';
import { find, rowHref } from '@/lib/format';
import { useStore } from '@/lib/store';

const STEP = 40;

export default function LogPage() {
  const { state, data, role } = useStore();
  const [q, setQ] = useState('');
  const [coll, setColl] = useState('');
  const [limit, setLimit] = useState(STEP);
  const mine = state.log.filter((l) => role === 'admin' || (l.coll ? l.row && find(data, l.coll, l.row) : l.role === role));
  const list = mine.filter((l) => (!coll || l.coll === coll) && l.text.toLowerCase().includes(q.toLowerCase()));
  const modules = [...new Set(mine.flatMap((l) => l.coll ?? []))];
  return (
    <div className="stack">
      <div><h1>Log aktivitas</h1><p className="mut" style={{ marginTop: 6 }}>Setiap perubahan data tercatat dengan peran dan waktunya. Baris log tidak bisa diubah dari dashboard.</p></div>
      <Card>
        <div className="row wrap" style={{ marginBottom: 14 }}>
          <input className="in slim" type="search" placeholder="Cari di log" aria-label="Cari di log" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="in slim" aria-label="Modul" value={coll} onChange={(e) => setColl(e.target.value)}><option value="">Modul: semua</option>{modules.map((c) => <option key={c} value={c}>{COLLS[c].title}</option>)}</select>
          <span className="mut sm">{list.length} catatan</span>
        </div>
        {list.slice(0, limit).map((l, i) => {
          const body = <><span className="grow">{l.text}<span className="mut sm" style={{ display: 'block' }}>{ROLES[l.role].label}{l.coll && ` · ${COLLS[l.coll].title}`}</span></span><span className="num mut sm">{l.at}</span></>;
          return l.coll && l.row && find(data, l.coll, l.row) ? <Link key={i} className="item" href={rowHref(l.coll, l.row)}>{body}</Link> : <div key={i} className="item">{body}</div>;
        })}
        {!list.length && <Empty title="Belum ada catatan yang cocok" />}
        {list.length > limit && <button type="button" className="btn" style={{ marginTop: 14 }} onClick={() => setLimit(limit + STEP)}>Muat lagi</button>}
      </Card>
    </div>
  );
}
