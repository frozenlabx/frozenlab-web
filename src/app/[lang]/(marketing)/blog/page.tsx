import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import { BlogListView, generateBlogListMetadata } from '@/components/blog/blog-list-view';

interface LocalizedBlogPageProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: LocalizedBlogPageProps): Promise<Metadata> {
  const { lang } = await params;
  return generateBlogListMetadata(lang);
}

export default async function LocalizedBlogListingPage({
  params,
}: LocalizedBlogPageProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <BlogListView locale={lang} />;
}
