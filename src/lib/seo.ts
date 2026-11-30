import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { Project } from '@/types/project';
import { BlogPost } from '@/types/blog';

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

interface BuildPageMetadataOptions {
  title: string;
  description: string;
  pathname: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  tags?: string[];
  image?: string;
}

/**
 * Builds standardized SEO, OpenGraph, Twitter, and canonical metadata across routes.
 */
export function buildPageMetadata({
  title,
  description,
  pathname,
  type = 'website',
  publishedTime,
  tags,
  image = siteConfig.ogImage,
}: BuildPageMetadataOptions): Metadata {
  const url = buildCanonicalUrl(pathname);
  const fullTitle = `${title} | ${siteConfig.name}`;

  return {
    title,
    description,
    keywords: tags && tags.length > 0 ? tags : [...siteConfig.keywords],
    alternates: {
      canonical: url,
    },
    openGraph: {
      type,
      locale: 'en_US',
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
  'ui-guard': 'Cross-platform',
  'image-quality-guard': 'Cross-platform',
};

/**
 * SoftwareApplication Schema.org definition for an open-source project.
 */
export function buildSoftwareApplicationSchema(
  project: Project,
): Record<string, unknown> {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${siteConfig.url}/projects/${project.slug}/#software`,
    name: project.name,
    url: buildCanonicalUrl(`/projects/${project.slug}`),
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
}: {
  title: string;
  description: string;
  url: string;
  section: string;
}): Record<string, unknown> {
  return {
    '@type': 'TechArticle',
    headline: title,
    description,
    url,
    articleSection: section,
    inLanguage: 'en-US',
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
export function buildBlogPostingSchema(post: BlogPost): Record<string, unknown> {
  const url = buildCanonicalUrl(`/blog/${post.slug}`);
  return {
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url,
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
 * Extracts Q&A pairs from Markdown FAQ headings (`### Q1: ...` or `### Question?`)
 * for automatic FAQPage Schema.org generation without duplicating content.
 */
export function extractFaqPairsFromMarkdown(markdown: string): FaqItem[] {
  const pairs: FaqItem[] = [];
  // Match level-2 or level-3 question headings ending with `?`
  const headingRegex = /^#{2,3}\s+(?:Q\d+:\s*)?([^\n]+\?)\s*$/gm;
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
      .replace(/```[\s\S]*?```/g, '') // Strip code blocks for concise plain text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Unwrap markdown links
      .replace(/[*_`>#]/g, '') // Strip markdown emphasis symbols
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
