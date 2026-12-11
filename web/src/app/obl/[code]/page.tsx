import { Suspense } from 'react';
import { EVENTS } from '@/lib/data';
import EventView from './EventView';

export function generateStaticParams() {
  return EVENTS.map((e) => ({ code: e.code }));
}

export default function Page() {
  return <Suspense fallback={null}><EventView /></Suspense>;
}
