import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import matter from 'gray-matter';
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { TableOfContents } from 'fumadocs-core/server';
import {
  extractRelativeDocPath,
  getPhysicalDocPath,
  getTranslatedLocalesForPage,
  isPageTranslated,
  source,
} from '@/lib/source';
import {
  DEFAULT_LOCALE,
  getLocaleConfig,
  localizeDocsHref,
  localizeRoute,
} from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { DocFeedback } from '@/components/docs/doc-feedback';
import { TranslationBanner } from '@/components/docs/translation-banner';
import { JsonLd } from '@/components/seo/json-ld';
import { getProjectBySlug } from '@/config/projects';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildFaqSchema,
  buildHreflangLanguages,
  buildPageMetadata,
  buildTechArticleSchema,
  extractFaqPairsFromMarkdown,
  type BreadcrumbItem,
} from '@/lib/seo';
import { withBasePath } from '@/lib/utils';

interface DocPageData {
  title: string;
  description?: string;
  body: React.ComponentType<{ components?: Record<string, unknown> }>;
  toc?: TableOfContents;
  full?: boolean;
}

function formatSegmentTitle(segment: string): string {
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function generateDocMetadata(slug: string[], locale: string): Metadata {
  const page = source.getPage(slug, locale);

  if (!page) {
    return {
      title: 'Documentation Not Found',
    };
  }

  const data = page.data as unknown as DocPageData;
  const project = slug[0] ? getProjectBySlug(slug[0]) : undefined;
  const canonicalEnPath = `/docs/${slug.join('/')}`;
  const localizedPath = localizeDocsHref(canonicalEnPath, locale);
  const translated = isPageTranslated(page.path, locale);
  const translatedLocales = getTranslatedLocalesForPage(page.path);

  const docTitle =
    project && !data.title.toLowerCase().includes(project.name.toLowerCase())
      ? `${data.title} — ${project.name}`
      : data.title;

  return buildPageMetadata({
    title: docTitle,
    description:
      data.description ||
      `${data.title} documentation for ${project?.name ?? 'FrozenLab'}.`,
    pathname: localizedPath,
    canonicalPathname: translated ? localizedPath : canonicalEnPath,
    locale: translated ? locale : DEFAULT_LOCALE,
    alternatesLanguages: translated
      ? buildHreflangLanguages(canonicalEnPath, translatedLocales)
      : undefined,
    indexable: translated,
    type: 'article',
    tags: project
      ? [project.name, project.category, ...project.tags]
      : ['Documentation', 'FrozenLab'],
  });
}

function createMdxComponents(locale: string) {
  const DefaultLink = defaultMdxComponents.a;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const DefaultImg = defaultMdxComponents.img as React.ComponentType<any>;

  return {
    ...defaultMdxComponents,
    a: (props: React.ComponentProps<typeof DefaultLink>) => {
      const href =
        typeof props.href === 'string' ? localizeRoute(props.href, locale) : props.href;
      return <DefaultLink {...props} href={href} />;
    },
    img: (props: React.ComponentProps<typeof defaultMdxComponents.img>) => {
      const rawProps = props as Record<string, unknown>;
      const placeholder = rawProps.blurDataURL ? rawProps.placeholder : undefined;
      const resolvedSrc =
        typeof props.src === 'string' ? withBasePath(props.src) : props.src;
      return <DefaultImg {...props} src={resolvedSrc} placeholder={placeholder} />;
    },
  };
}

interface DocArticleViewProps {
  slug: string[];
  locale: string;
}

export function DocArticleView({ slug, locale }: DocArticleViewProps) {
  const page = source.getPage(slug, locale);

  if (!page) {
    notFound();
  }

  const data = page.data as unknown as DocPageData;
  const MDX = data.body;
  const project = slug[0] ? getProjectBySlug(slug[0]) : undefined;
  const dict = getUiDictionary(locale);
  const translated = isPageTranslated(page.path, locale);
  const translatedLocales = getTranslatedLocalesForPage(page.path);
  const effectiveLocale = translated ? locale : DEFAULT_LOCALE;
  const localeConfig = getLocaleConfig(effectiveLocale);

  const canonicalEnPath = `/docs/${slug.join('/')}`;
  const currentDocPath = localizeDocsHref(canonicalEnPath, locale);
  const canonicalUrl = buildCanonicalUrl(translated ? currentDocPath : canonicalEnPath);

  const breadcrumbs: BreadcrumbItem[] = [
    { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
    {
      name: dict.portal.title,
      url: buildCanonicalUrl(localizeDocsHref('/docs', locale)),
    },
  ];

  slug.forEach((segment, idx) => {
    const partialCanonical = `/docs/${slug.slice(0, idx + 1).join('/')}`;
    const isFirst = idx === 0;
    const isLast = idx === slug.length - 1;
    let name = formatSegmentTitle(segment);

    if (isFirst && project) {
      name = project.name;
    } else if (isLast) {
      name = data.title;
    }

    breadcrumbs.push({
      name,
      url: buildCanonicalUrl(localizeDocsHref(partialCanonical, locale)),
    });
  });

  // Extract visible FAQ Q&A pairs for Answer Engine Optimization (AEO)
  let faqPairs: ReturnType<typeof extractFaqPairsFromMarkdown> = [];
  try {
    const physicalRelPath = getPhysicalDocPath(page.path, locale);
    const rawMdx = fs.readFileSync(
      path.join(process.cwd(), 'content/docs', physicalRelPath),
      'utf8',
    );
    const { content } = matter(rawMdx);
    const extracted = extractFaqPairsFromMarkdown(content);
    if (extracted.length >= 2) {
      faqPairs = extracted;
    }
  } catch {
    // Graceful no-op if raw source read fails
  }

  const schemaGraph: Record<string, unknown>[] = [
    buildTechArticleSchema({
      title: data.title,
      description:
        data.description ||
        `${data.title} documentation for ${project?.name ?? 'FrozenLab'}.`,
      url: canonicalUrl,
      section: project?.name ?? 'Documentation',
      inLanguage: localeConfig.htmlLang,
    }),
    buildBreadcrumbSchema(breadcrumbs),
  ];

  if (faqPairs.length >= 2) {
    schemaGraph.push(buildFaqSchema(faqPairs));
  }

  const mdxComponents = createMdxComponents(locale);
  const { relativePath } = extractRelativeDocPath(page.path);

  return (
    <DocsPage toc={data.toc} full={data.full}>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': schemaGraph,
        }}
      />
      <DocsTitle>{data.title}</DocsTitle>
      {data.description && <DocsDescription>{data.description}</DocsDescription>}
      <DocsBody
        lang={!translated ? 'en' : undefined}
        dir={!translated ? 'ltr' : undefined}
      >
        {locale !== DEFAULT_LOCALE && !translated && (
          <TranslationBanner
            locale={locale}
            relativePath={relativePath}
            canonicalEnglishPath={canonicalEnPath}
          />
        )}
        <MDX components={mdxComponents} />
        <DocFeedback
          locale={locale}
          filePath={relativePath}
          canonicalEnPath={canonicalEnPath}
          translatedLocales={translatedLocales}
          isTranslated={translated}
          pageTitle={data.title}
        />
      </DocsBody>
    </DocsPage>
  );
}
