import { Suspense } from 'react';
import View from './View';

/** Voucher codes are created during the demo, so only a sample code is known at build time. Other codes render on demand. */
export function generateStaticParams() {
  return [{ code: 'OG-DEMO1' }];
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
