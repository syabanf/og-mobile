'use client';

import { useState } from 'react';
import { Sheet } from '@/components/ui';
import { useActions, useStore, type Item } from '@/lib/store';

export type Field = { key: string; label: string; type?: 'text' | 'textarea' | 'select' | 'number'; options?: string[]; placeholder?: string; min?: number; max?: number };
type Mode = null | { kind: 'add' } | { kind: 'edit'; item: Item } | { kind: 'delete'; item: Item };
type Values = Record<string, string>;

/** One coach collection in state.items with the Sheet mode that edits it. */
export function useCrud(collection: string) {
  const { state } = useStore();
  const actions = useActions();
  const [mode, setMode] = useState<Mode>(null);
  return {
    items: state.items[collection] ?? [],
    mode,
    setMode,
    add: (fields: Omit<Item, 'id' | 'createdAt'>, label: string) => actions.addItem(collection, fields, 'coach', label),
    edit: (id: string, fields: Partial<Item>, label: string) => actions.updateItem(collection, id, fields, 'coach', label),
    remove: (id: string, label: string) => actions.removeItem(collection, id, 'coach', label)
  };
}

export type Crud = ReturnType<typeof useCrud>;

function problem(f: Field, v: string): string | null {
  if (!v.trim()) return 'Wajib diisi.';
  if (f.type === 'number') {
    const n = Number(v);
    if (!Number.isFinite(n)) return 'Isi dengan angka.';
    if (f.min !== undefined && n < f.min) return `Minimal ${f.min}.`;
    if (f.max !== undefined && n > f.max) return `Maksimal ${f.max}.`;
  }
  return null;
}

const INPUT = { width: '100%', borderRadius: 12, border: '1px solid rgba(17,17,17,0.14)', padding: '10px 12px', fontFamily: 'inherit', fontSize: 14, background: '#ffffff', color: '#111111' } as const;

function ItemForm({ fields, initial, submit, onSubmit, onCancel, onDelete }: { fields: Field[]; initial: Values; submit: string; onSubmit: (v: Values) => void; onCancel: () => void; onDelete?: () => void }) {
  const [values, setValues] = useState<Values>(initial);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const errors = Object.fromEntries(fields.map((f) => [f.key, problem(f, values[f.key] ?? '')]));
  const valid = fields.every((f) => !errors[f.key]);
  const set = (k: string, v: string) => setValues((s) => ({ ...s, [k]: v }));
  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (valid) onSubmit(values); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      noValidate
    >
      {fields.map((f) => {
        const id = 'f-' + f.key;
        const err = touched[f.key] ? errors[f.key] : null;
        const common = { id, value: values[f.key] ?? '', onBlur: () => touch(f.key), 'aria-invalid': !!err, 'aria-describedby': err ? id + '-err' : undefined };
        return (
          <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label htmlFor={id} style={{ fontSize: 13, fontWeight: 600 }}>{f.label}</label>
            {f.type === 'textarea' ? (
              <textarea {...common} rows={3} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} style={{ ...INPUT, resize: 'none' }} />
            ) : f.type === 'select' ? (
              <select {...common} onChange={(e) => { set(f.key, e.target.value); touch(f.key); }} style={INPUT}>
                <option value="">Pilih</option>
                {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input {...common} type={f.type === 'number' ? 'number' : 'text'} inputMode={f.type === 'number' ? 'numeric' : undefined} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} style={INPUT} />
            )}
            {err && <span id={id + '-err'} style={{ fontSize: 12, color: '#A3350F', fontWeight: 600 }}>{err}</span>}
          </div>
        );
      })}
      <button type="submit" className="btn center" disabled={!valid}>{submit}</button>
      {!valid && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>Lengkapi semua isian untuk menyimpan.</span>}
      {onDelete && <button type="button" className="chip" onClick={onDelete} style={{ height: 44, color: '#A3350F' }}>Hapus</button>}
      <button type="button" className="chip" onClick={onCancel} style={{ height: 44 }}>Batal</button>
    </form>
  );
}

/**
 * Add, edit and delete Sheets for one collection. `toFields` maps the form values to the stored
 * record; `labelOf` names a record in titles and the activity log.
 */
export function CrudSheets({ crud, fields, noun, labelOf, toFields = (v) => v, extra, defaults }: {
  crud: Crud;
  fields: Field[];
  noun: string;
  labelOf: (it: Item) => string;
  toFields?: (v: Values) => Omit<Item, 'id' | 'createdAt'>;
  extra?: Omit<Item, 'id' | 'createdAt'>;
  /** Prefilled form values when adding. */
  defaults?: Values;
}) {
  const { mode, setMode } = crud;
  const close = () => setMode(null);
  if (!mode) return null;

  if (mode.kind === 'delete') {
    const label = labelOf(mode.item);
    return (
      <Sheet
        open
        onClose={close}
        title={`Hapus ${noun}?`}
        actions={<>
          <button type="button" className="btn center" onClick={() => { crud.remove(mode.item.id, `${noun} "${label}"`); close(); }} style={{ background: '#A3350F' }}>Hapus permanen</button>
          <button type="button" className="chip" onClick={close} style={{ height: 44 }}>Batal</button>
        </>}
      >
        <p style={{ fontSize: 14, lineHeight: 1.4 }}><b>{label}</b> akan dihapus dari daftar dan tidak bisa dikembalikan.</p>
      </Sheet>
    );
  }

  const editing = mode.kind === 'edit' ? mode.item : null;
  const initial: Values = Object.fromEntries(fields.map((f) => [f.key, editing ? String(editing[f.key] ?? '') : defaults?.[f.key] ?? '']));
  return (
    <Sheet open onClose={close} title={editing ? `Ubah ${noun}` : `Tambah ${noun}`}>
      <ItemForm
        key={editing?.id ?? 'new'}
        fields={fields}
        initial={initial}
        submit={editing ? 'Simpan perubahan' : `Tambah ${noun}`}
        onCancel={close}
        onDelete={editing ? () => setMode({ kind: 'delete', item: editing }) : undefined}
        onSubmit={(v) => {
          const rec = toFields(v);
          if (editing) crud.edit(editing.id, rec, `${noun} "${labelOf({ ...editing, ...rec })}"`);
          else crud.add({ ...extra, ...rec }, `${noun} "${labelOf({ id: '', createdAt: '', ...rec })}"`);
          close();
        }}
      />
    </Sheet>
  );
}

/** "Baru" pill for records the coach added this session or earlier. */
export function NewPill() {
  return <span className="pill" style={{ background: '#C94417', color: '#ffffff', fontSize: 10, height: 20, padding: '0 8px' }}>Baru</span>;
}

/** Swipe actions for a CRUD row: drag right to edit, drag left to delete (both open a Sheet). */
export function crudSwipe(crud: Crud, item: Item) {
  return {
    left: { label: 'Ubah', icon: 'doc', tone: 'ink' as const, onAction: () => crud.setMode({ kind: 'edit', item }) },
    right: { label: 'Hapus', tone: 'danger' as const, onAction: () => crud.setMode({ kind: 'delete', item }) }
  };
}
