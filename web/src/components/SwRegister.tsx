'use client';

import { useEffect } from 'react';

/** Registers /sw.js in production builds so the app installs and opens offline. */
export default function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
    }
  }, []);
  return null;
}
