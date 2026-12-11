import { Suspense } from 'react';
import { METRICS } from '../_metrics';
import View from './View';

export function generateStaticParams() {
  return METRICS.map((m) => ({ metric: m.id }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
