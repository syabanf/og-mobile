import type { Metadata, Viewport } from 'next';
import { Barlow, IBM_Plex_Mono } from 'next/font/google';
import { StoreProvider } from '@/lib/store';
import SwRegister from '@/components/SwRegister';
import './globals.css';

const barlow = Barlow({ variable: '--font-barlow', subsets: ['latin'], weight: ['400', '500', '600', '700'] });
const mono = IBM_Plex_Mono({ variable: '--font-mono', subsets: ['latin'], weight: ['500', '600'] });

export const metadata: Metadata = {
  title: 'OurGames · Our Basketball League',
  description: 'Satu akun OG untuk pemain, wali, coach, klub dan mitra OBL.',
  appleWebApp: { capable: true, title: 'OurGames', statusBarStyle: 'black-translucent' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' }
};

export const viewport: Viewport = {
  themeColor: '#0E0D0C',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${barlow.variable} ${mono.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
        <SwRegister />
      </body>
    </html>
  );
}
