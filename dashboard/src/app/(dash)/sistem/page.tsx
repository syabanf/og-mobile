'use client';

import { Bars } from '@/components/charts';
import { NoAccess } from '@/components/notices';
import { Card, RowLink } from '@/components/ui';
import { COLLS } from '@/lib/collections';
import { TODAY, fmt, listHref } from '@/lib/format';
import { canOpen } from '@/lib/nav';
import { update, useStore } from '@/lib/store';

const CONSENTS = [['publicStats', 'Statistik publik'], ['mediaPhotos', 'Foto untuk media'], ['scouts', 'Dilihat scout']];

export default function System() {
  const { state, role, all } = useStore();
  if (!canOpen(role, '/sistem')) return <NoAccess />;
  const rows = Object.values(all).reduce((n, r) => n + r.length, 0);
  const noMfa = all.users.filter((u) => !u.mfa && u.status === 'Aktif');
  function backup() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(all)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `obl-backup-${TODAY}.json` }).click();
    URL.revokeObjectURL(url);
    update((d) => { d.lastBackup = `${TODAY} ${new Date().toTimeString().slice(0, 5).replace(':', '.')}`; return `Backup ${fmt(rows)} baris diunduh.`; });
  }
  return (
    <div className="stack">
      <div><h1>Sistem & privasi</h1><p className="mut" style={{ marginTop: 6 }}>Backup, izin data anak dan keamanan akun.</p></div>
      <div className="grid">
        <Card title="Backup" className="c6">
          <dl className="kv" style={{ marginBottom: 16 }}><div><dt>Backup terakhir</dt><dd className="num">{state.lastBackup}</dd></div><div><dt>Jumlah data</dt><dd className="num">{fmt(rows)} baris</dd></div></dl>
          <p className="mut sm" style={{ marginBottom: 14 }}>File berisi nama dan kontak anak serta wali. Simpan di tempat yang aksesnya dibatasi.</p>
          <button type="button" className="btn accent" onClick={backup}>Backup sekarang</button>
        </Card>
        <Card title="Pemantauan layanan" className="c6"><p>Dashboard demo ini belum tersambung ke server, jadi belum ada uptime atau error yang bisa ditampilkan.</p><p className="mut" style={{ marginTop: 8 }}>Pemantauan adalah syarat G1. Sambungkan saat back-end siap.</p></Card>
        <Card title={`Izin wali untuk ${all.players.length} pemain`} className="c6"><Bars items={CONSENTS.map(([key, label]) => ({ label, value: all.players.filter((p) => p[key]).length, max: all.players.length, href: listHref('players', { [key]: 'true' }) }))} /></Card>
        <Card title="Akun tanpa verifikasi dua langkah" className="c6" more={{ href: '/users', label: 'Kelola akses' }}>{noMfa.length ? noMfa.map((u) => <RowLink key={u.id} coll="users" row={u} all={all} keys={['access', 'scope']} />) : <p className="mut">Semua akun aktif sudah memakainya.</p>}</Card>
        <Card title="Baris per modul" className="c12"><Bars items={Object.entries(all).map(([c, r]) => ({ label: COLLS[c].title, value: r.length, href: `/${c}` })).sort((a, b) => b.value - a.value)} /></Card>
      </div>
    </div>
  );
}
