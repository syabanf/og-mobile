'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { COLLS, relatedTo, type Action, type Field } from '@/lib/collections';
import { goBack, rowHref, rowsOf } from '@/lib/format';
import { newId, update, useStore } from '@/lib/store';
import { text, type Row } from '@/lib/types';
import { Dialog } from './ui';

const NUMERIC = ['number', 'money', 'xp'];

/** Halaman tambah dan ubah, dibangun dari definisi field koleksi. */
export function RecordForm({ coll, row, preset }: { coll: string; row?: Row; preset?: Partial<Row> }) {
  const { data, all } = useStore();
  const router = useRouter();
  const [error, setError] = useState('');
  const def = COLLS[coll];
  const start: Partial<Row> = row ?? { ...def.blank, ...preset };
  const fields = def.fields.filter((f) => !f.ro);
  const leave = () => goBack(router, row ? rowHref(coll, row.id) : `/${coll}`);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const next = { ...start, id: row?.id ?? newId(def.prefix) } as Row;
    for (const f of fields) {
      const v = text(form.get(f.key) as string ?? '').trim();
      next[f.key] = f.type === 'bool' ? form.has(f.key) : NUMERIC.includes(f.type ?? '') ? Number(v) : v;
    }
    const problem = def.validate?.(next, all);
    if (problem) { setError(problem); return; }
    update((d) => {
      if (row) Object.assign(d.data[coll].find((r) => r.id === row.id)!, next);
      else d.data[coll].unshift(next);
      return `${def.title}: ${def.label(next, d.data)} ${row ? 'diubah' : 'ditambahkan'}.`;
    }, { coll, row: next.id });
    if (row) leave(); else router.replace(rowHref(coll, next.id));
  }
  const options = (f: Field) => f.options?.map((o) => [o, o]) ?? rowsOf(data, f.ref!).map((r) => [r.id, COLLS[f.ref!].label(r, all)]);

  return (
    <div className="stack">
      <div><h1>{row ? `Ubah ${def.one}` : `Tambah ${def.one}`}</h1><p className="mut" style={{ marginTop: 6 }}>{row ? def.label(row, all) : def.intro}</p></div>
      <form onSubmit={submit} className="card stack">
        <div className="fields">
          {fields.map((f) => {
            const v = start[f.key];
            if (f.type === 'bool') return <label key={f.key} className="field check"><input type="checkbox" name={f.key} defaultChecked={!!v} />{f.label}</label>;
            const common = { name: f.key, required: f.req, className: 'in', defaultValue: text(v) };
            return (
              <label key={f.key} className={`field ${f.type === 'area' ? 'full' : ''}`}>
                <span>{f.label}{!f.req && <span className="mut" style={{ fontWeight: 400 }}> (opsional)</span>}</span>
                {f.options || f.ref ? <select {...common}><option value="">Pilih</option>{options(f).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
                  : f.type === 'area' ? <textarea {...common} rows={4} />
                  : <input {...common} type={NUMERIC.includes(f.type ?? '') ? 'number' : f.type === 'date' || f.type === 'month' ? f.type : 'text'} min={NUMERIC.includes(f.type ?? '') ? 0 : undefined} step={NUMERIC.includes(f.type ?? '') ? 1 : undefined} />}
              </label>
            );
          })}
        </div>
        {error && <p role="alert" className="alert">{error}</p>}
        <div className="row save"><button type="button" className="btn" onClick={leave}>Batal</button><button className="btn accent">{row ? 'Simpan perubahan' : `Simpan ${def.one}`}</button></div>
      </form>
    </div>
  );
}

/** Konfirmasi satu tindakan untuk satu baris atau banyak baris sekaligus. */
export function ActionDialog({ coll, action, rows, onClose, onDone }: { coll: string; action: Action; rows: Row[]; onClose: () => void; onDone: (text: string) => void }) {
  const { all } = useStore();
  const def = COLLS[coll];
  const blocked = rows.map((r) => ({ r, why: action.when(r) ? action.blocked?.(r, all) ?? '' : `Status sekarang ${text(r.status)}.` })).filter((x) => x.why);
  const ready = rows.filter((r) => !blocked.some((b) => b.r.id === r.id));
  const target = rows.length === 1 ? def.label(rows[0], all) : `${ready.length} ${def.one}`;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = text(new FormData(e.currentTarget).get('input') as string ?? '').trim();
    for (const r of ready) update((d) => { const row = d.data[coll].find((x) => x.id === r.id)!; return `${def.label(row, d.data)} ${action.run(d.data, row, input)}.`; }, { coll, row: r.id });
    onDone(`${action.label}: ${target}`);
  }
  return (
    <Dialog title={`${action.label}?`} onClose={onClose}>
      <form onSubmit={submit} className="stack">
        <p><b>{target}</b></p>
        <p className="mut">{action.body}</p>
        {action.input && <label className="field">{action.input.label}<input className="in" name="input" type={action.input.type} min={action.input.type === 'number' ? 1 : undefined} required={action.input.req} autoFocus /></label>}
        {blocked.length > 0 && <div className="alert">{rows.length > 1 && <b>{blocked.length} dilewati</b>}{blocked.slice(0, 5).map((b) => <div key={b.r.id}>{rows.length > 1 && `${def.label(b.r, all)}: `}{b.why}</div>)}{blocked.length > 5 && <div>dan {blocked.length - 5} lainnya</div>}</div>}
        <div className="foot"><button type="button" className="btn" onClick={onClose}>Batal</button><button className="btn accent" disabled={!ready.length}>{action.label}</button></div>
      </form>
    </Dialog>
  );
}

/** Hapus. Ditolak selama masih ada data lain yang menunjuk ke baris ini. */
export function DeleteDialog({ coll, row, onClose }: { coll: string; row: Row; onClose: () => void }) {
  const { all } = useStore();
  const router = useRouter();
  const def = COLLS[coll];
  const used = relatedTo(coll, row.id, all).filter((x) => x.rows.length);
  const name = def.label(row, all);
  return (
    <Dialog title={`Hapus ${def.one}?`} onClose={onClose}>
      <p><b>{name}</b></p>
      {used.length ? <p className="alert">Belum bisa dihapus. Masih dipakai di {used.map((u) => `${u.title.toLowerCase()} (${u.rows.length})`).join(', ')}.</p> : <p className="mut">Data hilang dari dashboard dan tidak bisa dikembalikan. Penghapusan tercatat di log.</p>}
      <div className="foot">
        <button type="button" className="btn" onClick={onClose}>Batal</button>
        <button type="button" className="btn dark" disabled={used.length > 0} onClick={() => { router.replace('/' + coll); update((d) => { d.data[coll] = d.data[coll].filter((r) => r.id !== row.id); return `${def.title}: ${name} dihapus.`; }); }}>Hapus</button>
      </div>
    </Dialog>
  );
}
