'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COLLS } from '@/lib/collections';
import { find, rowHref } from '@/lib/format';
import { pageLabel } from '@/lib/nav';
import { useStore } from '@/lib/store';

export function Breadcrumbs() {
  const { data, all } = useStore();
  const [, first, second, third] = usePathname().split('/').map(decodeURIComponent);
  if (first === 'ringkasan') return null;

  const def = COLLS[first];
  const row = def && second && find(data, first, second);
  const trail: [label: string, href: string][] = [['Ringkasan', '/ringkasan'], [def?.title ?? pageLabel('/' + first) ?? 'Tidak ditemukan', '/' + first]];
  if (second === 'tambah') trail.push([`Tambah ${def?.one ?? ''}`, '']);
  else if (row) trail.push([def.label(row, all), rowHref(first, second)]);
  if (third === 'ubah') trail.push(['Ubah', '']);

  return (
    <nav aria-label="Breadcrumb" className="crumbs">
      <ol>
        {trail.map(([label, href], i) => <li key={label + i}>{i < trail.length - 1 ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}</li>)}
      </ol>
    </nav>
  );
}
