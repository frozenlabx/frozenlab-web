'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, ChevronDown, Globe, Languages } from 'lucide-react';
import {
  getLocaleConfig,
  localizeRoute,
  stripLocalePrefix,
  SUPPORTED_LOCALES,
} from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { savePreferredLocale, usePreferredLocale } from '@/lib/locale-preference';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  locale?: string;
  /** Map of canonical doc paths (e.g. `/docs/vetrolog`) -> locale codes that translated it */
  translatedMap?: Record<string, string[]>;
  variant?: 'sidebar' | 'portal' | 'header' | 'mobile';
}

function getTargetHrefForPath(canonicalPath: string, targetLocale: string): string {
  return localizeRoute(canonicalPath || '/', targetLocale);
}

/**
 * Crawlable `<Link>` language switcher supporting multiple frontend placements
 * while persisting user language choice in `localStorage` across navigation.
 */
export function LanguageSwitcher({
  locale,
  translatedMap,
  variant = 'sidebar',
}: LanguageSwitcherProps) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const { locale: routeLocale, canonicalPath } = stripLocalePrefix(pathname);
  const isDocsRoute = canonicalPath === '/docs' || canonicalPath.startsWith('/docs/');
  const activeLocale = usePreferredLocale(locale ?? routeLocale, { isDocsRoute });
  const currentConfig = getLocaleConfig(activeLocale);
  const dict = getUiDictionary(activeLocale);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleSelectLocale = (targetCode: string) => {
    savePreferredLocale(targetCode);
    setOpen(false);
  };

  const translatedLocales = translatedMap?.[canonicalPath];

  if (variant === 'portal') {
    return (
      <nav
        aria-label={dict.docs.selectLanguageAriaLabel}
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-muted-foreground mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase">
          <Languages className="text-frozen-cyan h-3.5 w-3.5" />
          <span>{dict.docs.languageLabel}:</span>
        </span>
        {SUPPORTED_LOCALES.map((item) => {
          const isActive = item.code === currentConfig.code;
          const targetHref = localizeRoute('/docs', item.code);
          return (
            <Link
              key={item.code}
              href={targetHref}
              hrefLang={item.hreflang}
              lang={item.htmlLang}
              onClick={() => handleSelectLocale(item.code)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all',
                isActive
                  ? 'border-frozen-cyan/60 bg-frozen-secondary text-frozen-cyan shadow-sm'
                  : 'border-border bg-card/60 text-muted-foreground hover:border-frozen-cyan/40 hover:text-foreground',
              )}
            >
              <span>{item.nativeName}</span>
              <span className="text-[10px] opacity-60">{item.code}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  if (variant === 'mobile') {
    return (
      <div className="space-y-2">
        <div className="text-muted-foreground flex items-center gap-1.5 px-2 font-mono text-[11px] tracking-wider uppercase">
          <Globe className="text-frozen-cyan h-3.5 w-3.5" />
          <span>{dict.docs.languageLabel}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 px-1">
          {SUPPORTED_LOCALES.map((item) => {
            const isActive = item.code === currentConfig.code;
            const targetHref = getTargetHrefForPath(canonicalPath, item.code);
            return (
              <Link
                key={item.code}
                href={targetHref}
                hrefLang={item.hreflang}
                lang={item.htmlLang}
                onClick={() => handleSelectLocale(item.code)}
                className={cn(
                  'flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors',
                  isActive
                    ? 'border-frozen-cyan/60 bg-frozen-secondary text-frozen-cyan font-semibold'
                    : 'border-border/80 bg-card/50 text-foreground/85 hover:border-frozen-cyan/40 hover:text-foreground',
                )}
              >
                <span className="truncate">{item.nativeName}</span>
                <span className="text-muted-foreground ml-1 font-mono text-[10px] uppercase">
                  {item.code}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    );
  }

  if (variant === 'header') {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="border-border/80 bg-card/60 text-muted-foreground hover:border-frozen-cyan/50 hover:bg-frozen-secondary/50 hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors"
          aria-expanded={open}
          aria-label={dict.docs.selectLanguageAriaLabel}
          title={dict.docs.selectLanguageAriaLabel}
        >
          <Globe className="text-frozen-cyan h-3.5 w-3.5 shrink-0" />
          <span className="text-foreground hidden sm:inline">
            {currentConfig.nativeName}
          </span>
          <span className="font-mono text-[10px] uppercase sm:hidden">
            {currentConfig.code}
          </span>
          <ChevronDown
            className={cn(
              'h-3 w-3 opacity-70 transition-transform',
              open && 'rotate-180',
            )}
          />
        </button>

        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <div
              role="menu"
              aria-label={dict.docs.selectLanguageAriaLabel}
              className="animate-in fade-in-50 zoom-in-95 border-border bg-popover/95 absolute top-full right-0 z-50 mt-2 w-56 space-y-1 rounded-xl border p-1.5 shadow-xl backdrop-blur-xl duration-150"
            >
              <div className="text-muted-foreground border-border/60 mb-1 border-b px-2.5 py-1.5 font-mono text-[10px] tracking-wider uppercase">
                {dict.docs.languageLabel}
              </div>
              {SUPPORTED_LOCALES.map((item) => {
                const isActive = item.code === currentConfig.code;
                const targetHref = getTargetHrefForPath(canonicalPath, item.code);

                return (
                  <Link
                    key={item.code}
                    role="menuitem"
                    href={targetHref}
                    hrefLang={item.hreflang}
                    lang={item.htmlLang}
                    onClick={() => handleSelectLocale(item.code)}
                    className={cn(
                      'flex items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors',
                      isActive
                        ? 'bg-frozen-secondary text-frozen-cyan font-semibold'
                        : 'text-foreground/90 hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <div className="flex flex-col truncate">
                      <span className="font-medium">{item.nativeName}</span>
                      <span className="text-muted-foreground/75 text-[10px]">
                        {item.englishName} ({item.code})
                      </span>
                    </div>
                    {isActive && (
                      <Check className="text-frozen-cyan ml-2 h-3.5 w-3.5 shrink-0" />
                    )}
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative mb-3 w-full">
      <div className="text-muted-foreground mb-1.5 px-1 font-mono text-[11px] tracking-wider uppercase">
        {dict.docs.languageLabel}
      </div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="border-border bg-card/80 hover:border-frozen-cyan/50 hover:bg-frozen-secondary/50 flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs shadow-sm transition-all"
        aria-expanded={open}
        aria-label={dict.docs.selectLanguageAriaLabel}
      >
        <div className="flex items-center gap-2 truncate">
          <Languages className="text-frozen-cyan h-3.5 w-3.5 shrink-0" />
          <span className="text-foreground truncate font-semibold">
            {currentConfig.nativeName}
          </span>
          <span className="text-muted-foreground font-mono text-[10px] uppercase">
            {currentConfig.code}
          </span>
        </div>
        <ChevronDown
          className={cn(
            'text-muted-foreground ml-2 h-3.5 w-3.5 shrink-0 transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="animate-in fade-in-50 zoom-in-95 border-border bg-popover/95 absolute top-full right-0 left-0 z-50 mt-1.5 max-h-64 space-y-1 overflow-y-auto rounded-lg border p-1.5 shadow-xl backdrop-blur-xl duration-150">
            {SUPPORTED_LOCALES.map((item) => {
              const isActive = item.code === currentConfig.code;
              const targetHref = localizeRoute(canonicalPath, item.code);
              const isTranslated = translatedLocales
                ? translatedLocales.includes(item.code)
                : true;

              return (
                <Link
                  key={item.code}
                  href={targetHref}
                  hrefLang={item.hreflang}
                  lang={item.htmlLang}
                  onClick={() => handleSelectLocale(item.code)}
                  className={cn(
                    'flex items-center justify-between rounded-md p-2 text-xs transition-colors',
                    isActive
                      ? 'bg-frozen-secondary text-frozen-cyan font-semibold'
                      : 'text-foreground/90 hover:bg-muted hover:text-foreground',
                  )}
                >
                  <div className="flex flex-col truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium">{item.nativeName}</span>
                      {!isTranslated && (
                        <span className="border-border/80 text-muted-foreground py-0.2 rounded border px-1 text-[9px]">
                          {dict.docs.fallbackBadge}
                        </span>
                      )}
                    </div>
                    <span className="text-muted-foreground/75 text-[10px]">
                      {item.englishName}
                    </span>
                  </div>
                  {isActive && (
                    <Check className="text-frozen-cyan ml-2 h-3.5 w-3.5 shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
