'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Pill, Screen, SwipeHint, SwipeRow } from '@/components/ui';
import { detail } from '@/lib/data';
import { allRegistrations, useActions, useStore, type Item } from '@/lib/store';
import { ConfirmSheet, FIELD, ItemFormSheet, NewPill, SectionHead, StatusPill, SWIPE_ITEM, regHref, type FormField } from '../_parts';

const CLUB: Record<string, string> = {
  'Raka Pratama': 'Garuda Muda BC',
  'Bima Santoso': 'Satria Selatan',
  'Kevin Halim': 'Rajawali Utara',
  'Alya Putri': 'Belum ada klub',
  'Fajar Nugroho': 'Garuda Muda BC'
};

/** Players registered on paper forms and entered by the OBL team. id = /detail/player/<id>. */
const OFFLINE = [
  { id: 'nadia', name: 'Nadia Pratama', club: 'Garuda Muda BC', event: 'U12 · CAMP-BDG-2026' },
  { id: 'yoga', name: 'Yoga Saputra', club: 'Satria Selatan', event: 'U16 · OBL-U16-JKT' },
  { id: 'gilang', name: 'Gilang Ramadhan', club: 'Rajawali Utara', event: 'U16 · OBL-U16-JKT' }
];

const PLAYER_FIELDS: FormField[] = [
  { key: 'name', label: 'Nama pemain', placeholder: 'Nama lengkap sesuai akta', max: 40 },
  { key: 'club', label: 'Klub', placeholder: 'Garuda Muda BC atau Belum ada klub', max: 40 },
  { key: 'event', label: 'Kelompok dan event', placeholder: 'U16 · OBL-U16-JKT', max: 40 }
];

