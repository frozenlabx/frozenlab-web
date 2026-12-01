import type { Metadata, Viewport } from 'next';
import { siteConfig } from '@/config/site';
import {
  DEFAULT_LOCALE,
  getLocaleConfig,
  localizeRoute,
  type LocaleConfig,
} from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { withBasePath } from '@/lib/utils';
import { Project } from '@/types/project';
import { BlogPost } from '@/types/blog';

export const SHARED_VIEWPORT: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#0A1019' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export function buildRootMetadata(locale: string = DEFAULT_LOCALE): Metadata {
  const localeConfig = getLocaleConfig(locale);
  const dict = getUiDictionary(locale);

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: dict.home.metaTitle,
      template: `%s | ${siteConfig.name}`,
    },
    description: dict.home.metaDescription,
    keywords: [...siteConfig.keywords],
    authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
    creator: siteConfig.author.name,
    publisher: siteConfig.name,
    openGraph: {
      type: 'website',
      locale: localeConfig.ogLocale,
      url: buildCanonicalUrl(localizeRoute('/', locale)),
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
    icons: {
      icon: withBasePath('/images/branding/logo-mark.svg'),
      shortcut: withBasePath('/images/branding/logo-mark.svg'),
      apple: withBasePath('/images/branding/logo-mark.svg'),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Builds an absolute canonical URL from a root-relative path.
 */
export function buildCanonicalUrl(pathname: string): string {
  if (!pathname || pathname === '/') {
    return siteConfig.url;
  }
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${siteConfig.url}${normalized}`;
}

/**
 * Generates bidirectional `hreflang` + `x-default` URL map for a canonical path
 * across all locales that provide that page.
 */
export function buildHreflangLanguages(
  canonicalPath: string,
  translatedLocales: LocaleConfig[],
): Record<string, string> | undefined {
  if (translatedLocales.length === 0) {
    return undefined;
  }

  const languages: Record<string, string> = {};
  for (const locale of translatedLocales) {
    const localizedPath = localizeRoute(canonicalPath, locale.code);
    languages[locale.hreflang] = buildCanonicalUrl(localizedPath);
  }

  // `x-default` resolves to the canonical English URL
  languages['x-default'] = buildCanonicalUrl(
    localizeRoute(canonicalPath, DEFAULT_LOCALE),
  );

  return languages;
}

interface BuildPageMetadataOptions {
  title: string;
  description: string;
  pathname: string;
  canonicalPathname?: string;
  locale?: string;
  alternatesLanguages?: Record<string, string>;
  indexable?: boolean;
  type?: 'website' | 'article';
  publishedTime?: string;
  tags?: string[];
  image?: string;
}

/**
 * Builds standardized SEO, OpenGraph, Twitter, hreflang, and canonical metadata across routes.
 */
export function buildPageMetadata({
  title,
  description,
  pathname,
  canonicalPathname,
  locale = DEFAULT_LOCALE,
  alternatesLanguages,
  indexable = true,
  type = 'website',
  publishedTime,
  tags,
  image = siteConfig.ogImage,
}: BuildPageMetadataOptions): Metadata {
  const url = buildCanonicalUrl(pathname);
  const canonicalUrl = canonicalPathname ? buildCanonicalUrl(canonicalPathname) : url;
  const fullTitle = `${title} | ${siteConfig.name}`;
  const localeConfig = getLocaleConfig(locale);

  const alternateOgLocales = alternatesLanguages
    ? Object.keys(alternatesLanguages)
        .filter((key) => key !== 'x-default' && key !== localeConfig.hreflang)
        .map((key) => {
          // Resolve OpenGraph locale format (e.g. `zh-CN` -> `zh_CN`, `hi` -> `hi`)
          return key.replace('-', '_');
        })
    : undefined;

  return {
    title,
    description,
    keywords: tags && tags.length > 0 ? tags : [...siteConfig.keywords],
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
    ...(indexable
      ? {}
      : {
          robots: {
            index: false,
            follow: true,
            googleBot: {
              index: false,
              follow: true,
            },
          },
        }),
    openGraph: {
      type,
      locale: localeConfig.ogLocale,
      ...(alternateOgLocales && alternateOgLocales.length > 0
        ? { alternateLocale: alternateOgLocales }
        : {}),
      url,
      title: fullTitle,
      description,
      siteName: siteConfig.name,
      ...(publishedTime ? { publishedTime } : {}),
      ...(tags && tags.length > 0 ? { tags } : {}),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

/**
 * Organization entity schema for FrozenLab.
 */
export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${siteConfig.url}/#organization`,
    name: siteConfig.name,
    url: siteConfig.url,
    logo: {
      '@type': 'ImageObject',
      url: `${siteConfig.url}/images/branding/logo-mark.svg`,
    },
    sameAs: [siteConfig.links.github, siteConfig.links.sponsor],
    description: siteConfig.description,
  };
}

/**
 * WebSite entity schema for FrozenLab.
 */
export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${siteConfig.url}/#website`,
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    publisher: {
      '@id': `${siteConfig.url}/#organization`,
    },
  };
}

