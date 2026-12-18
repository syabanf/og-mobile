import { Suspense } from 'react';
import Shell from '@/components/Shell';

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return <Suspense><Shell>{children}</Shell></Suspense>;
}
