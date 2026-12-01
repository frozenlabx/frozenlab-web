import type { Metadata } from 'next';
import { source } from '@/lib/source';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { DocArticleView, generateDocMetadata } from '@/components/docs/doc-article-view';

interface EnglishDocPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

export async function generateStaticParams() {
  return source.getPages(DEFAULT_LOCALE).map((page) => ({
    slug: page.slugs,
  }));
}

export async function generateMetadata({
  params,
}: EnglishDocPageProps): Promise<Metadata> {
  const { slug } = await params;
  return generateDocMetadata(slug, DEFAULT_LOCALE);
}

export default async function EnglishDocPage({ params }: EnglishDocPageProps) {
  const { slug } = await params;
  return <DocArticleView slug={slug} locale={DEFAULT_LOCALE} />;
}
