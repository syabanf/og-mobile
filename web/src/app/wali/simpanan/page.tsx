'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { BackLink, Go, Pill, Screen, Sheet, SwipeHint, SwipeRow } from '@/components/ui';
import { CLASSES, detail, NEWS, rp } from '@/lib/data';
import { useActions, type Item } from '@/lib/store';
import { Photo, SectionHead, SNAP, SNAP_ITEM, SWIPE_CARD, useSaved, type SavedRef } from '../_parts';

export default function WaliSimpanan() {
  const saved = useSaved();
  const router = useRouter();
  const ideas: (SavedRef & { img: string })[] = [
    ...NEWS.map((n) => ({ ref: `news-${n.id}`, title: n.title, meta: `${n.tag} · ${n.date}`, href: detail('news', n.id), kind: 'Pengumuman' as const, img: n.img })),
    ...CLASSES.map((c) => ({ ref: `class-${c.id}`, title: c.title, meta: `${c.schedule} · ${rp(c.price)}`, href: detail('class', c.id), kind: 'Kelas' as const, img: c.img }))
  ].filter((x) => !saved.has(x.ref));
  const { removeItem } = useActions();
  const [drop, setDrop] = useState<Item | null>(null);
  const kinds = ['Pengumuman', 'Kelas'] as const;

  const confirm = () => {
    if (drop) removeItem('waliSaved', drop.id, 'wali', `Simpanan "${drop.title}"`);
    setDrop(null);
  };

  return (
    <Screen role="wali">
      <div className="row">
        <BackLink href="/wali" />
        <div className="grow">
          <span className="lbl"><Go href="/akun">Ibu Sari</Go></span>
          <h1 style={{ fontSize: 26, fontWeight: 700, textTransform: 'uppercase', lineHeight: 1 }}>Simpanan</h1>
        </div>
      </div>

      <div className="ink" style={{ borderRadius: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span className="lbl">Disimpan untuk dibaca nanti</span>
        <div className="grid3 mut" style={{ fontSize: 12 }}>
          <a href="#Pengumuman">Total<b className="num" style={{ display: 'block', color: '#ffffff', fontSize: 20 }}>{saved.list.length}</b></a>
          {kinds.map((k) => (
            <a key={k} href={`#${k}`}>{k}<b className="num" style={{ display: 'block', color: '#ffffff', fontSize: 20 }}>{saved.list.filter((x) => x.kind === k).length}</b></a>
          ))}
        </div>
      </div>

      {kinds.map((k) => {
        const rows = saved.list.filter((x) => x.kind === k);
        return (
          <div key={k} id={k} style={{ display: 'flex', flexDirection: 'column', gap: 16, scrollMarginTop: 24 }}>
            <SectionHead label={k} href={k === 'Kelas' ? '/wali/kelas' : '/wali'} more={k === 'Kelas' ? 'CARI KELAS ↗' : 'BERANDA ↗'} />
            {rows.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {rows.map((r) => (
                  <SwipeRow
                    key={r.id}
                    className="card"
                    style={SWIPE_CARD}
                    left={{ label: 'Buka', icon: 'chevron', tone: 'ink', onAction: () => router.push(String(r.href)) }}
                    right={{ label: 'Hapus', tone: 'danger', onAction: () => setDrop(r) }}
                  >
                  <div className="row">
                    <Go href={String(r.href)} className="grow">
                      <span style={{ display: 'block', fontSize: 14, fontWeight: 600 }}>{String(r.title)}</span>
                      <span className="mut" style={{ display: 'block', fontSize: 12 }}>{String(r.meta)}</span>
                      <span className="mut" style={{ display: 'block', fontSize: 11 }}>Disimpan {r.createdAt}</span>
                    </Go>
                    <button type="button" className="chip" style={{ height: 34 }} onClick={() => setDrop(r)}>Hapus</button>
                  </div>
                  </SwipeRow>
                ))}
                <SwipeHint text="Geser kiri hapus, geser kanan buka" />
              </div>
            ) : (
              <Go href={k === 'Kelas' ? '/wali/kelas' : '/wali'} className="card" style={{ display: 'block', fontSize: 13 }}>
                <span className="mut">Belum ada {k.toLowerCase()} yang disimpan. Tekan Simpan pada kartu {k.toLowerCase()} di {k === 'Kelas' ? 'halaman Kelas' : 'Beranda'}. </span>
                <b>Buka {k === 'Kelas' ? 'Kelas' : 'Beranda'} ↗</b>
              </Go>
            )}
          </div>
        );
      })}

      {ideas.length > 0 && (
        <>
          <SectionHead label="Mungkin Ibu ingin simpan" />
          <div className="hscroll" style={{ gap: 12, ...SNAP }}>
            {ideas.map((x) => (
              <article key={x.ref} className="card" style={{ flex: 'none', width: 200, padding: 0, overflow: 'hidden', ...SNAP_ITEM }}>
                <Go href={x.href} style={{ display: 'block' }}>
                  <Photo src={x.img} alt="" height={84} />
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '8px 12px 0' }}>
                    <span className="lbl">{x.kind}</span>
                    <b style={{ fontSize: 14, lineHeight: 1.2 }}>{x.title}</b>
                    <span className="mut" style={{ fontSize: 12 }}>{x.meta}</span>
                  </span>
                </Go>
                <div style={{ padding: '8px 12px 12px' }}>
                  <button type="button" className="chip" style={{ height: 32 }} onClick={() => saved.toggle({ ref: x.ref, title: x.title, meta: x.meta, href: x.href, kind: x.kind })}>Simpan</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <div className="card mut" style={{ fontSize: 12, lineHeight: 1.4, display: 'flex', gap: 8, alignItems: 'center' }}>
        <Pill>Info</Pill> Simpanan hanya terlihat oleh Ibu dan tersimpan di HP ini.
      </div>

      <Sheet
        open={!!drop}
        onClose={() => setDrop(null)}
        title="Hapus dari simpanan?"
        actions={
          <>
            <button type="button" className="btn ink-btn center" onClick={confirm}>Ya, hapus</button>
            <button type="button" className="chip" style={{ height: 44 }} onClick={() => setDrop(null)}>Batal</button>
          </>
        }
      >
        <p className="mut" style={{ fontSize: 14, lineHeight: 1.4 }}>&quot;{String(drop?.title ?? '')}&quot; hilang dari daftar simpanan. Kontennya tetap ada dan bisa Ibu simpan lagi.</p>
      </Sheet>
    </Screen>
  );
}
