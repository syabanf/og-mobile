'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { COLLS, fieldOf } from '@/lib/collections';
import { rowHref } from '@/lib/format';
import type { Data, Row } from '@/lib/types';
import { Avatar, Cell } from './ui';

const RIGHT = ['number', 'money', 'xp'];

export function Table({ coll, rows, data, all, columns = COLLS[coll].columns, sort, onSort, pick }: {
  coll: string; rows: Row[]; data: Data; all: Data; columns?: string[]; sort?: string; onSort?: (key: string) => void; pick?: (r: Row) => ReactNode;
}) {
  const fields = columns.map((k) => fieldOf(coll, k)!);
  const sorted = sort?.replace('-', '');
  return (
    <div className="table">
      <table className="cards">
        <thead>
          <tr>
            {pick && <th><span className="sr">Pilih</span></th>}
            {fields.map((f) => (
              <th key={f.key} className={RIGHT.includes(f.type ?? '') ? 'r' : ''} aria-sort={sorted === f.key ? (sort!.startsWith('-') ? 'descending' : 'ascending') : undefined}>
                {onSort ? <button type="button" onClick={() => onSort(f.key)}>{f.label}{sorted === f.key ? (sort!.startsWith('-') ? ' ↓' : ' ↑') : ''}</button> : f.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {pick && <td className="pick">{pick(r)}</td>}
              {fields.map((f, i) => i === 0 ? (
                <td key={f.key} className="main"><span className="row" style={{ gap: 10 }}>{(coll === 'players' || coll === 'coaches') && <Avatar row={r} size={34} />}<Link className="t" href={rowHref(coll, r.id)}>{f.ref || f.calc ? COLLS[coll].label(r, all) : String(r[f.key] ?? '–')}</Link></span></td>
              ) : (
                <td key={f.key} data-l={f.label} className={RIGHT.includes(f.type ?? '') ? 'r' : ''}><Cell f={f} row={r} data={data} all={all} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
