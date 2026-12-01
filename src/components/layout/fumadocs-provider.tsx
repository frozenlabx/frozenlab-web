'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { RootProvider } from 'fumadocs-ui/provider';
import type { I18nProviderProps } from 'fumadocs-ui/i18n';
import { DEFAULT_LOCALE, localizeDocsHref } from '@/config/i18n';
import { savePreferredLocale } from '@/lib/locale-preference';

interface FumadocsProviderProps {
  dir: 'ltr' | 'rtl';
  i18nProps: Omit<I18nProviderProps, 'onLocaleChange' | 'children'>;
  children: React.ReactNode;
}

/**
 * Client boundary for Fumadocs RootProvider so `onLocaleChange` stays inside Client Components
 * while keeping static export routing synchronized with `hideLocale: 'default-locale'`.
 */
export function FumadocsProvider({ dir, i18nProps, children }: FumadocsProviderProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Sync non-default URL locale visits (e.g. direct bookmark to `/hi/docs`) to localStorage,
  // without overwriting saved preferences when browsing English marketing pages.
  React.useEffect(() => {
    if (i18nProps.locale && i18nProps.locale !== DEFAULT_LOCALE) {
      savePreferredLocale(i18nProps.locale);
    }
  }, [i18nProps.locale]);

  const handleLocaleChange = React.useCallback(
    (nextLocale: string) => {
      savePreferredLocale(nextLocale);
      const targetHref = localizeDocsHref(pathname, nextLocale);
      router.push(targetHref);
    },
    [pathname, router],
  );

  return (
    <RootProvider
      dir={dir}
      search={{
        enabled: false, // Static deployment without server runtime route
      }}
      i18n={{
        ...i18nProps,
        onLocaleChange: handleLocaleChange,
      }}
    >
      {children}
    </RootProvider>
  );
}
