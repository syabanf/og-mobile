'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { ROLES } from '@/lib/access';
import { COLLS, todos } from '@/lib/collections';
import { rowHref } from '@/lib/format';
import { TABS, navFor } from '@/lib/nav';
import { resetDemo, setRole, useStore } from '@/lib/store';
import type { Role } from '@/lib/types';
import { Dialog, Empty, Icon } from './ui';

export default function Shell({ children }: { children: ReactNode }) {
  const { state, ready, role, data } = useStore();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<'' | 'nav' | 'find' | 'me'>('');
  const signedOut = ready && !state.role;

  useEffect(() => { if (signedOut) router.replace('/'); }, [signedOut, router]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen('find'); } else if (e.key === 'Escape') setOpen((o) => (o === 'nav' ? '' : o)); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  if (!ready || signedOut) return null;

  const waiting = new Map<string, number>();
  for (const t of todos(data, role)) waiting.set(t.coll, (waiting.get(t.coll) ?? 0) + t.n);
  const parent = path.split('/').length > 2 ? '/' + path.split('/')[1] : '/ringkasan';
  function back() {
    const nav = (window as { navigation?: { canGoBack: boolean } }).navigation;
    if (nav?.canGoBack) router.back(); else router.push(parent);
  }
  const close = () => setOpen('');
  const isOn = (href: string) => path === href || path.startsWith(href + '/');
  const onTab = TABS[role].some((t) => isOn(t.href));

  return (
    <>
      <aside className={`rail ${open === 'nav' ? 'open' : ''}`}>
        <Link href="/ringkasan" className="brand" onClick={close}><Image src="/icon-192.png" alt="" width={34} height={34} />OurGames</Link>
        <nav aria-label="Navigasi utama">
          {navFor(role).map(([group, items]) => (
            <div key={group}>
              {group && <div className="group">{group}</div>}
              {items.map((i) => {
                const on = isOn(i.href);
                const n = waiting.get(i.href.slice(1));
                return <Link key={i.href} href={i.href} className={`link ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined} onClick={close}><Icon name={i.icon} size={19} />{i.label}{n ? <span className="cnt num" aria-label={`${n} perlu tindakan`}>{n}</span> : null}</Link>;
              })}
            </div>
          ))}
        </nav>
      </aside>
      {open === 'nav' && <button type="button" className="scrim" aria-label="Tutup menu" onClick={close} />}
      <div className="shell">
        <header className="top">
          <button type="button" className="orb menu-btn" aria-label="Buka menu" onClick={() => setOpen('nav')}><Icon name="menu" /></button>
          {path !== '/ringkasan' && <button type="button" className="orb" aria-label="Kembali" onClick={back}><Icon name="back" /></button>}
          <button type="button" className="finder" onClick={() => setOpen('find')}><Icon name="search" size={18} /><span className="grow clip">Cari nama, kode atau laga</span><kbd className="num sm">⌘K</kbd></button>
          <button type="button" className="who" aria-label="Akun dan peran" onClick={() => setOpen('me')}><span className="tile" style={{ width: 36, height: 36, borderRadius: '50%', display: 'inline-flex' }}>{ROLES[role].person.split(' ').map((w) => w[0]).join('')}</span><span>{ROLES[role].person}</span></button>
        </header>
        <main key={path}>{children}</main>
      </div>
      <nav className="tabbar" aria-label="Navigasi bawah">
        {TABS[role].map((t) => <Link key={t.href} href={t.href} className={`tab ${isOn(t.href) ? 'on' : ''}`} aria-current={isOn(t.href) ? 'page' : undefined}><Icon name={t.icon} size={21} />{t.label}</Link>)}
        <button type="button" className={`tab ${onTab ? '' : 'on'}`} aria-expanded={open === 'nav'} onClick={() => setOpen('nav')}><Icon name="menu" size={21} />Menu</button>
      </nav>
      {open === 'find' && <Finder onClose={close} />}
      {open === 'me' && <Account onClose={close} />}
    </>
  );
}

function Finder({ onClose }: { onClose: () => void }) {
  const { data, all, role } = useStore();
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const pages = navFor(role).flatMap(([, items]) => items).filter((i) => !needle || i.label.toLowerCase().includes(needle));
  const hits = needle.length < 2 ? [] : Object.entries(data).filter(([c]) => c !== 'lines').flatMap(([c, rows]) => rows.filter((r) => `${COLLS[c].label(r, all)} ${r.id}`.toLowerCase().includes(needle)).slice(0, 4).map((r) => ({ c, r })));
  return (
    <Dialog title="Cari" kind="mid find" onClose={onClose}>
      <input className="in" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Misal: Raka, REG-7KQ4, Garuda" aria-label="Kata kunci" />
      <div style={{ maxHeight: '50vh', overflowY: 'auto' }}>
        {hits.map(({ c, r }) => <Link key={c + r.id} className="item" href={rowHref(c, r.id)} onClick={onClose}><span className="tile"><Icon name={COLLS[c].icon} /></span><span className="grow"><b>{COLLS[c].label(r, all)}</b><span className="mut sm" style={{ display: 'block' }}>{COLLS[c].title} · {r.id}</span></span></Link>)}
        {pages.slice(0, needle ? 5 : 8).map((p) => <Link key={p.href} className="item" href={p.href} onClick={onClose}><span className="tile"><Icon name={p.icon} /></span><b className="grow">{p.label}</b><span className="mut sm">Halaman</span></Link>)}
        {needle && !hits.length && !pages.length && <Empty title={`Tidak ada hasil untuk "${q}"`}><span className="mut">Coba nama depan saja atau kode lengkap.</span></Empty>}
      </div>
    </Dialog>
  );
}

function Account({ onClose }: { onClose: () => void }) {
  const { role } = useStore();
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const go = (r: Role) => { setRole(r); onClose(); router.push('/ringkasan'); };
  return (
    <Dialog title={ROLES[role].person} onClose={onClose}>
      <p className="mut">{ROLES[role].label}. {ROLES[role].scope}.</p>
      <div>
        <span className="lbl">Ganti peran</span>
        {(Object.keys(ROLES) as Role[]).filter((r) => r !== role).map((r) => <button key={r} type="button" className="item" style={{ width: '100%', background: 'none', border: 0, borderTop: '1px solid var(--line)', textAlign: 'left', padding: '11px 0' }} onClick={() => go(r)}><span className="grow"><b style={{ display: 'block' }}>{ROLES[r].label}</b><span className="mut sm">{ROLES[r].person}</span></span><Icon name="chevron" size={18} /></button>)}
      </div>
      {sure && <p className="alert">Semua perubahan di browser ini hilang dan data kembali ke kondisi awal.</p>}
      <div className="foot">
        <button type="button" className="btn" onClick={() => { if (sure) { resetDemo(); onClose(); } else setSure(true); }}>{sure ? 'Ya, reset data' : 'Reset data demo'}</button>
        <button type="button" className="btn dark" onClick={() => { setRole(null); router.push('/'); }}><Icon name="logout" size={18} />Keluar</button>
      </div>
    </Dialog>
  );
}
