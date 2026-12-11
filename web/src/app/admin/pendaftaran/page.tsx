import { Suspense } from 'react';
import Queue from './Queue';

/** Queue reads ?status, ?event and ?sumber, so it renders inside Suspense. */
export default function Page() {
  return <Suspense fallback={null}><Queue /></Suspense>;
}
