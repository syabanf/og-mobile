'use client';

import { useParams } from 'next/navigation';
import { RecordForm } from '@/components/forms';
import { NoAccess } from '@/components/notices';
import { canEdit } from '@/lib/access';
import { COLLS } from '@/lib/collections';
import { find } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function EditPage() {
  const { coll, id } = useParams<{ coll: string; id: string }>();
  const { data, role } = useStore();
  const row = find(data, coll, decodeURIComponent(id));
  if (!row || COLLS[coll].noCreate || !canEdit(role, coll)) return <NoAccess />;
  return <RecordForm coll={coll} row={row} />;
}
