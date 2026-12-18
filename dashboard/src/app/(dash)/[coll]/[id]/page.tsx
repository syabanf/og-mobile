'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ActionDialog, DeleteDialog, RecordForm } from '@/components/forms';
import { Insight } from '@/components/Insight';
import { NoAccess, TestMode } from '@/components/notices';
import { Table } from '@/components/Table';
import { Avatar, Card, Cell, Tag } from '@/components/ui';
import { canEdit } from '@/lib/access';
import { COLLS, relatedTo, type Action } from '@/lib/collections';
import { find, listHref } from '@/lib/format';
import { useStore } from '@/lib/store';
import { text } from '@/lib/types';

const SHOWN = 6;

export default function DetailPage() {
  const params = useParams<{ coll: string; id: string }>();
  const { state, data, all, role } = useStore();
  const [open, setOpen] = useState<'' | 'edit' | 'delete' | Action>('');
  const [toast, setToast] = useState('');
  const coll = params.coll;
  const id = decodeURIComponent(params.id);
  const def = COLLS[coll];
  const row = def && find(data, coll, id);
  if (!row) return <NoAccess />;

  const edit = canEdit(role, coll);
  const actions = edit ? (def.actions ?? []).filter((a) => a.when(row) && (!a.roles || a.roles.includes(role))) : [];
  const blocked = actions.map((a) => a.blocked?.(row, all)).filter(Boolean);
  const related = relatedTo(coll, id, data).filter((r) => r.rows.length || canEdit(role, r.coll));
  const log = state.log.filter((l) => l.coll === coll && l.row === id);
  const close = () => setOpen('');

  return (
    <div className="stack">
      <div className="card stack">
        <div className="row wrap">
          {(coll === 'players' || coll === 'coaches') && <Avatar row={row} size={72} />}
          <div className="grow" style={{ minWidth: 240 }}>
            <Link href={`/${coll}`} className="lbl">{def.title}</Link>
            <h1 style={{ margin: '4px 0 8px' }}>{def.label(row, all)}</h1>
            <span className="row wrap" style={{ gap: 8 }}>{row.status !== undefined && <Tag>{text(row.status)}</Tag>}<span className="num mut sm">{row.id}</span></span>
          </div>
          <div className="row wrap acts" style={{ gap: 8 }}>
            {actions.map((a) => <button key={a.label} type="button" className={`btn ${a.tone ?? ''}`} disabled={!!a.blocked?.(row, all)} onClick={() => setOpen(a)}>{a.label}</button>)}
            {edit && !def.noCreate && <><button type="button" className="btn" onClick={() => setOpen('edit')}>Ubah</button><button type="button" className="btn danger" onClick={() => setOpen('delete')}>Hapus</button></>}
          </div>
        </div>
        {blocked.map((why) => <p key={text(why)} className="alert">{why}</p>)}
      </div>
      <TestMode coll={coll} />
      <Insight coll={coll} row={row} />
      <Card title="Data">
        <dl className="kv">
          {def.fields.filter((f) => f.key !== 'status').map((f) => <div key={f.key} className={f.type === 'area' ? 'wide' : ''}><dt>{f.label}</dt><dd><Cell f={f} row={row} data={data} all={all} /></dd></div>)}
        </dl>
      </Card>
      {related.map((r) => {
        const columns = COLLS[r.coll].columns.filter((c) => c !== r.key);
        const add = canEdit(role, r.coll) && !COLLS[r.coll].noCreate;
        return (
          <Card key={r.coll + r.key} title={`${r.title} (${r.rows.length})`} more={r.rows.length > SHOWN ? { href: listHref(r.coll, { [r.key]: id }), label: `Lihat semua ${r.rows.length}` } : undefined}>
            {r.rows.length ? <Table coll={r.coll} rows={r.rows.slice(0, SHOWN)} data={data} all={all} columns={columns} /> : <p className="mut">Belum ada {COLLS[r.coll].one}.</p>}
            {add && <Link className="more" style={{ display: 'inline-block', marginTop: 10 }} href={listHref(r.coll, { [r.key]: id, tambah: '1' })}>Tambah {COLLS[r.coll].one}</Link>}
          </Card>
        );
      })}
      <Card title="Riwayat perubahan" more={log.length ? { href: '/log', label: 'Buka log' } : undefined}>
        {log.length ? log.map((l, i) => <div key={i} className="item"><span className="grow">{l.text}</span><span className="num mut sm">{l.at.slice(5)}</span></div>) : <p className="mut">Belum ada perubahan sejak data ini dibuat.</p>}
      </Card>
      {open === 'edit' && <RecordForm coll={coll} row={row} onClose={close} />}
      {open === 'delete' && <DeleteDialog coll={coll} row={row} onClose={close} />}
      {typeof open === 'object' && <ActionDialog coll={coll} action={open} rows={[row]} onClose={close} onDone={(t) => { close(); setToast(t); }} />}
      {toast && <div className="toast" role="status" onAnimationEnd={() => setToast('')} style={{ animation: 'toast 4s both' }}>{toast}</div>}
    </div>
  );
}
