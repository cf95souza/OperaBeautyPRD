import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const PwaInstallContext = createContext(null);

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

export const PwaInstallProvider = ({ children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true
    );
  });
  const [isRelatedAppInstalled, setIsRelatedAppInstalled] = useState(false);
  const [versionTick, setVersionTick] = useState(0);

  const isIos = (() => {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent || '';
    const isAppleMobile = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
    const isIpadOs =
      window.navigator.platform === 'MacIntel' &&
      Number(window.navigator.maxTouchPoints || 0) > 1;
    return isAppleMobile || isIpadOs;
  })();

  const isSafariIos = (() => {
    if (!isIos || typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent || '';
    // No iOS, todos os navegadores usam WebKit, mas o guia de compartilhamento funciona no Safari
    return !/crios|fxios|opios|edgios/i.test(ua) || /safari/i.test(ua);
  })();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayChange = (e) => {
      if (e.matches) setIsStandalone(true);
    };
    mediaQuery?.addEventListener?.('change', handleDisplayChange);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setVersionTick((t) => t + 1);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (typeof navigator !== 'undefined' && typeof navigator.getInstalledRelatedApps === 'function') {
      navigator
        .getInstalledRelatedApps()
        .then((apps) => {
          if (Array.isArray(apps) && apps.length > 0) {
            setIsRelatedAppInstalled(true);
          }
        })
        .catch(() => {});
    }

    return () => {
      mediaQuery?.removeEventListener?.('change', handleDisplayChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const isInstalledGlobally = isStandalone || isRelatedAppInstalled;

  const isScopeDismissedOrInstalled = useCallback(
    (scope) => {
      if (typeof window === 'undefined' || !scope) return true;
      try {
        if (localStorage.getItem(`opera_pwa_installed:${scope}`) === '1') {
          return true;
        }
        const dismissedRaw = localStorage.getItem(`opera_pwa_dismissed_at:${scope}`);
        if (dismissedRaw) {
          const dismissedAt = Number(dismissedRaw);
          if (!Number.isNaN(dismissedAt) && Date.now() - dismissedAt < THREE_DAYS_MS) {
            return true;
          }
        }
      } catch {
        return false;
      }
      return false;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [versionTick]
  );

  const canShowInstallPrompt = useCallback(
    (scope) => {
      if (isInstalledGlobally) return false;
      if (isScopeDismissedOrInstalled(scope)) return false;
      return Boolean(deferredPrompt) || isSafariIos;
    },
    [isInstalledGlobally, isScopeDismissedOrInstalled, deferredPrompt, isSafariIos]
  );

  const dismissInstallPrompt = useCallback((scope) => {
    if (typeof window !== 'undefined' && scope) {
      try {
        localStorage.setItem(`opera_pwa_dismissed_at:${scope}`, String(Date.now()));
      } catch {
        // Ignora erro de storage
      }
    }
    setVersionTick((t) => t + 1);
  }, []);

  const markInstalled = useCallback((scope) => {
    if (typeof window !== 'undefined' && scope) {
      try {
        localStorage.setItem(`opera_pwa_installed:${scope}`, '1');
      } catch {
        // Ignora erro de storage
      }
    }
    setDeferredPrompt(null);
    setVersionTick((t) => t + 1);
  }, []);

  const triggerNativeInstall = useCallback(
    async (scope) => {
      if (!deferredPrompt) return { outcome: 'unavailable' };
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          markInstalled(scope);
          return { outcome: 'accepted' };
        }
        dismissInstallPrompt(scope);
        return { outcome: 'dismissed' };
      } catch {
        return { outcome: 'error' };
      }
    },
    [deferredPrompt, markInstalled, dismissInstallPrompt]
  );

  return (
    <PwaInstallContext.Provider
      value={{
        isStandalone: isInstalledGlobally,
        isIos: isSafariIos,
        hasNativePrompt: Boolean(deferredPrompt),
        canShowInstallPrompt,
        triggerNativeInstall,
        dismissInstallPrompt,
        markInstalled,
      }}
    >
      {children}
    </PwaInstallContext.Provider>
  );
};

export const usePwaInstall = () => {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    return {
      isStandalone: false,
      isIos: false,
      hasNativePrompt: false,
      canShowInstallPrompt: () => false,
      triggerNativeInstall: async () => ({ outcome: 'unavailable' }),
      dismissInstallPrompt: () => {},
      markInstalled: () => {},
    };
  }
  return ctx;
};
