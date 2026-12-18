'use client';

import Link from 'next/link';
import { ROLES } from '@/lib/access';
import { PAID, paidFor } from '@/lib/gates';
import { useStore } from '@/lib/store';

export function NoAccess() {
  const { role } = useStore();
  return <div className="card stack" style={{ alignItems: 'flex-start' }}><h1>Halaman tidak tersedia</h1><p className="mut">Data ini tidak ada atau berada di luar akses {ROLES[role].label}.</p><Link className="btn dark" href="/ringkasan">Ke ringkasan</Link></div>;
}

/** Modul berbayar berjalan dalam mode uji sampai Finance menyalakannya (PRD, jalur G2 ke G3). */
export function TestMode({ coll }: { coll: string }) {
  const { state, role } = useStore();
  const feature = paidFor(coll);
  if (!feature || state.paid[feature]) return null;
  return <p className="alert"><b>Mode uji.</b> {PAID[feature].title} belum dinyalakan untuk pengguna. {(role === 'admin' || role === 'finance') && <Link className="ref" href="/rilis#berbayar">Lihat syaratnya</Link>}</p>;
}
