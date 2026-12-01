import * as React from 'react';
import Link from 'next/link';
import { Languages, GitPullRequest, ExternalLink } from 'lucide-react';
import { LocaleActionLink } from '@/components/docs/docs-link';
import { siteConfig } from '@/config/site';
import { getLocaleConfig } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';

interface TranslationBannerProps {
  locale: string;
  relativePath: string;
  canonicalEnglishPath: string;
}

/**
 * Displayed above English fallback content when a community translation does not yet exist.
 * Encourages open-source contributions with a direct link to create the translated MDX file on GitHub.
 */
export function TranslationBanner({
  locale,
  relativePath,
  canonicalEnglishPath,
}: TranslationBannerProps) {
  const localeConfig = getLocaleConfig(locale);
  const dict = getUiDictionary(locale);

  const title = dict.docs.fallbackBannerTitle.replace(
    '{language}',
    localeConfig.nativeName,
  );
  const description = dict.docs.fallbackBannerDescription.replace(
    /\{language\}/g,
    localeConfig.nativeName,
  );

  const translateUrl = `${siteConfig.links.repo}/new/main?filename=${encodeURIComponent(
    `content/docs/${localeConfig.code}/${relativePath}`,
  )}`;

  return (
    <div
      role="note"
      className="border-frozen-cyan/35 bg-frozen-secondary/40 mb-6 rounded-xl border p-4 shadow-sm backdrop-blur-sm"
    >
      <div className="flex items-start gap-3">
        <div className="bg-frozen-cyan/15 text-frozen-cyan mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
          <Languages className="h-4 w-4" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="text-foreground text-sm font-semibold">{title}</div>
          <p className="text-muted-foreground text-xs leading-relaxed">{description}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
            <Link
              href={translateUrl}
              target="_blank"
              rel="noreferrer"
              className="border-frozen-cyan/40 bg-frozen-cyan/10 text-frozen-cyan hover:bg-frozen-cyan/20 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-medium transition-colors"
            >
              <GitPullRequest className="h-3.5 w-3.5" />
              <span>{dict.docs.translateOnGithub}</span>
              <ExternalLink className="h-3 w-3 opacity-75" />
            </Link>
            <LocaleActionLink
              targetLocale="en"
              href={canonicalEnglishPath}
              hrefLang="en"
              lang="en"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
            >
              <span>{dict.docs.viewCanonicalEnglish}</span>
            </LocaleActionLink>
          </div>
        </div>
      </div>
    </div>
  );
}
