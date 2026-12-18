import { COLLS, show } from './collections';
import { TODAY } from './format';
import type { Data, Row } from './types';

/** Kutip tiap sel. Awalan = + - @ diberi petik supaya spreadsheet tidak menjalankannya sebagai rumus. */
const cell = (v: string) => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;

function toCsv(coll: string, rows: Row[], all: Data) {
  const { fields } = COLLS[coll];
  return [fields.map((f) => cell(f.label)), ...rows.map((r) => fields.map((f) => cell(['number', 'money', 'xp'].includes(f.type ?? '') ? String(f.calc ? f.calc(r, all) : r[f.key] ?? '') : show(f, r, all))))].map((l) => l.join(',')).join('\r\n');
}
export function download(coll: string, rows: Row[], all: Data) {
  const url = URL.createObjectURL(new Blob(['\ufeff' + toCsv(coll, rows, all)], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `obl-${coll}-${TODAY}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
