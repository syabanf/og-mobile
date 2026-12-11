import { Suspense } from 'react';
import Confirmation from './Confirmation';

/* Raka's seeded sign-up (store SEED). New sign-up numbers are created at runtime and render on demand. */
export function generateStaticParams() {
  return [{ regNo: 'REG-7KQ4' }];
}

export default function Page() {
  return <Suspense fallback={null}><Confirmation /></Suspense>;
}
