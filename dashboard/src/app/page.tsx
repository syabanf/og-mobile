'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui';
import { ROLES } from '@/lib/access';
import { BASE } from '@/lib/base';
import { setRole, useStore } from '@/lib/store';
import type { Role } from '@/lib/types';

const ICONS: Record<Role, string> = { admin: 'shield', finance: 'wallet', klub: 'users', tenant: 'box' };

export default function Login() {
  const router = useRouter();
  const { state } = useStore();
  return (
    <div className="login">
      <section className="poster">
        <Image src={`${BASE}/img/game.jpg`} alt="" fill priority sizes="60vw" />
        <div className="stack">
          <span className="lbl" style={{ color: '#F29A74' }}>Our Basketball League</span>
          <h1>Dashboard OurGames</h1>
          <p style={{ fontSize: 17, color: '#E4DFD9' }}>Kelola pendaftaran, laga, kelas dan keuangan Musim Perdana 2026/27 dari satu tempat.</p>
        </div>
      </section>
      <main className="stack" style={{ justifyContent: 'center', maxWidth: 560, width: '100%', margin: '0 auto', padding: '12px 0' }}>
        <h2 style={{ fontSize: 26 }}>Masuk sebagai</h2>
        <p className="mut">Ini versi demo. Pilih peran tanpa kata sandi; perubahan tersimpan di browser ini.</p>
        {(Object.keys(ROLES) as Role[]).map((r) => (
          <button key={r} type="button" className="card row" style={{ textAlign: 'left' }} onClick={() => { setRole(r); router.push('/ringkasan'); }}>
            <span className="tile"><Icon name={ICONS[r]} /></span>
            <span className="grow"><b style={{ display: 'block', fontSize: 16 }}>{ROLES[r].label}</b><span className="mut sm">{ROLES[r].scope}</span></span>
            {state.role === r ? <span className="tag ok">Sedang dipakai</span> : <Icon name="chevron" size={18} />}
          </button>
        ))}
      </main>
    </div>
  );
}
