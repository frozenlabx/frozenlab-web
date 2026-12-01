import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { source } from '@/lib/source';
import { isNonDefaultLocale } from '@/config/i18n';
import { DocArticleView, generateDocMetadata } from '@/components/docs/doc-article-view';

interface LocalizedDocPageProps {
  params: Promise<{
    lang: string;
    slug: string[];
  }>;
}

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  return source.getPages(params.lang).map((page) => ({
    slug: page.slugs,
  }));
}

export async function generateMetadata({
  params,
}: LocalizedDocPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  return generateDocMetadata(slug, lang);
}

export default async function LocalizedDocPage({ params }: LocalizedDocPageProps) {
  const { lang, slug } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <DocArticleView slug={slug} locale={lang} />;
}
