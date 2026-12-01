'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  DEFAULT_LOCALE,
  isNonDefaultLocale,
  localizeRoute,
  stripLocalePrefix,
} from '@/config/i18n';
import { getStoredPreferredLocale } from '@/lib/locale-preference';

interface LocalePreferenceRedirectProps {
  locale?: string;
}

/**
 * Automatically restores a returning visitor's saved language preference when
 * landing on an unprefixed English route (e.g. `/` -> `/hi` or `/docs` -> `/zh-cn/docs`).
 * Search crawlers have no localStorage state and remain unaffected.
 * Explicitly selecting English writes `'en'` before navigation, preventing redirect loops.
 */
export function LocalePreferenceRedirect({
  locale = DEFAULT_LOCALE,
}: LocalePreferenceRedirectProps) {
  const router = useRouter();
  const pathname = usePathname();

  React.useEffect(() => {
    if (locale !== DEFAULT_LOCALE) return;

    const saved = getStoredPreferredLocale();
    if (!saved || !isNonDefaultLocale(saved)) return;

    const { locale: routeLocale, canonicalPath } = stripLocalePrefix(pathname);
    if (routeLocale !== DEFAULT_LOCALE) return;

    const targetHref = localizeRoute(canonicalPath, saved);
    if (targetHref !== pathname) {
      router.replace(targetHref);
    }
  }, [locale, pathname, router]);

  return null;
}

/** Backwards-compatible alias kept for portal call sites. */
export const DocsPortalRedirect = LocalePreferenceRedirect;
