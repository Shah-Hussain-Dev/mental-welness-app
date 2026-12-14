'use client';

import { useEffect } from 'react';
import { BRAND_CONFIG } from '@/config/brand';

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const cleanupOldCaches = async () => {
      if (!('caches' in window)) return;
      try {
        const keys = await window.caches.keys();
        await Promise.all(
          keys
            .filter((key) => key !== BRAND_CONFIG.pwa.cacheName)
            .map((key) => window.caches.delete(key))
        );
      } catch {
        // ignore
      }
    };

    cleanupOldCaches();

    const hadController = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      if (!hadController) return;
      if (window.sessionStorage.getItem('yh_sw_reloaded') === '1') return;
      window.sessionStorage.setItem('yh_sw_reloaded', '1');
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => reg.update().catch(() => {}))
      .catch((err) => {
        console.warn('Service worker registration skipped:', err);
      });

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  return null;
}
