import * as React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { GithubIcon, LogoMark } from '@/components/ui/icons';
import { FooterLanguageLinks } from '@/components/docs/docs-link';
import { navigationConfig } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { DEFAULT_LOCALE, localizeRoute } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';

interface FooterProps {
  locale?: string;
}

export function Footer({ locale = DEFAULT_LOCALE }: FooterProps = {}) {
  const dict = getUiDictionary(locale);

  return (
    <footer className="border-border/80 bg-background/60 w-full border-t backdrop-blur-sm">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand Column */}
          <div className="col-span-2 flex flex-col space-y-4">
            <Link
              href={localizeRoute('/', locale)}
              className="flex items-center space-x-2.5"
              aria-label={dict.nav.homeAriaLabel}
            >
              <LogoMark className="text-foreground h-6 w-auto" />
              <span className="text-foreground text-lg font-bold">
                Frozen<span className="text-frozen-cyan">Lab</span>
              </span>
            </Link>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              {dict.footer.tagline}
            </p>
            <div className="text-muted-foreground flex items-center space-x-3 pt-2 text-xs">
              <Link
                href={siteConfig.links.github}
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground flex items-center gap-1.5 transition-colors"
              >
                <GithubIcon className="h-4 w-4" />
                <span>github.com/frozenlabx</span>
              </Link>
            </div>
          </div>

          {/* Navigation Categories */}
          {navigationConfig.footerNav.map((col) => {
            const categoryLabel = dict.nav.footerCategories[col.category] ?? col.category;

            return (
              <div key={col.category} className="flex flex-col space-y-3">
                <span className="text-foreground text-xs font-semibold tracking-wider uppercase">
                  {categoryLabel}
                </span>
                <ul className="space-y-2 text-sm">
                  {col.items.map((item) => {
                    const itemLabel = dict.nav.footerItems[item.title] ?? item.title;
                    const resolvedHref = item.external
                      ? item.href
                      : localizeRoute(item.href, locale);

                    return (
                      <li key={item.title}>
                        <Link
                          href={resolvedHref}
                          target={item.external ? '_blank' : undefined}
                          rel={item.external ? 'noreferrer' : undefined}
                          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
                        >
                          <span>{itemLabel}</span>
                          {item.external && (
                            <ExternalLink className="h-3 w-3 opacity-60" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Bottom Bar */}
        <div className="border-border/60 text-muted-foreground mt-12 flex flex-col items-center justify-between gap-4 border-t pt-6 text-xs sm:flex-row">
          <p>
            {dict.footer.licensePrefix}{' '}
            <Link
              href="https://github.com/frozenlabx/frozenlab-web/blob/main/LICENSE"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground underline"
            >
              {dict.footer.licenseName}
            </Link>
            .
          </p>
          <nav
            aria-label={dict.footer.languageNavAriaLabel}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]"
          >
            <FooterLanguageLinks
              locale={locale}
              ariaLabel={dict.footer.languageNavAriaLabel}
            />
            <span className="text-muted-foreground/40">&middot;</span>
            <span className="text-muted-foreground/80 font-mono">
              {dict.footer.staticBadge}
            </span>
          </nav>
        </div>
      </div>
    </footer>
  );
}
