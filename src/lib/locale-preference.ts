'use client';

import * as React from 'react';
import { DEFAULT_LOCALE, isValidLocale } from '@/config/i18n';

export const LOCALE_STORAGE_KEY = 'frozenlab-preferred-locale';
const LOCALE_CHANGE_EVENT = 'frozenlab:locale-change';

/**
 * Reads the user's saved documentation language preference from localStorage.
 * Returns `null` on server or when no valid preference has been stored.
 */
export function getStoredPreferredLocale(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (!raw) return null;
    const normalized = raw.toLowerCase();
    return isValidLocale(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

/**
 * Persists the user's chosen language preference to localStorage and broadcasts
 * the update to all mounted client components in the current tab.
 */
export function savePreferredLocale(locale: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  const normalized = locale.toLowerCase();
  if (!isValidLocale(normalized)) {
    return;
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, normalized);
    window.dispatchEvent(
      new CustomEvent<string>(LOCALE_CHANGE_EVENT, { detail: normalized }),
    );
  } catch {
    // Graceful no-op when storage is unavailable (e.g. strict privacy modes)
  }
}

/**
 * Resolves the active UI/navigation locale while keeping SSR hydration deterministic:
 * - On non-default localized docs routes (`/hi/docs/...`, `/zh-cn/docs/...`), follows URL locale.
 * - On unprefixed routes (`/`, `/projects`, `/blog`, `/about`, or initial SSR), uses the saved
 *   localStorage preference after client mount without overwriting it with `'en'`.
 */
export function usePreferredLocale(
  routeLocale: string = DEFAULT_LOCALE,
  options: { isDocsRoute?: boolean } = {},
): string {
  const { isDocsRoute = false } = options;
  const [storedLocale, setStoredLocale] = React.useState<string | null>(null);

  React.useEffect(() => {
    setStoredLocale(getStoredPreferredLocale());

    const handleLocaleChange = (event: Event) => {
      const custom = event as CustomEvent<string>;
      if (typeof custom.detail === 'string' && isValidLocale(custom.detail)) {
        setStoredLocale(custom.detail);
      } else {
        setStoredLocale(getStoredPreferredLocale());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === LOCALE_STORAGE_KEY) {
        setStoredLocale(getStoredPreferredLocale());
      }
    };

    window.addEventListener(LOCALE_CHANGE_EVENT, handleLocaleChange);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(LOCALE_CHANGE_EVENT, handleLocaleChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const normalizedRoute = routeLocale.toLowerCase();

  // Explicit non-default locale URL always takes precedence
  if (normalizedRoute !== DEFAULT_LOCALE) {
    return normalizedRoute;
  }

  // On documentation routes (`/docs/...`), URL `'en'` governs unless redirected at portal entry
  if (isDocsRoute) {
    return normalizedRoute;
  }

  // On marketing / home routes (`/`), honor saved preference so UI & docs links stay sticky
  return storedLocale ?? normalizedRoute;
}
