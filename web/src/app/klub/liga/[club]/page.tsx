import { Suspense } from 'react';
import { STANDINGS, clubSlug } from '../../_parts';
import View from './View';

export function generateStaticParams() {
  return STANDINGS.map(([name]) => ({ club: clubSlug(name) }));
}

export default function Page() {
  return <Suspense fallback={null}><View /></Suspense>;
}
