import { Suspense } from 'react';
import View from './View';

/** Seeded sign-up numbers (lib/store SEED registrations and queue). New ones still render at runtime. */
export function generateStaticParams() {
  return ['REG-7KQ4', 'REG-2M8D', 'REG-5T1L', 'REG-9P3W', 'REG-1C6H'].map((regNo) => ({ regNo }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
