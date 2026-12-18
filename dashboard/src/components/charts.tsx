import Link from 'next/link';
import { fmt } from '@/lib/format';

interface Point { label: string; value: number; href: string; /** Teks lengkap untuk tooltip dan pembaca layar. */ full?: string }

/** Batas atas sumbu yang habis dibagi empat garis bantu. */
const niceMax = (n: number) => { for (let unit = 1; ; unit *= 10) for (const k of [1, 2, 2.5, 5]) if (Number.isInteger(k * unit) && k * unit * 4 >= n) return k * unit * 4; };

/** Kolom per hari. Satu kolom membuka daftar data hari itu. */
export function Columns({ points, unit, every = 1 }: { points: Point[]; unit: string; every?: number }) {
  const max = niceMax(Math.max(1, ...points.map((p) => p.value)));
  return (
    <div className="plot">
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="gridline" style={{ bottom: `${i * 25}%` }}><span className="num">{fmt((max / 4) * i)}</span></div>)}
      <div className="cols">
        {points.map((p, i) => (
          <Link key={p.label} className="col" href={p.href} aria-label={`${p.full ?? p.label}: ${fmt(p.value)} ${unit}`}>
            <i style={{ height: `${(p.value / max) * 100}%`, animationDelay: `${i * 12}ms` }} />
            <span className="tip" aria-hidden="true">{p.full ?? p.label}: <span className="num">{fmt(p.value)}</span> {unit}</span>
            {(points.length - 1 - i) % every === 0 && <span className={`x ${((points.length - 1 - i) / every) % 2 ? 'alt' : ''}`} aria-hidden="true">{p.label}</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Batang mendatar. `max` dipakai untuk kapasitas (kuota, kursi); tanpa itu skala ikut nilai terbesar. */
export function Bars({ items, show = fmt }: { items: (Point & { max?: number; note?: string })[]; show?: (n: number) => string }) {
  const top = Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="bars">
      {items.map((i) => (
        <Link key={i.label} className="bar" href={i.href}>
          <span><span>{i.label}</span><span className="num">{show(i.value)}{i.max ? `/${show(i.max)}` : ''}{i.note && <span className="mut"> {i.note}</span>}</span></span>
          <span className="track"><i style={{ width: `${Math.min(100, (i.value / (i.max || top)) * 100)}%` }} /></span>
        </Link>
      ))}
    </div>
  );
}
