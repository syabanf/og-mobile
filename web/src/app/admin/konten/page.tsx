'use client';

import { useState } from 'react';
import { Go, Icon, KV, Pill, Screen, SwipeHint, SwipeRow, Tilt } from '@/components/ui';
import { detail } from '@/lib/data';
import { useActions, useStore, type DemoState, type Item } from '@/lib/store';
import { AdminHeader, ConfirmSheet, FIELD, ItemFormSheet, NewPill, SectionHead, SWIPE_ITEM, type FormField } from '../_parts';

const MAX = 200;
const EMPTY_BANNER = { title: '', sub: '' };
const BANNER_FIELDS: FormField[] = [
  { key: 'title', label: 'Judul', max: 40 },
  { key: 'sub', label: 'Subjudul', max: 70 }
];

const ROLES: [string, string][] = [
  ['Pemain', 'Paspor, statistik sendiri, daftar event, tukar XP. Tidak melihat data pemain lain.'],
  ['Wali', 'Izin, tagihan dan perkembangan anaknya. Satu-satunya peran yang bisa mengubah privasi anak.'],
  ['Coach', 'Absensi, feedback dan asesmen pemain di timnya. Kontak wali hanya lewat app.'],
  ['Klub', 'Skuad, coach dan pendaftaran liga klubnya. Tidak melihat nomor HP wali.'],
  ['Tenant', 'Katalog dan kode penukaran. Hanya melihat nama depan dan inisial pemain.'],
  ['Admin OBL', 'Review pendaftaran, event, pengumuman dan log. Tidak bisa mengubah izin atau privasi yang dipilih wali.']
];

const PRIVACY_LABEL: [keyof DemoState['privacy'], string][] = [
  ['publicStats', 'Statistik Raka tampil publik'],
  ['mediaPhotos', 'Foto Raka boleh dipakai media'],
  ['scouts', 'Scout boleh melihat profil Raka']
];

