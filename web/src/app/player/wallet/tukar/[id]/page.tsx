import { Suspense } from 'react';
import { CATALOG } from '@/lib/data';
import View from './View';

export function generateStaticParams() {
  return CATALOG.map((p) => ({ id: p.id }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
