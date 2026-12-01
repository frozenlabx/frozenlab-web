import * as React from 'react';
import type { Metadata } from 'next';
import { Layers } from 'lucide-react';
import { getAllProjects } from '@/config/projects';
import { getLocaleConfig, localizeRoute, SUPPORTED_LOCALES } from '@/config/i18n';
import { getLocalizedProject, getUiDictionary } from '@/lib/i18n-ui';
import { ProjectGrid } from '@/components/projects/project-grid';
import { LocalePreferenceRedirect } from '@/components/docs/docs-portal-redirect';
import { JsonLd } from '@/components/seo/json-ld';
import { siteConfig } from '@/config/site';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildHreflangLanguages,
  buildPageMetadata,
  buildSoftwareApplicationSchema,
} from '@/lib/seo';

export function generateProjectsMetadata(locale: string): Metadata {
  const dict = getUiDictionary(locale);
  const localizedPath = localizeRoute('/projects', locale);

  return buildPageMetadata({
    title: dict.projectsPage.metaTitle,
    description: dict.projectsPage.metaDescription,
    pathname: localizedPath,
    locale,
    alternatesLanguages: buildHreflangLanguages('/projects', [...SUPPORTED_LOCALES]),
    indexable: true,
  });
}

interface ProjectsViewProps {
  locale: string;
}

export function ProjectsView({ locale }: ProjectsViewProps) {
  const rawProjects = getAllProjects();
  const localizedProjects = rawProjects.map((p) => getLocalizedProject(p, locale));
  const dict = getUiDictionary(locale);
  const copy = dict.projectsPage;
  const localeConfig = getLocaleConfig(locale);
  const projectsPath = localizeRoute('/projects', locale);

  return (
    <div className="py-12 md:py-20">
      <LocalePreferenceRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: `${copy.metaTitle} | ${siteConfig.name}`,
              url: buildCanonicalUrl(projectsPath),
              inLanguage: localeConfig.htmlLang,
              description: copy.collectionDescription,
              publisher: {
                '@id': `${siteConfig.url}/#organization`,
              },
            },
            {
              '@type': 'ItemList',
              itemListElement: localizedProjects.map((project, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: buildSoftwareApplicationSchema(project, locale),
              })),
            },
            buildBreadcrumbSchema([
              { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
              { name: dict.nav.projects, url: buildCanonicalUrl(projectsPath) },
            ]),
          ],
        }}
      />
      <div className="container">
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
            <Layers className="h-3.5 w-3.5" />
            <span>{copy.eyebrow}</span>
          </div>
          <h1 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
            {copy.title}
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
            {copy.subtitle}
          </p>
        </div>

        {/* Interactive Filterable Grid */}
        <ProjectGrid projects={rawProjects} locale={locale} showFilter />
      </div>
    </div>
  );
}