const PROJECT_OS_MAP: Record<string, string> = {
  vetrolog: 'macOS, Windows, Linux, Android',
  'flutter-kick': 'macOS, Linux, Windows',
  'ui-guard': 'Android, iOS, Web, macOS, Windows, Linux',
  'image-quality-guard': 'Cross-platform',
};

/**
 * SoftwareApplication Schema.org definition for an open-source project.
 */
export function buildSoftwareApplicationSchema(
  project: Omit<Project, 'category'> & { category: string },
  locale: string = DEFAULT_LOCALE,
): Record<string, unknown> {
  const localeConfig = getLocaleConfig(locale);
  return {
    '@type': 'SoftwareApplication',
    '@id': `${siteConfig.url}/projects/${project.slug}/#software`,
    name: project.name,
    url: buildCanonicalUrl(localizeRoute(`/projects/${project.slug}`, locale)),
    inLanguage: localeConfig.htmlLang,
    applicationCategory: 'DeveloperApplication',
    applicationSubCategory: project.category,
    operatingSystem: PROJECT_OS_MAP[project.slug] ?? 'Cross-platform',
    ...(project.releaseInfo?.version
      ? { softwareVersion: project.releaseInfo.version }
      : {}),
    license: 'https://opensource.org/licenses/MIT',
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@id': `${siteConfig.url}/#organization`,
    },
    codeRepository: project.githubUrl,
    keywords: project.tags.join(', '),
    description: project.summary || project.description,
  };
}

/**
 * BreadcrumbList Schema.org definition for hierarchical navigation.
 */
export function buildBreadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * TechArticle Schema.org definition for documentation pages.
 */
export function buildTechArticleSchema({
  title,
  description,
  url,
  section,
  inLanguage = 'en-US',
}: {
  title: string;
  description: string;
  url: string;
  section: string;
  inLanguage?: string;
}): Record<string, unknown> {
  return {
    '@type': 'TechArticle',
    headline: title,
    description,
    url,
    articleSection: section,
    inLanguage,
    author: {
      '@id': `${siteConfig.url}/#organization`,
    },
    publisher: {
      '@id': `${siteConfig.url}/#organization`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

/**
 * BlogPosting Schema.org definition for engineering blog articles.
 */
export function buildBlogPostingSchema(
  post: BlogPost,
  locale: string = DEFAULT_LOCALE,
): Record<string, unknown> {
  const url = buildCanonicalUrl(localizeRoute(`/blog/${post.slug}`, locale));
  return {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url,
    inLanguage: 'en',
    datePublished: post.date,
    dateModified: post.date,
    keywords: post.tags.join(', '),
    author: {
      '@type': 'Organization',
      name: post.author.name,
      url: siteConfig.url,
    },
    publisher: {
      '@id': `${siteConfig.url}/#organization`,
    },
    image: siteConfig.ogImage,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
  };
}

/**
 * FAQPage Schema.org definition for Answer Engine Optimization (AEO).
 */
export function buildFaqSchema(faqs: FaqItem[]): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Extracts Q&A pairs from Markdown FAQ headings (`### Q1: ...?` or localized `？`)
 * for automatic FAQPage Schema.org generation without duplicating content.
 */
export function extractFaqPairsFromMarkdown(markdown: string): FaqItem[] {
  const pairs: FaqItem[] = [];
  // Match level-2 or level-3 question headings ending with ASCII `?` or full-width CJK `？`
  const headingRegex = /^#{2,3}\s+(?:Q\d+[:：]\s*)?([^\n]+[?？])\s*$/gm;
  const matches = [...markdown.matchAll(headingRegex)];

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i]!;
    const question = match[1]!.trim();
    const startIdx = (match.index ?? 0) + match[0].length;
    const endIdx =
      i + 1 < matches.length
        ? (matches[i + 1]!.index ?? markdown.length)
        : markdown.length;

    let rawAnswer = markdown.slice(startIdx, endIdx);
    // Cut off at horizontal rules or "Next Steps" / "## " top-level sections
    rawAnswer = rawAnswer.split(/\n---\s*\n|\n##\s+/)[0] ?? '';

    const plainAnswer = rawAnswer
      .replace(/```[\s\S]*?```/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`>#]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (question && plainAnswer.length >= 20) {
      pairs.push({
        question,
        answer: plainAnswer.slice(0, 600),
      });
    }
  }

  return pairs;
}
