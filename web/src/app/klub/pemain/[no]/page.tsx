import { Suspense } from 'react';
import { SQUAD } from '../../_parts';
import View from './View';

export function generateStaticParams() {
  return SQUAD.map(([no]) => ({ no: String(no) }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
