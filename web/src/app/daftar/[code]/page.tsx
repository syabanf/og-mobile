import { Suspense } from 'react';
import { EVENTS } from '@/lib/data';
import SignupWizard from './SignupWizard';

export function generateStaticParams() {
  return EVENTS.map((e) => ({ code: e.code }));
}

export default function Page() {
  return <Suspense fallback={null}><SignupWizard /></Suspense>;
}
