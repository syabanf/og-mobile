import { Suspense } from 'react';
import { EVENTS } from '@/lib/data';
import View from './View';

/** Seed events. Draft events the admin adds (state.items.adminEvents) render at runtime. */
export function generateStaticParams() {
  return EVENTS.map((e) => ({ code: e.code }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
