import { Suspense } from 'react';
import SuksesView from './SuksesView';

export default function Page() {
  return <Suspense fallback={null}><SuksesView /></Suspense>;
}
