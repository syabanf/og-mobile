export type Role = 'admin' | 'finance' | 'klub' | 'tenant';
export type Value = string | number | boolean;
export type Row = { id: string } & Record<string, Value | undefined>;
export type Data = Record<string, Row[]>;

export interface Log { at: string; role: Role; text: string; coll?: string; row?: string }

export interface State {
  role: Role | null;
  data: Data;
  /** Terbaru di atas. Setiap perubahan dari dashboard menulis satu baris. */
  log: Log[];
  /** Syarat gate yang sudah dicentang, kunci "G1:0". */
  gates: Record<string, boolean>;
  /** Fitur berbayar yang dinyalakan setelah Finance menyetujui. */
  paid: Record<string, boolean>;
  lastBackup: string;
}

export const text = (v: Value | undefined) => (v === undefined ? '' : String(v));
export const num = (v: Value | undefined) => Number(v ?? 0);
