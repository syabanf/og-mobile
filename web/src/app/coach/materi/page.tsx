'use client';

import { useState } from 'react';
import { BackLink, Go, Icon, KV, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { VIDEOS, SectionHead, rowLine } from '../_parts';
import { CrudSheets, NewPill, crudSwipe, useCrud, type Field } from '../_crud';

const FIELDS: Field[] = [
  { key: 'title', label: 'Judul materi', placeholder: 'Contoh: Latihan dribel di rumah' },
  { key: 'link', label: 'Tautan video atau dokumen', placeholder: 'youtube.com/... atau drive.google.com/...' },
  { key: 'meta', label: 'Durasi atau keterangan', placeholder: 'Contoh: 5:30 · Coach Dimas' },
  { key: 'group', label: 'Dibagikan ke', type: 'select', options: ['U15', 'U12', 'Semua pemain'] },
  { key: 'note', label: 'Pesan untuk pemain', type: 'textarea', placeholder: 'Contoh: tonton sebelum sesi Sabtu' }
];

/* Read-only OBL Academy library beyond the three videos on Training. */
const LIBRARY = [
  { id: 'lib-ft', title: 'Rutinitas free throw 5 langkah', meta: '5:05 · OBL Academy', img: '/img/gym.jpg', pos: 'center 40%' },
  { id: 'lib-box', title: 'Box out dan rebound ofensif', meta: '4:30 · Coach Rina', img: '/img/player.jpg', pos: 'center 30%' }
];

type Video = { id: string; title: string; meta: string; img: string; pos: string };

export default function CoachMateri() {
  const materials = useCrud('coachMaterials');
  const [share, setShare] = useState<Video | null>(null);
  const library: Video[] = [...VIDEOS, ...LIBRARY];
  const sharedIds = new Set(materials.items.map((m) => m.videoId));
  const doShare = (v: Video) => {
    materials.add({ title: v.title, meta: v.meta, img: v.img, pos: v.pos, videoId: v.id, group: 'U15', link: '', note: 'Dari perpustakaan OBL Academy' }, `Materi "${v.title}" untuk U15`);
    setShare(null);
  };

  return (
    <Screen role="coach" tab="/coach/training">
      <div className="row">
        <BackLink href="/coach/training" />
        <div className="grow"><span className="lbl">Garuda Muda · U15</span><h1 className="h1" style={{ fontSize: 26 }}>Materi</h1></div>
        <button type="button" className="pill" onClick={() => materials.setMode({ kind: 'add' })} style={{ background: '#111111', color: '#ffffff', border: 0, cursor: 'pointer' }}>+ Tambah</button>
      </div>

      <a href="#dibagikan" className="ink" style={{ borderRadius: 24, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ width: 48, height: 48, borderRadius: 16, background: '#C94417', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="doc" size={24} /></span>
        <div className="grow">
          <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1 }}>{materials.items.length} materi dibagikan</div>
          <div className="mut" style={{ fontSize: 13 }}>Pemain dan wali melihatnya di aplikasi OBL. Ketuk materi untuk ubah atau tarik kembali.</div>
        </div>
      </a>

      <span id="dibagikan" />
      <SectionHead title="Sudah dibagikan" onMore={() => materials.setMode({ kind: 'add' })} more="+ TAMBAH" />
      <div className="card" style={{ padding: '2px 16px' }}>
        {materials.items.length === 0 && (
          <div style={{ padding: '14px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Belum ada materi untuk pemain.</span>
            <span className="mut" style={{ fontSize: 13 }}>Bagikan video dari perpustakaan di bawah atau tambahkan tautan sendiri.</span>
            <button type="button" className="btn center" onClick={() => materials.setMode({ kind: 'add' })} style={{ height: 40, fontSize: 13 }}>Tambah materi</button>
          </div>
        )}
        {materials.items.map((m, i) => (
          <SwipeRow key={m.id} {...crudSwipe(materials, m)} style={{ borderRadius: 0, ...rowLine(i, materials.items.length) }}>
            <button type="button" onClick={() => materials.setMode({ kind: 'edit', item: m })} className="row" style={{ width: '100%', padding: '10px 0', border: 0, background: 'none', textAlign: 'left', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
              {m.img
                /* eslint-disable-next-line @next/next/no-img-element -- local thumbnail */
                ? <img src={String(m.img)} alt="" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover', objectPosition: String(m.pos ?? 'center'), flex: 'none' }} />
                : <span style={{ width: 52, height: 52, borderRadius: 12, background: 'rgba(17,17,17,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="doc" size={20} /></span>}
              <span className="grow" style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{String(m.title)}</span>
                <span className="mut" style={{ display: 'block', fontSize: 12 }}>{String(m.meta)} · {String(m.group)} · {m.createdAt}</span>
              </span>
              <NewPill />
            </button>
          </SwipeRow>
        ))}
      </div>
      {materials.items.length > 0 && <SwipeHint text="geser kiri hapus, kanan ubah" />}
      <CrudSheets crud={materials} fields={FIELDS} noun="materi" labelOf={(it) => String(it.title)} defaults={{ group: 'U15' }} />

      <SectionHead title="Perpustakaan OBL Academy" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {library.map((v) => {
          const done = sharedIds.has(v.id);
          return (
            <div key={v.id} id={v.id} className="card row" style={{ padding: 10, gap: 12, scrollMarginTop: 20 }}>
              <div style={{ position: 'relative', width: 96, height: 64, borderRadius: 12, overflow: 'hidden', flex: 'none' }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local thumbnail */}
                <img src={v.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: v.pos }} />
              </div>
              <div className="grow" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.2 }}>{v.title}</div>
                <div className="mut" style={{ fontSize: 12 }}>{v.meta}</div>
              </div>
              {done
                ? <span className="chip on" style={{ height: 32, fontSize: 12, display: 'flex', alignItems: 'center', flex: 'none' }}>Dibagikan</span>
                : <button type="button" className="chip" onClick={() => setShare(v)} style={{ height: 32, fontSize: 12, flex: 'none' }}>Bagikan</button>}
            </div>
          );
        })}
      </div>

      <SectionHead title="Rencana latihan terkait" href="/coach/training" />
      <Go href="/coach/training" className="card row" style={{ padding: '12px 16px' }}>
        <Icon name="calendar" size={20} />
        <span className="grow" style={{ fontSize: 13 }}>Atur drill tiap sesi dan cek alat di halaman Training.</span>
        <Icon name="chevron" size={16} />
      </Go>

      {share && (
        <Sheet
          open
          onClose={() => setShare(null)}
          title="Bagikan materi ke U15?"
          actions={<>
            <button type="button" className="btn center" onClick={() => doShare(share)}>Bagikan</button>
            <button type="button" className="chip" onClick={() => setShare(null)} style={{ height: 44 }}>Batal</button>
          </>}
        >
          <KV k="Materi" v={share.title} />
          <KV k="Durasi" v={share.meta.split(' · ')[0]} />
          <KV k="Penerima" v="12 pemain U15 & walinya" strong />
        </Sheet>
      )}
    </Screen>
  );
}
