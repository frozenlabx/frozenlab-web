import * as React from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { getTranslatedLocalesForPage, source } from '@/lib/source';
import { getUiDictionary } from '@/lib/i18n-ui';
import { DEFAULT_LOCALE, localizeDocsHref, localizeRoute } from '@/config/i18n';
import { ProjectSelector } from '@/components/docs/project-selector';
import { LanguageSwitcher } from '@/components/docs/language-switcher';
import { siteConfig } from '@/config/site';
import { LogoMark } from '@/components/ui/icons';

interface DocsShellProps {
  locale: string;
  children: React.ReactNode;
}

/**
 * Shared documentation layout shell parameterized by locale.
 * Renders the locale-specific page tree, crawlable LanguageSwitcher, and locale-sticky ProjectSelector.
 */
export function DocsShell({ locale, children }: DocsShellProps) {
  const dict = getUiDictionary(locale);

  // Build map of canonical doc URL -> locale codes with real translations
  const translatedMap: Record<string, string[]> = {};
  for (const page of source.getPages(DEFAULT_LOCALE)) {
    const canonicalDocPath = localizeDocsHref(page.url, DEFAULT_LOCALE);
    translatedMap[canonicalDocPath] = getTranslatedLocalesForPage(page.path).map(
      (item) => item.code,
    );
  }

  return (
    <DocsLayout
      tree={source.getPageTree(locale)}
      githubUrl={siteConfig.links.github}
      i18n={false}
      nav={{
        url: localizeRoute('/', locale),
        title: (
          <div className="text-foreground flex items-center gap-2 text-sm font-bold tracking-tight">
            <LogoMark className="text-foreground h-5 w-auto" />
            <span>
              Frozen<span className="text-frozen-cyan">Lab</span>
              <span className="text-muted-foreground ml-1 font-mono text-xs font-normal">
                {dict.docs.navSubtitle}
              </span>
            </span>
          </div>
        ),
        children: (
          <div className="ml-auto flex items-center pr-1 md:hidden">
            <LanguageSwitcher
              locale={locale}
              translatedMap={translatedMap}
              variant="header"
            />
          </div>
        ),
      }}
      sidebar={{
        banner: (
          <div>
            <LanguageSwitcher locale={locale} translatedMap={translatedMap} />
            <ProjectSelector locale={locale} />
          </div>
        ),
      }}
    >
      {children}
    </DocsLayout>
  );
}
