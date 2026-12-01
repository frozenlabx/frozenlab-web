import * as React from 'react';
import type { Metadata } from 'next';
import { Hero } from '@/components/marketing/hero';
import { FeaturedProjects } from '@/components/marketing/featured-projects';
import { Philosophy } from '@/components/marketing/philosophy';
import { FaqSection } from '@/components/marketing/faq-section';
import { ContributeCTA } from '@/components/marketing/contribute-cta';
import { LocalePreferenceRedirect } from '@/components/docs/docs-portal-redirect';
import { JsonLd } from '@/components/seo/json-ld';
import { getLocaleConfig, localizeRoute, SUPPORTED_LOCALES } from '@/config/i18n';
import { getLocalizedProject, getUiDictionary } from '@/lib/i18n-ui';
import { getAllProjects } from '@/config/projects';
import { siteConfig } from '@/config/site';
import {
  buildCanonicalUrl,
  buildHreflangLanguages,
  buildSoftwareApplicationSchema,
} from '@/lib/seo';

export function generateHomeMetadata(locale: string): Metadata {
  const dict = getUiDictionary(locale);
  const localeConfig = getLocaleConfig(locale);
  const localizedPath = localizeRoute('/', locale);
  const canonicalUrl = buildCanonicalUrl(localizedPath);
  const alternatesLanguages = buildHreflangLanguages('/', [...SUPPORTED_LOCALES]);
  const alternateOgLocales = SUPPORTED_LOCALES.filter(
    (item) => item.code !== localeConfig.code,
  ).map((item) => item.ogLocale);

  return {
    title: {
      absolute: dict.home.metaTitle,
    },
    description: dict.home.metaDescription,
    alternates: {
      canonical: canonicalUrl,
      ...(alternatesLanguages
        ? {
            languages: alternatesLanguages as NonNullable<
              Metadata['alternates']
            >['languages'],
          }
        : {}),
    },
    openGraph: {
      type: 'website',
      locale: localeConfig.ogLocale,
      ...(alternateOgLocales.length > 0 ? { alternateLocale: alternateOgLocales } : {}),
      url: canonicalUrl,
      title: dict.home.metaTitle,
      description: dict.home.metaDescription,
      siteName: siteConfig.name,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: dict.home.ogAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.home.metaTitle,
      description: dict.home.metaDescription,
      images: [siteConfig.ogImage],
    },
  };
}

interface HomeViewProps {
  locale: string;
}

export function HomeView({ locale }: HomeViewProps) {
  const projects = getAllProjects().map((p) => getLocalizedProject(p, locale));

  return (
    <>
      <LocalePreferenceRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': projects.map((project) =>
            buildSoftwareApplicationSchema(project, locale),
          ),
        }}
      />
      <div className="flex flex-col">
        <Hero locale={locale} />
        <FeaturedProjects locale={locale} />
        <Philosophy locale={locale} />
        <FaqSection locale={locale} />
        <ContributeCTA locale={locale} />
      </div>
    </>
  );
}
