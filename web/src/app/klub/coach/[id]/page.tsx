import { Suspense } from 'react';
import View from './View';

export function generateStaticParams() {
  return ['dimas', 'rina', 'yudha'].map((id) => ({ id }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
