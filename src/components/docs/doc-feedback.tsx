import * as React from 'react';
import Link from 'next/link';
import { Edit3, AlertCircle, Languages } from 'lucide-react';
import { LocaleActionLink } from '@/components/docs/docs-link';
import { siteConfig } from '@/config/site';
import { DEFAULT_LOCALE, localizeDocsHref, type LocaleConfig } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { cn } from '@/lib/utils';

interface DocFeedbackProps {
  locale?: string;
  filePath?: string;
  canonicalEnPath?: string;
  translatedLocales?: LocaleConfig[];
  isTranslated?: boolean;
  pageTitle?: string;
}

export function DocFeedback({
  locale = DEFAULT_LOCALE,
  filePath,
  canonicalEnPath,
  translatedLocales = [],
  isTranslated = true,
  pageTitle,
}: DocFeedbackProps) {
  const dict = getUiDictionary(locale);

  const editUrl =
    filePath && isTranslated
      ? `${siteConfig.links.repo}/blob/main/content/docs/${locale}/${filePath}`
      : filePath
        ? `${siteConfig.links.repo}/blob/main/content/docs/${DEFAULT_LOCALE}/${filePath}`
        : `${siteConfig.links.repo}/blob/main/content/docs/${DEFAULT_LOCALE}`;

  const translateUrl =
    filePath && !isTranslated
      ? `${siteConfig.links.repo}/new/main?filename=${encodeURIComponent(
          `content/docs/${locale}/${filePath}`,
        )}`
      : undefined;

  const issueLabel =
    locale !== DEFAULT_LOCALE
      ? `[Doc Issue][${locale}] ${pageTitle ?? 'Documentation feedback'}`
      : `[Doc Issue] ${pageTitle ?? 'Documentation feedback'}`;

  const issueUrl = `${siteConfig.links.repo}/issues/new?title=${encodeURIComponent(
    issueLabel,
  )}&labels=documentation`;

  return (
    <div className="border-border text-muted-foreground mt-12 space-y-4 border-t pt-6 text-xs">
      {canonicalEnPath && translatedLocales.length > 1 && (
        <nav
          aria-label={dict.docs.selectLanguageAriaLabel}
          className="flex flex-wrap items-center gap-2"
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Languages className="text-frozen-cyan h-3.5 w-3.5" />
            <span>{dict.docs.languageLabel}:</span>
          </span>
          {translatedLocales.map((item) => {
            const isActive = item.code === locale && isTranslated;
            return (
              <LocaleActionLink
                key={item.code}
                targetLocale={item.code}
                href={localizeDocsHref(canonicalEnPath, item.code)}
                hrefLang={item.hreflang}
                lang={item.htmlLang}
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[11px] transition-colors',
                  isActive
                    ? 'border-frozen-cyan/60 bg-frozen-secondary text-frozen-cyan font-semibold'
                    : 'border-border/80 hover:border-frozen-cyan/40 hover:text-foreground',
                )}
              >
                {item.nativeName}
              </LocaleActionLink>
            );
          })}
        </nav>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {translateUrl && (
            <Link
              href={translateUrl}
              target="_blank"
              rel="noreferrer"
              className="text-frozen-cyan inline-flex items-center gap-1.5 font-medium transition-opacity hover:opacity-80"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{dict.docs.translateOnGithub}</span>
            </Link>
          )}
          <Link
            href={editUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-frozen-cyan inline-flex items-center gap-1.5 transition-colors"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>
              {isTranslated ? dict.docs.editOnGithub : dict.docs.editEnglishOnGithub}
            </span>
          </Link>
        </div>

        <Link
          href={issueUrl}
          target="_blank"
          rel="noreferrer"
          className="hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
        >
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{dict.docs.reportIssue}</span>
        </Link>
      </div>
    </div>
  );
}
