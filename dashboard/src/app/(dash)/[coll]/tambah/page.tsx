'use client';

import { useParams, useSearchParams } from 'next/navigation';
import { RecordForm } from '@/components/forms';
import { NoAccess } from '@/components/notices';
import { canEdit } from '@/lib/access';
import { COLLS } from '@/lib/collections';
import { useStore } from '@/lib/store';

/** Parameter alamat mengisi formulir di awal, misalnya ?club=garuda dari halaman klub. */
export default function CreatePage() {
  const { coll } = useParams<{ coll: string }>();
  const params = useSearchParams();
  const { role } = useStore();
  const def = COLLS[coll];
  if (!def || def.noCreate || !canEdit(role, coll)) return <NoAccess />;
  const preset = Object.fromEntries([...params].filter(([k]) => def.fields.some((f) => f.key === k && !f.ro)));
  return <RecordForm coll={coll} preset={preset} />;
}
