import { Suspense } from 'react';
import { CATALOG } from '@/lib/data';
import View from './View';

/** Seed catalog ids plus the tenant's vouchers. Tenant-added products render at runtime. */
export function generateStaticParams() {
  return [...CATALOG.map((c) => c.id), 'h', 'v20', 'ong'].map((id) => ({ id }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
