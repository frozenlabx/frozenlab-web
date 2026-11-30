import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import matter from 'gray-matter';
import { source } from '@/lib/source';
import { DocsPage, DocsBody, DocsTitle, DocsDescription } from 'fumadocs-ui/page';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { DocFeedback } from '@/components/docs/doc-feedback';
import { JsonLd } from '@/components/seo/json-ld';
import { getProjectBySlug } from '@/config/projects';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildFaqSchema,
  buildPageMetadata,
  buildTechArticleSchema,
  extractFaqPairsFromMarkdown,
  type BreadcrumbItem,
} from '@/lib/seo';
import type { TableOfContents } from 'fumadocs-core/server';

interface DocPageData {
  title: string;
  description?: string;
  body: React.ComponentType<{ components?: Record<string, unknown> }>;
  toc?: TableOfContents;
  full?: boolean;
}

interface DocPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

function formatSegmentTitle(segment: string): string {
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({ params }: DocPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = source.getPage(slug);

  if (!page) {
    return {
      title: 'Documentation Not Found',
    };
  }

  const data = page.data as unknown as DocPageData;
  const project = slug[0] ? getProjectBySlug(slug[0]) : undefined;
  const docPath = `/docs/${slug.join('/')}`;
  const docTitle =
    project && !data.title.toLowerCase().includes(project.name.toLowerCase())
      ? `${data.title} — ${project.name} Docs`
      : `${data.title} — Docs`;

  return buildPageMetadata({
    title: docTitle,
    description:
      data.description ||
      `${data.title} documentation for ${project?.name ?? 'FrozenLab'}.`,
    pathname: docPath,
    type: 'article',
    tags: project
      ? [project.name, project.category, ...project.tags]
      : ['Documentation', 'FrozenLab'],
  });
}

const mdxComponents = {
  ...defaultMdxComponents,
  img: (props: React.ComponentProps<typeof defaultMdxComponents.img>) => {
    const rawProps = props as Record<string, unknown>;
    const placeholder = rawProps.blurDataURL ? rawProps.placeholder : undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DefaultImg = defaultMdxComponents.img as React.ComponentType<any>;
    return <DefaultImg {...props} placeholder={placeholder} />;
  },
};

export default async function Page({ params }: DocPageProps) {
  const { slug } = await params;
  const page = source.getPage(slug);

  if (!page) {
    notFound();
  }

  const data = page.data as unknown as DocPageData;
  const MDX = data.body;
  const project = slug[0] ? getProjectBySlug(slug[0]) : undefined;
  const docPath = `/docs/${slug.join('/')}`;
  const canonicalUrl = buildCanonicalUrl(docPath);

  const breadcrumbs: BreadcrumbItem[] = [
    { name: 'Home', url: buildCanonicalUrl('/') },
    { name: 'Documentation', url: buildCanonicalUrl('/docs') },
  ];

  slug.forEach((segment, idx) => {
    const partialPath = `/docs/${slug.slice(0, idx + 1).join('/')}`;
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
      url: buildCanonicalUrl(partialPath),
    });
  });

  // Extract visible FAQ Q&A pairs (if present) for Answer Engine Optimization (AEO)
  let faqPairs: ReturnType<typeof extractFaqPairsFromMarkdown> = [];
  try {
    const rawMdx = fs.readFileSync(
      path.join(process.cwd(), 'content/docs', page.file.path),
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
    }),
    buildBreadcrumbSchema(breadcrumbs),
  ];

  if (faqPairs.length >= 2) {
    schemaGraph.push(buildFaqSchema(faqPairs));
  }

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
      <DocsBody>
        <MDX components={mdxComponents} />
        <DocFeedback filePath={page.file.path} pageTitle={data.title} />
      </DocsBody>
    </DocsPage>
  );
}
