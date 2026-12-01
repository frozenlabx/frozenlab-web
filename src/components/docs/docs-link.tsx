'use client';

import * as React from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname } from 'next/navigation';
import {
  localizeDocsHref,
  localizeRoute,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
} from '@/config/i18n';
import { savePreferredLocale, usePreferredLocale } from '@/lib/locale-preference';
import { cn } from '@/lib/utils';

type AnchorProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>;

interface DocsLinkProps extends LinkProps, AnchorProps {
  locale?: string;
  children: React.ReactNode;
}

/**
 * Hydration-safe link to documentation pages.
 * Renders the canonical `/docs/...` or locale-prefixed URL based on explicit `locale` prop
 * or client navigation state + saved preference.
 */
export function DocsLink({ href, locale, children, ...props }: DocsLinkProps) {
  const pathname = usePathname();
  const { locale: routeLocale, canonicalPath } = stripLocalePrefix(pathname);
  const isDocsRoute = canonicalPath === '/docs' || canonicalPath.startsWith('/docs/');
  const preferredLocale = usePreferredLocale(locale ?? routeLocale, { isDocsRoute });
  const activeLocale = locale ?? preferredLocale;

  const resolvedHref =
    typeof href === 'string' ? localizeDocsHref(href, activeLocale) : href;

  return (
    <Link href={resolvedHref} {...props}>
      {children}
    </Link>
  );
}

interface LocaleActionLinkProps extends LinkProps, AnchorProps {
  targetLocale: string;
  children: React.ReactNode;
}

/**
 * Link that explicitly switches the user's persisted language preference when clicked
 * (used in Footer language selector, DocFeedback language pills, and TranslationBanner).
 */
export function LocaleActionLink({
  targetLocale,
  onClick,
  children,
  ...props
}: LocaleActionLinkProps) {
  const handleClick = React.useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      savePreferredLocale(targetLocale);
      onClick?.(event);
    },
    [onClick, targetLocale],
  );

  return (
    <Link {...props} onClick={handleClick}>
      {children}
    </Link>
  );
}

interface FooterLanguageLinksProps {
  locale?: string;
  ariaLabel: string;
}

/**
 * Keeps Footer language links pointing at the current page's translated counterpart
 * (instead of jumping across tabs) while persisting `localStorage` preference.
 */
export function FooterLanguageLinks({ locale, ariaLabel }: FooterLanguageLinksProps) {
  const pathname = usePathname();
  const { locale: routeLocale, canonicalPath } = stripLocalePrefix(pathname);
  const activeLocale = locale ?? routeLocale;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center gap-x-3 gap-y-1"
    >
      {SUPPORTED_LOCALES.map((loc) => {
        const isActive = loc.code === activeLocale;
        return (
          <LocaleActionLink
            key={loc.code}
            targetLocale={loc.code}
            href={localizeRoute(canonicalPath, loc.code)}
            hrefLang={loc.hreflang}
            lang={loc.htmlLang}
            className={cn(
              'transition-colors',
              isActive ? 'text-frozen-cyan font-semibold' : 'hover:text-frozen-cyan',
            )}
          >
            {loc.nativeName}
          </LocaleActionLink>
        );
      })}
    </div>
  );
}
