import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import {
  DEFAULT_LOCALE,
  localizeDocsHref,
  localizeRoute,
  SUPPORTED_LOCALES,
} from '@/config/i18n';
import { getAllProjects } from '@/config/projects';
import { getAllBlogPosts } from '@/lib/blog';
import { buildCanonicalUrl, buildHreflangLanguages } from '@/lib/seo';
import {
  extractRelativeDocPath,
  getTranslatedLocalesForPage,
  source,
} from '@/lib/source';

export const dynamic = 'force-static';

function getFileModifiedDate(relativePath: string, fallback: Date): string {
  try {
    const stat = fs.statSync(path.join(process.cwd(), relativePath));
    return stat.mtime.toISOString();
  } catch {
    return fallback.toISOString();
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;
  const projectsConfigDate = getFileModifiedDate(
    'src/config/projects.ts',
    new Date('2026-12-01T00:00:00.000Z'),
  );
  const homeDate = getFileModifiedDate(
    'src/components/marketing/home-view.tsx',
    new Date('2026-12-01T00:00:00.000Z'),
  );
  const aboutDate = getFileModifiedDate(
    'src/components/marketing/about-view.tsx',
    new Date('2026-12-01T00:00:00.000Z'),
  );

  const routes: MetadataRoute.Sitemap = [];
  const allLocales = [...SUPPORTED_LOCALES];

  // Multilingual top-level pages (/, /projects, /blog, /about, /docs)
  const localizedMarketingEntries: Array<{
    canonicalPath: string;
    lastModified: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    defaultPriority: number;
    translatedPriority: number;
  }> = [
    {
      canonicalPath: '/',
      lastModified: homeDate,
      changeFrequency: 'daily',
      defaultPriority: 1.0,
      translatedPriority: 0.95,
    },
    {
      canonicalPath: '/projects',
      lastModified: projectsConfigDate,
      changeFrequency: 'weekly',
      defaultPriority: 0.9,
      translatedPriority: 0.85,
    },
    {
      canonicalPath: '/docs',
      lastModified: projectsConfigDate,
      changeFrequency: 'weekly',
      defaultPriority: 0.95,
      translatedPriority: 0.9,
    },
    {
      canonicalPath: '/blog',
      lastModified: homeDate,
      changeFrequency: 'weekly',
      defaultPriority: 0.8,
      translatedPriority: 0.75,
    },
    {
      canonicalPath: '/about',
      lastModified: aboutDate,
      changeFrequency: 'monthly',
      defaultPriority: 0.7,
      translatedPriority: 0.65,
    },
  ];

  for (const entry of localizedMarketingEntries) {
    const alternatesLanguages = buildHreflangLanguages(
      entry.canonicalPath,
      allLocales,
    ) as NonNullable<MetadataRoute.Sitemap[number]['alternates']>['languages'];

    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: buildCanonicalUrl(localizeRoute(entry.canonicalPath, locale.code)),
        lastModified: entry.lastModified,
        changeFrequency: entry.changeFrequency,
        priority:
          locale.code === DEFAULT_LOCALE
            ? entry.defaultPriority
            : entry.translatedPriority,
        alternates: {
          languages: alternatesLanguages,
        },
      });
    }
  }

  // Multilingual project detail pages
  const projects = getAllProjects();
  for (const project of projects) {
    const canonicalProjectPath = `/projects/${project.slug}`;
    const projectAlternates = buildHreflangLanguages(
      canonicalProjectPath,
      allLocales,
    ) as NonNullable<MetadataRoute.Sitemap[number]['alternates']>['languages'];

    for (const locale of SUPPORTED_LOCALES) {
      routes.push({
        url: buildCanonicalUrl(localizeRoute(canonicalProjectPath, locale.code)),
        lastModified: projectsConfigDate,
        changeFrequency: 'weekly',
        priority: locale.code === DEFAULT_LOCALE ? 0.9 : 0.85,
        alternates: {
          languages: projectAlternates,
        },
      });
    }
  }

  // Blog posts (authored in English only — canonical URLs only)
  const posts = getAllBlogPosts();
  for (const post of posts) {
    routes.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.date).toISOString(),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // Translated Documentation Pages (strictly excludes noindex untranslated fallback routes)
  const englishPages = source.getPages(DEFAULT_LOCALE);
  for (const page of englishPages) {
    const canonicalEnPath = page.url;
    const segments = canonicalEnPath
      .replace(/^\/docs\/?/, '')
      .split('/')
      .filter(Boolean);
    const isProjectRoot = segments.length === 1;
    const translatedLocales = getTranslatedLocalesForPage(page.path);
    const docAlternates = buildHreflangLanguages(
      canonicalEnPath,
      translatedLocales,
    ) as NonNullable<MetadataRoute.Sitemap[number]['alternates']>['languages'];

    const { relativePath } = extractRelativeDocPath(page.path);

    for (const locale of translatedLocales) {
      const docDate = getFileModifiedDate(
        `content/docs/${locale.code}/${relativePath}`,
        new Date('2026-12-01T00:00:00.000Z'),
      );

      routes.push({
        url: buildCanonicalUrl(localizeDocsHref(canonicalEnPath, locale.code)),
        lastModified: docDate,
        changeFrequency: 'weekly',
        priority: isProjectRoot ? 0.9 : 0.8,
        alternates: {
          languages: docAlternates,
        },
      });
    }
  }

  return routes;
}
