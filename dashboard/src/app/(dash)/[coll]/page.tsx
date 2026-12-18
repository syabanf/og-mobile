'use client';

import { useParams, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ActionDialog, RecordForm } from '@/components/forms';
import { NoAccess, TestMode } from '@/components/notices';
import { Table } from '@/components/Table';
import { Empty } from '@/components/ui';
import { canEdit } from '@/lib/access';
import { COLLS, fieldOf, rawOf, show, type Action } from '@/lib/collections';
import { download } from '@/lib/csv';
import { rowsOf } from '@/lib/format';
import { useStore } from '@/lib/store';
import { text, type Row } from '@/lib/types';

const PER_PAGE = 20;
const RESERVED = ['q', 'urut', 'hal', 'tambah'];

export default function ListPage() {
  const { coll } = useParams<{ coll: string }>();
  const params = useSearchParams();
  const { data, all, role } = useStore();
  const [creating, setCreating] = useState(params.has('tambah'));
  const [picked, setPicked] = useState<string[]>([]);
  const [action, setAction] = useState<Action | null>(null);
  const [toast, setToast] = useState('');
  const def = COLLS[coll];
  if (!def || !data[coll]) return <NoAccess />;

  /** Filter disimpan di alamat halaman, jadi tombol kembali memulihkannya. */
  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'hal') next.delete('hal');
    next.delete('tambah');
    setPicked([]);
    window.history.replaceState(null, '', `/${coll}${next.size ? '?' + next : ''}`);
  }
  const edit = canEdit(role, coll);
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const sort = params.get('urut') ?? '';
  const exact = [...params].filter(([k]) => !RESERVED.includes(k) && k !== 'status' && fieldOf(coll, k));
  const rows = rowsOf(data, coll);
  const matches = (r: Row, key: string, value: string) => value.split(',').includes(text(rawOf(fieldOf(coll, key)!, r, all)));
  const base = rows.filter((r) =>
    exact.every(([k, v]) => matches(r, k, v)) && (!q || def.fields.some((f) => show(f, r, all).toLowerCase().includes(q.toLowerCase()))));
  let list = status ? base.filter((r) => matches(r, 'status', status)) : base;
  const sortField = fieldOf(coll, sort.replace('-', ''));
  if (sortField) {
    const dir = sort.startsWith('-') ? -1 : 1;
    const key = (r: Row) => (sortField.ref ? show(sortField, r, all) : rawOf(sortField, r, all) ?? '');
    list = list.toSorted((a, b) => { const [x, y] = [key(a), key(b)]; return dir * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id')); });
  }
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.get('hal')) || 1));
  const visible = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const states = fieldOf(coll, 'status')?.options ?? [];
  const bulk = edit ? (def.actions ?? []).filter((a) => a.bulk && (!a.roles || a.roles.includes(role))) : [];
  const canPick = (r: Row) => bulk.some((a) => a.when(r));
  const chosen = list.filter((r) => picked.includes(r.id));
  const pageIds = visible.filter(canPick).map((r) => r.id);
  const filters = (def.filters ?? []).map((k) => fieldOf(coll, k)!);
  const extra = exact.filter(([k]) => !def.filters?.includes(k));
  const preset = Object.fromEntries(exact);

  return (
    <div className="stack">
      <div className="row wrap" style={{ alignItems: 'flex-end' }}>
        <div className="grow" style={{ minWidth: 260 }}><h1>{def.title}</h1><p className="mut" style={{ marginTop: 6 }}>{def.intro}</p></div>
        <button type="button" className="btn" disabled={!list.length} onClick={() => { download(coll, list, all); setToast(`${list.length} baris diunduh sebagai CSV`); }}>Unduh CSV</button>
        {edit && !def.noCreate && <button type="button" className="btn accent" onClick={() => setCreating(true)}>Tambah {def.one}</button>}
      </div>
      <TestMode coll={coll} />
      {states.length > 0 && (
        <div className="pills" role="group" aria-label="Filter status">
          <button type="button" className={`pill ${status ? '' : 'on'}`} aria-pressed={!status} onClick={() => setParam('status', '')}>Semua <span className="num">{base.length}</span></button>
          {states.map((s) => <button key={s} type="button" className={`pill ${status === s ? 'on' : ''}`} aria-pressed={status === s} onClick={() => setParam('status', status === s ? '' : s)}>{s} <span className="num">{base.filter((r) => r.status === s).length}</span></button>)}
        </div>
      )}
      <section className="card">
        <div className="row wrap filters" style={{ marginBottom: 16, gap: 8 }}>
          <input className="in slim" style={{ maxWidth: 280, flex: '1 1 200px' }} type="search" value={q} onChange={(e) => setParam('q', e.target.value)} placeholder={`Cari ${def.one}`} aria-label={`Cari ${def.one}`} />
          {filters.map((f) => {
            const values = [...new Set(rows.map((r) => text(rawOf(f, r, all))))].filter(Boolean);
            const named = values.map((v) => [v, show(f, rows.find((r) => text(rawOf(f, r, all)) === v)!, all)]).sort((a, b) => a[1].localeCompare(b[1], 'id', { numeric: true }));
            return <select key={f.key} className="in slim" aria-label={f.label} value={params.get(f.key) ?? ''} onChange={(e) => setParam(f.key, e.target.value)}><option value="">{f.label}: semua</option>{named.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
          })}
          {extra.map(([k, v]) => { const f = fieldOf(coll, k)!; const sample = rows.find((r) => text(rawOf(f, r, all)) === v); return <button key={k} type="button" className="pill on" aria-label={`Hapus filter ${f.label}`} onClick={() => setParam(k, '')}>{f.label}: {sample ? show(f, sample, all) : v} ×</button>; })}
          {(q || status || exact.length > 0) && <button type="button" className="more" onClick={() => { setPicked([]); window.history.replaceState(null, '', `/${coll}`); }}>Hapus filter</button>}
        </div>
        {visible.length ? (
          <>
            {pageIds.length > 0 && <label className="row sm" style={{ marginBottom: 10 }}><input type="checkbox" checked={pageIds.every((id) => picked.includes(id))} onChange={(e) => setPicked(e.target.checked ? [...new Set([...picked, ...pageIds])] : picked.filter((id) => !pageIds.includes(id)))} />Pilih semua yang bisa diproses di halaman ini ({pageIds.length})</label>}
            <Table coll={coll} rows={visible} data={data} all={all} sort={sort} onSort={(k) => setParam('urut', sort === k ? `-${k}` : sort === `-${k}` ? '' : k)}
              pick={bulk.length ? (r) => canPick(r) ? <label><input type="checkbox" aria-label={`Pilih ${def.label(r, all)}`} checked={picked.includes(r.id)} onChange={() => setPicked(picked.includes(r.id) ? picked.filter((x) => x !== r.id) : [...picked, r.id])} /></label> : null : undefined} />
            <div className="row" style={{ marginTop: 14 }}>
              <span className="mut sm grow">{(page - 1) * PER_PAGE + 1} sampai {(page - 1) * PER_PAGE + visible.length} dari {list.length}</span>
              {pages > 1 && <><button type="button" className="btn" disabled={page === 1} onClick={() => setParam('hal', String(page - 1))}>Sebelumnya</button><button type="button" className="btn" disabled={page === pages} onClick={() => setParam('hal', String(page + 1))}>Berikutnya</button></>}
            </div>
          </>
        ) : (
          <Empty title={rows.length ? 'Tidak ada yang cocok dengan filter ini' : `Belum ada ${def.one}`}>
            {rows.length ? <button type="button" className="btn" onClick={() => window.history.replaceState(null, '', `/${coll}`)}>Hapus filter</button> : edit && !def.noCreate && <button type="button" className="btn accent" onClick={() => setCreating(true)}>Tambah {def.one}</button>}
          </Empty>
        )}
      </section>
      {chosen.length > 0 && (
        <div className="bulk"><b className="grow">{chosen.length} dipilih</b>
          {bulk.filter((a) => chosen.some((r) => a.when(r))).map((a) => <button key={a.label} type="button" className={`btn ${a.tone ?? ''}`} style={a.tone ? undefined : { color: '#111' }} onClick={() => setAction(a)}>{a.label}</button>)}
          <button type="button" className="btn dark" onClick={() => setPicked([])}>Batal pilih</button>
        </div>
      )}
      {creating && <RecordForm coll={coll} preset={preset} onClose={() => { setCreating(false); if (params.has('tambah')) setParam('tambah', ''); }} />}
      {action && <ActionDialog coll={coll} action={action} rows={chosen} onClose={() => setAction(null)} onDone={(t) => { setAction(null); setPicked([]); setToast(t); }} />}
      {toast && <div className="toast" role="status" onAnimationEnd={() => setToast('')} style={{ animation: 'toast 4s both' }}>{toast}</div>}
    </div>
  );
}