export default function AdminKonten() {
  const { state } = useStore();
  const actions = useActions();
  // null until the admin types, so the field follows the stored text after hydration.
  const [draft, setDraft] = useState<string | null>(null);
  const [banner, setBanner] = useState(EMPTY_BANNER);
  const [confirmSave, setConfirmSave] = useState(false);
  const [published, setPublished] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [removing, setRemoving] = useState<Item | null>(null);
  const banners = state.items.banners ?? [];
  const bannerValid = banner.title.trim().length > 0 && banner.sub.trim().length > 0;
  const text = draft ?? state.announcement;
  const changed = text.trim() !== state.announcement && text.trim().length > 0;

  return (
    <Screen role="admin">
      <AdminHeader />
      <div><span className="lbl">Teks di app &amp; halaman OBL</span><h1 className="h1" style={{ marginTop: 2 }}>Konten</h1></div>

      <SectionHead lbl="Pengumuman" />
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <label htmlFor="pengumuman" style={{ fontSize: 14, fontWeight: 600 }}>Teks pengumuman</label>
        <textarea id="pengumuman" value={text} maxLength={MAX} rows={4} onChange={(e) => { setDraft(e.target.value); setPublished(false); }} style={{ ...FIELD, height: 'auto', padding: 12, resize: 'vertical', lineHeight: 1.4 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span className="mut">Tampil di halaman OBL dan Beranda pemain.</span>
          <span className="num mut">{text.length}/{MAX}</span>
        </div>
        <button type="button" className="btn center" disabled={!changed} onClick={() => setConfirmSave(true)}>Simpan pengumuman</button>
        {published && (
          <div className="row" role="status" style={{ fontSize: 13, color: '#1E6B3A', fontWeight: 600 }}>
            <Icon name="check" size={16} stroke={3} /><span className="grow">Pengumuman terbit. Pemain melihatnya di Beranda dan halaman OBL.</span>
          </div>
        )}
        {!changed && !published && <span className="mut" style={{ fontSize: 12, textAlign: 'center' }}>{text.trim() ? 'Belum ada perubahan untuk disimpan.' : 'Pengumuman tidak boleh kosong.'}</span>}
      </div>

      <span className="lbl">Pratinjau di app pemain</span>
      <Tilt style={{ borderRadius: 20 }}>
      <div className="accent" style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <span style={{ width: 36, height: 36, borderRadius: 12, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><Icon name="megaphone" size={18} /></span>
        <span className="grow">
          <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', opacity: 0.85 }}>PENGUMUMAN OBL</span>
          <span style={{ display: 'block', fontSize: 14, lineHeight: 1.4, marginTop: 2, overflowWrap: 'anywhere' }}>{text.trim() || 'Tulis pengumuman di atas.'}</span>
        </span>
      </div>
      </Tilt>

      <SectionHead lbl="Banner beranda" />
      <div className="ink sheen" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- local mockup photo */}
        <img src="/img/game.jpg" alt="Laga OBL di GOR" style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block', opacity: 0.6 }} />
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 14 }}>
          <b style={{ display: 'block', fontSize: 20, lineHeight: 1.15, textTransform: 'uppercase', overflowWrap: 'anywhere' }}>{banner.title || 'Musim Perdana dimulai Januari'}</b>
          <span style={{ fontSize: 13, color: '#D9D3CC', overflowWrap: 'anywhere' }}>{banner.sub || 'Daftar trial dan camp gratis sebelum 31 Des 2026.'}</span>
        </div>
      </div>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <label htmlFor="banner-judul" style={{ fontSize: 14, fontWeight: 600 }}>Judul</label>
        <input id="banner-judul" placeholder="Musim Perdana dimulai Januari" value={banner.title} maxLength={40} onChange={(e) => setBanner({ ...banner, title: e.target.value })} style={FIELD} />
        <label htmlFor="banner-sub" style={{ fontSize: 14, fontWeight: 600 }}>Subjudul</label>
        <input id="banner-sub" placeholder="Daftar trial dan camp gratis sebelum 31 Des 2026." value={banner.sub} maxLength={70} onChange={(e) => setBanner({ ...banner, sub: e.target.value })} style={FIELD} />
        <button type="button" className="btn ink-btn center" disabled={!bannerValid} onClick={() => { actions.addItem('banners', { title: banner.title.trim(), sub: banner.sub.trim(), status: 'Dicek tim desain' }, 'admin', `Banner ${banner.title.trim()}`); setBanner(EMPTY_BANNER); }}>Kirim ke tim desain</button>
        <span className="mut" style={{ fontSize: 12 }}>{bannerValid ? 'Banner masuk daftar di bawah dan tayang setelah tim desain menyetujui foto dan teks.' : 'Isi judul dan subjudul untuk mengirim banner.'}</span>
      </div>

      <SectionHead lbl={`Banner terkirim · ${banners.length}`} />
      {banners.length ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {banners.map((b) => (
            <SwipeRow key={b.id} style={SWIPE_ITEM} left={{ label: 'Ubah', icon: 'doc', tone: 'ink', onAction: () => setEditing(b) }} right={{ label: 'Hapus', icon: 'logout', tone: 'danger', onAction: () => setRemoving(b) }}>
              <button type="button" className="row" onClick={() => setEditing(b)} style={{ width: '100%', padding: '12px 14px', border: 0, background: 'transparent', textAlign: 'left', fontFamily: 'inherit', color: 'inherit', cursor: 'pointer' }}>
                <span className="grow"><b style={{ display: 'block', fontSize: 14 }}>{String(b.title)}</b><span className="mut" style={{ fontSize: 12 }}>{String(b.sub)} · {b.createdAt}</span></span>
                <NewPill />
                <Icon name="chevron" size={16} />
              </button>
            </SwipeRow>
          ))}
          <SwipeHint text="Geser kiri untuk Hapus, kanan untuk Ubah" />
        </div>
      ) : (
        <div className="card mut" style={{ fontSize: 13.5, lineHeight: 1.4 }}>Belum ada banner yang dikirim. Isi judul dan subjudul di atas, lalu tekan Kirim ke tim desain.</div>
      )}

      <SectionHead lbl="Privasi data anak" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {PRIVACY_LABEL.map(([key, label], i) => (
          <Go key={key} href={detail('player', 'raka')} className="row" style={{ padding: '11px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <span className="grow" style={{ fontSize: 14 }}>{label}</span>
            <Pill tone={state.privacy[key] ? 'ok' : 'muted'}>{state.privacy[key] ? 'Diizinkan' : 'Ditutup'}</Pill>
            <Icon name="chevron" size={14} />
          </Go>
        ))}
        <div className="row mut" style={{ fontSize: 12, padding: '0 0 12px', alignItems: 'flex-start' }}><Icon name="lock" size={14} /><span className="grow">Diatur Ibu Sari di Akun wali. Admin hanya bisa melihat.</span></div>
      </div>

      <SectionHead lbl="Peran & akses" />
      <div className="card" style={{ padding: '4px 16px' }}>
        {ROLES.map(([r, d], i) => (
          <div key={r} style={{ padding: '12px 0', borderTop: i ? '1px solid rgba(17,17,17,0.08)' : undefined }}>
            <b style={{ display: 'block', fontSize: 14 }}>{r}</b>
            <span className="mut" style={{ fontSize: 13, lineHeight: 1.4 }}>{d}</span>
          </div>
        ))}
      </div>

      <ConfirmSheet open={confirmSave} title="Ganti pengumuman?" confirmLabel="Ya, terbitkan" tone="ok" onConfirm={() => { actions.setAnnouncement(text.trim()); setDraft(null); setPublished(true); }} onClose={() => setConfirmSave(false)}>
        <div><span className="lbl">Sekarang</span><p className="mut" style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 4 }}>{state.announcement}</p></div>
        <div><span className="lbl">Menjadi</span><p style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 4, fontWeight: 600 }}>{text.trim()}</p></div>
        <KV k="Tampil di" v="Halaman OBL, Beranda pemain" />
      </ConfirmSheet>
      <ItemFormSheet
        open={editing !== null}
        title="Ubah banner"
        fields={BANNER_FIELDS}
        initial={editing ? { title: String(editing.title), sub: String(editing.sub) } : undefined}
        submitLabel="Simpan perubahan"
        onSubmit={(v) => editing && actions.updateItem('banners', editing.id, v, 'admin', `Banner ${v.title}`)}
        onDelete={() => editing && actions.removeItem('banners', editing.id, 'admin', `Banner ${String(editing.title)}`)}
        onClose={() => setEditing(null)}
      />
      <ConfirmSheet open={removing !== null} title="Hapus banner?" confirmLabel="Ya, hapus" tone="danger" onConfirm={() => removing && actions.removeItem('banners', removing.id, 'admin', `Banner ${String(removing.title)}`)} onClose={() => setRemoving(null)}>
        <KV k="Judul" v={String(removing?.title ?? '')} />
        <KV k="Dikirim" v={String(removing?.createdAt ?? '')} />
        <span className="mut" style={{ fontSize: 13 }}>Banner ditarik dari antrian tim desain dan tidak akan tayang.</span>
      </ConfirmSheet>
    </Screen>
  );
}
