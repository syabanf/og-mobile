import { Suspense } from 'react';
import { TENANTS } from '../../../_data';
import View from './View';

export function generateStaticParams() {
  return TENANTS.map((t) => ({ tenant: t.slug }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
