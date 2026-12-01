import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { AppImage as Image } from '@/components/ui/image';
import { getAllProjects } from '@/config/projects';
import {
  DEFAULT_LOCALE,
  getLocaleConfig,
  localizeDocsHref,
  localizeRoute,
  SUPPORTED_LOCALES,
} from '@/config/i18n';
import { getLocalizedProject, getUiDictionary } from '@/lib/i18n-ui';
import { getProjectTranslationStats } from '@/lib/source';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { JsonLd } from '@/components/seo/json-ld';
import { LanguageSwitcher } from '@/components/docs/language-switcher';
import { DocsPortalRedirect } from '@/components/docs/docs-portal-redirect';
import { siteConfig } from '@/config/site';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildHreflangLanguages,
  buildPageMetadata,
} from '@/lib/seo';
import {
  BookOpen,
  ArrowRight,
  GitPullRequest,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

export function generateDocsPortalMetadata(locale: string): Metadata {
  const dict = getUiDictionary(locale);
  const localizedPortalPath = localizeDocsHref('/docs', locale);

  return buildPageMetadata({
    title: dict.portal.metaTitle,
    description: dict.portal.metaDescription,
    pathname: localizedPortalPath,
    locale,
    alternatesLanguages: buildHreflangLanguages('/docs', [...SUPPORTED_LOCALES]),
    indexable: true,
  });
}

interface DocsPortalViewProps {
  locale: string;
}

export function DocsPortalView({ locale }: DocsPortalViewProps) {
  const projects = getAllProjects();
  const dict = getUiDictionary(locale);
  const localeConfig = getLocaleConfig(locale);
  const portalPath = localizeDocsHref('/docs', locale);

  return (
    <div className="flex min-h-screen flex-col">
      <DocsPortalRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `${dict.portal.metaTitle} | ${siteConfig.name}`,
              url: buildCanonicalUrl(portalPath),
              inLanguage: localeConfig.htmlLang,
              description: dict.portal.metaDescription,
              publisher: {
                '@id': `${siteConfig.url}/#organization`,
              },
            },
            buildBreadcrumbSchema([
              { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
              {
                name: dict.portal.title,
                url: buildCanonicalUrl(portalPath),
              },
            ]),
          ],
        }}
      />
      <Header locale={locale} />
      <main className="flex-1 py-12 md:py-20">
        <div className="container max-w-5xl">
          {/* Header */}
          <div className="mb-10">
            <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
              <BookOpen className="h-3.5 w-3.5" />
              <span>{dict.portal.eyebrow}</span>
            </div>
            <h1 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              {dict.portal.title}
            </h1>
            <p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
              {dict.portal.subtitle}
            </p>

            {/* Crawlable Language Switcher Bar */}
            <div className="border-border/70 bg-card/40 mt-6 rounded-xl border p-3.5 backdrop-blur-sm">
              <LanguageSwitcher locale={locale} variant="portal" />
            </div>
          </div>

          {/* Project Documentation Cards */}
          <div className="mb-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {projects.map((project) => {
              const projectDocsHref = localizeDocsHref(project.docsUrl, locale);
              const quickStartHref =
                project.slug === 'flutter-kick'
                  ? localizeDocsHref(`${project.docsUrl}/quickstart`, locale)
                  : project.slug === 'vetrolog'
                    ? localizeDocsHref(
                        `${project.docsUrl}/getting-started/quickstart`,
                        locale,
                      )
                    : localizeDocsHref(`${project.docsUrl}/getting-started`, locale);
              const localizedProject = getLocalizedProject(project, locale);
              const description =
                dict.portal.projectDescriptions[project.slug] ??
                localizedProject.description;
              const stats = getProjectTranslationStats(project.slug, locale);

              return (
                <div
                  key={project.id}
                  className="group border-border bg-card/60 hover:border-frozen-cyan/50 hover:bg-frozen-secondary/40 relative flex flex-col justify-between rounded-xl border p-6 shadow-sm backdrop-blur-sm transition-all"
                >
                  <div>
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="border-border bg-card/60 relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border p-1 shadow-sm">
                        <Image
                          src={project.logo}
                          alt=""
                          width={40}
                          height={40}
                          className="h-full w-full rounded-lg object-contain"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {locale !== DEFAULT_LOCALE && stats.total > 0 && (
                          <Badge variant="outline" className="text-[10px]">
                            {dict.portal.translationProgress
                              .replace('{translated}', String(stats.translated))
                              .replace('{total}', String(stats.total))}
                          </Badge>
                        )}
                        {project.releaseInfo && (
                          <Badge variant="alpha">v{project.releaseInfo.version}</Badge>
                        )}
                      </div>
                    </div>

                    <h2 className="text-foreground group-hover:text-frozen-cyan text-lg font-bold transition-colors">
                      {project.name}
                    </h2>
                    <div className="text-muted-foreground mt-0.5 mb-3 font-mono text-xs">
                      {localizedProject.category}
                    </div>
                    <p className="text-muted-foreground mb-6 line-clamp-3 text-xs leading-relaxed">
                      {description}
                    </p>
                  </div>

                  <div className="border-border/60 space-y-3 border-t pt-4">
                    <div className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                      {dict.portal.quickLinksLabel}
                    </div>
                    <ul className="text-muted-foreground space-y-1.5 text-xs">
                      <li>
                        <Link
                          href={quickStartHref}
                          className="hover:text-frozen-cyan inline-flex items-center gap-1 transition-colors"
                        >
                          <CheckCircle2 className="text-frozen-cyan h-3 w-3" />
                          <span>{dict.portal.gettingStarted}</span>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={projectDocsHref}
                          className="hover:text-frozen-cyan inline-flex items-center gap-1 transition-colors"
                        >
                          <FileText className="h-3 w-3 opacity-60" />
                          <span>{dict.portal.docsHome}</span>
                        </Link>
                      </li>
                    </ul>

                    <Button
                      asChild
                      size="sm"
                      className="mt-4 w-full gap-1.5 font-semibold"
                    >
                      <Link href={projectDocsHref}>
                        <span>
                          {dict.portal.exploreProject.replace('{project}', project.name)}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Contributor Callout */}
          <div className="border-frozen-cyan/30 bg-frozen-secondary/30 flex flex-col items-start justify-between gap-6 rounded-xl border p-6 sm:flex-row sm:items-center md:p-8">
            <div>
              <div className="text-frozen-cyan mb-1.5 inline-flex items-center gap-1.5 font-mono text-xs">
                <GitPullRequest className="h-3.5 w-3.5" />
                <span>{dict.portal.contributorEyebrow}</span>
              </div>
              <h2 className="text-foreground text-lg font-bold">
                {dict.portal.contributorTitle}
              </h2>
              <p className="text-muted-foreground mt-1 max-w-xl text-xs sm:text-sm">
                {dict.portal.contributorDescription}
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5">
              <Link
                href="https://github.com/frozenlabx/frozenlab-web/blob/main/CONTRIBUTING.md#multilingual-documentation--translations"
                target="_blank"
                rel="noreferrer"
              >
                <span>{dict.portal.contributorCta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