export default function AdminPemain() {
  const { state } = useStore();
  const actions = useActions();
  const [query, setQuery] = useState('');
  const [club, setClub] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [removing, setRemoving] = useState<Item | null>(null);

  const regs = allRegistrations(state);
  const added = state.items.adminPlayers ?? [];
  const match = (name: string, c: string) => (!club || c === club) && (!query.trim() || name.toLowerCase().includes(query.trim().toLowerCase()));
  const appPlayers = regs.filter((r) => match(r.player, CLUB[r.player] ?? 'Belum ada klub'));
  const paper = [
    ...added.map((p) => ({ id: p.id, name: String(p.name), club: String(p.club), event: String(p.event), item: p })),
    ...OFFLINE.map((p) => ({ ...p, item: null }))
  ].filter((p) => match(p.name, p.club));
  const total = regs.length + added.length + OFFLINE.length;

  const clubs = Object.entries(
    [...regs.map((r) => CLUB[r.player] ?? 'Belum ada klub'), ...added.map((p) => String(p.club)), ...OFFLINE.map((p) => p.club)]
      .reduce<Record<string, number>>((acc, c) => ({ ...acc, [c]: (acc[c] ?? 0) + 1 }), {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <Screen role="admin" tab="/admin/event">
      <div className="row"><BackLink href="/admin/event" /><div className="grow"><span className="lbl">{total} pemain</span><h1 className="h1" style={{ fontSize: 28 }}>Data pemain</h1></div><button type="button" className="btn ink-btn center" onClick={() => setAdding(true)} style={{ height: 40, padding: '0 14px', fontSize: 12 }}>+ Pemain</button></div>

      <div className="ink row">
        <span style={{ width: 44, height: 44, borderRadius: 14, background: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="users" size={22} /></span>
        <span className="grow" style={{ fontSize: 13, color: '#D9D3CC', lineHeight: 1.4 }}>{regs.length} pemain daftar lewat app, {added.length + OFFLINE.length} dari formulir kertas. Statistik anak hanya tampil publik bila wali mengizinkan.</span>
      </div>

      <div>
        <label htmlFor="cari-pemain" className="lbl" style={{ display: 'block', marginBottom: 6 }}>Cari pemain</label>
        <input id="cari-pemain" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nama pemain" autoComplete="off" style={FIELD} />
      </div>
      {club && <button type="button" className="chip on" onClick={() => setClub(null)} style={{ alignSelf: 'flex-start' }} aria-label={`Hapus filter klub ${club}`}>Klub: {club} ×</button>}

      <SectionHead lbl={`Daftar lewat app · ${appPlayers.length}`} />
      {appPlayers.length ? (
        <div className="card" style={{ padding: '4px 16px' }}>
          {appPlayers.map((r, i) => (
            <Go key={r.regNo} href={regHref(r.regNo)} className="row" style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
              <span className="grow">
                <b style={{ display: 'block', fontSize: 15 }}>{r.player}</b>
                <span className="mut" style={{ fontSize: 12 }}>{CLUB[r.player] ?? 'Belum ada klub'} · {r.code}</span>
              </span>
              <StatusPill status={r.status} />
            </Go>
          ))}
        </div>
      ) : <div className="card mut" style={{ fontSize: 14 }}>Tidak ada pemain app yang cocok. Kosongkan pencarian atau filter klub.</div>}

      <SectionHead lbl={`Formulir kertas · ${paper.length}`} />
      {paper.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {paper.map((p) => {
            const body = <>
              <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{p.name}</b><span className="mut" style={{ fontSize: 12 }}>{p.club} · {p.event}</span></span>
              {p.item ? <NewPill /> : <Pill tone="muted">Terdaftar</Pill>}
              <Icon name="chevron" size={16} />
            </>;
            const item = p.item;
            return item ? (
              <SwipeRow key={p.id} style={SWIPE_ITEM} left={{ label: 'Ubah', icon: 'doc', tone: 'ink', onAction: () => setEditing(item) }} right={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => setRemoving(item) }}>
                <button type="button" className="row" onClick={() => setEditing(item)} style={{ width: '100%', padding: '12px 14px', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>{body}</button>
              </SwipeRow>
            ) : (
              <Go key={p.id} href={detail('player', p.id)} className="row" style={{ ...SWIPE_ITEM, padding: '12px 14px' }}>{body}</Go>
            );
          })}
          {added.length > 0 && <SwipeHint text="Geser pemain baru: kiri Hapus, kanan Ubah" />}
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="mut" style={{ fontSize: 14 }}>Tidak ada pemain kertas yang cocok.</span>
          <button type="button" className="btn ink-btn center" onClick={() => setAdding(true)}>+ Tambah pemain dari formulir</button>
        </div>
      )}

      <SectionHead lbl="Per klub" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {clubs.map(([c, n], i) => (
          <button key={c} type="button" aria-pressed={club === c} onClick={() => setClub(club === c ? null : c)} className="row" style={{ width: '100%', padding: '11px 0', fontSize: 14, border: 0, borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined, background: 'transparent', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}>
            <span className="grow" style={{ fontWeight: club === c ? 700 : 400 }}>{c}</span><b className="num">{n}</b><Icon name="chevron" size={14} />
          </button>
        ))}
      </div>

      <ItemFormSheet
        open={adding}
        title="Tambah pemain dari formulir kertas"
        fields={PLAYER_FIELDS}
        submitLabel="Simpan pemain"
        onSubmit={(v) => actions.addItem('adminPlayers', v, 'admin', `Pemain ${v.name}`)}
        onClose={() => setAdding(false)}
      />
      <ItemFormSheet
        open={editing !== null}
        title="Ubah data pemain"
        fields={PLAYER_FIELDS}
        initial={editing ? { name: String(editing.name), club: String(editing.club), event: String(editing.event) } : undefined}
        submitLabel="Simpan perubahan"
        onSubmit={(v) => editing && actions.updateItem('adminPlayers', editing.id, v, 'admin', `Pemain ${v.name}`)}
        onDelete={() => editing && actions.removeItem('adminPlayers', editing.id, 'admin', `Pemain ${String(editing.name)}`)}
        onClose={() => setEditing(null)}
      />
      <ConfirmSheet open={removing !== null} title="Hapus pemain?" confirmLabel="Ya, hapus" tone="danger" onConfirm={() => removing && actions.removeItem('adminPlayers', removing.id, 'admin', `Pemain ${String(removing.name)}`)} onClose={() => setRemoving(null)}>
        <KV k="Pemain" v={String(removing?.name ?? '')} />
        <KV k="Klub" v={String(removing?.club ?? '')} />
        <span className="mut" style={{ fontSize: 13 }}>Data dari formulir kertas ini hilang dari daftar. Formulir aslinya tetap di arsip OBL.</span>
      </ConfirmSheet>
    </Screen>
  );
}
