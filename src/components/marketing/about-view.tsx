import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Code2, Shield, Layers, Sparkles, GitPullRequest } from 'lucide-react';
import { GithubIcon } from '@/components/ui/icons';
import { Button } from '@/components/ui/button';
import { LocalePreferenceRedirect } from '@/components/docs/docs-portal-redirect';
import { JsonLd } from '@/components/seo/json-ld';
import { getLocaleConfig, localizeRoute, SUPPORTED_LOCALES } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { siteConfig } from '@/config/site';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildHreflangLanguages,
  buildPageMetadata,
} from '@/lib/seo';

const TENET_ICONS = [Shield, Layers, GitPullRequest, Sparkles] as const;

export function generateAboutMetadata(locale: string): Metadata {
  const dict = getUiDictionary(locale);
  const localizedPath = localizeRoute('/about', locale);

  return buildPageMetadata({
    title: dict.aboutPage.metaTitle,
    description: dict.aboutPage.metaDescription,
    pathname: localizedPath,
    locale,
    alternatesLanguages: buildHreflangLanguages('/about', [...SUPPORTED_LOCALES]),
    indexable: true,
  });
}

interface AboutViewProps {
  locale: string;
}

export function AboutView({ locale }: AboutViewProps) {
  const dict = getUiDictionary(locale);
  const copy = dict.aboutPage;
  const localeConfig = getLocaleConfig(locale);
  const aboutPath = localizeRoute('/about', locale);

  return (
    <div className="py-12 md:py-20">
      <LocalePreferenceRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'AboutPage',
              name: copy.metaTitle,
              url: buildCanonicalUrl(aboutPath),
              inLanguage: localeConfig.htmlLang,
              description: copy.metaDescription,
              mainEntity: {
                '@id': `${siteConfig.url}/#organization`,
              },
            },
            buildBreadcrumbSchema([
              { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
              { name: dict.nav.about, url: buildCanonicalUrl(aboutPath) },
            ]),
          ],
        }}
      />
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{copy.eyebrow}</span>
          </div>
          <h1 className="text-foreground text-3xl leading-[1.15] font-extrabold tracking-tight sm:text-4xl md:text-5xl">
            {copy.title}
          </h1>
          <p className="text-muted-foreground mt-4 text-base leading-relaxed sm:text-lg">
            {copy.lead}
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-12">
          {/* Mission */}
          <section className="border-border bg-card/40 rounded-xl border p-6 backdrop-blur-sm md:p-8">
            <h2 className="text-foreground mb-3 flex items-center gap-2 text-xl font-bold">
              <Code2 className="text-frozen-cyan h-5 w-5" />
              <span>{copy.missionHeading}</span>
            </h2>
            {copy.missionParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={`text-muted-foreground text-sm leading-relaxed sm:text-base ${
                  idx > 0 ? 'mt-4' : ''
                }`}
              >
                {paragraph}
              </p>
            ))}
          </section>

          {/* Pillars */}
          <section className="space-y-6">
            <h2 className="text-foreground text-2xl font-bold">{copy.tenetsHeading}</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {copy.tenets.map((tenet, idx) => {
                const Icon = TENET_ICONS[idx % TENET_ICONS.length]!;
                return (
                  <div
                    key={tenet.title}
                    className="border-border bg-card/30 rounded-lg border p-5"
                  >
                    <div className="text-foreground mb-2 flex items-center gap-2.5 text-sm font-semibold">
                      <Icon className="text-frozen-cyan h-4 w-4" />
                      <span>{tenet.title}</span>
                    </div>
                    <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
                      {tenet.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Open Source Commitment */}
          <section className="border-frozen-cyan/30 bg-frozen-secondary/40 rounded-xl border p-6 md:p-8">
            <h2 className="text-foreground mb-3 text-xl font-bold">
              {copy.communityTitle}
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {copy.communityDescription}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="sm">
                <Link href={siteConfig.links.github} target="_blank" rel="noreferrer">
                  <GithubIcon className="mr-1.5 h-4 w-4" />
                  <span>{copy.communityGithubCta}</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={localizeRoute('/projects', locale)}>
                  {copy.communityProjectsCta}
                </Link>
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
