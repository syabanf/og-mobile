import type { Metadata, Viewport } from 'next';
import { Barlow, IBM_Plex_Mono } from 'next/font/google';
import { BASE } from '@/lib/base';
import './globals.css';

const barlow = Barlow({ variable: '--font-barlow', subsets: ['latin'], weight: ['400', '500', '600', '700'] });
const mono = IBM_Plex_Mono({ variable: '--font-mono', subsets: ['latin'], weight: ['500', '600'] });

export const metadata: Metadata = {
  title: { default: 'OurGames Dashboard', template: '%s · OurGames Dashboard' },
  description: 'Dashboard operasional Our Basketball League untuk admin, finance, klub dan tenant.',
  icons: { icon: `${BASE}/icon-192.png` }
};
export const viewport: Viewport = { themeColor: '#F4F2EF', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${barlow.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
