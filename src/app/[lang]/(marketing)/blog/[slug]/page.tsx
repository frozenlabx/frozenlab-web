import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import { getAllBlogPosts } from '@/lib/blog';
import {
  BlogArticleView,
  generateBlogArticleMetadata,
} from '@/components/blog/blog-article-view';

interface LocalizedBlogPostPageProps {
  params: Promise<{
    lang: string;
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: LocalizedBlogPostPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  return generateBlogArticleMetadata(slug, lang);
}

export default async function LocalizedBlogPostPage({
  params,
}: LocalizedBlogPostPageProps) {
  const { lang, slug } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <BlogArticleView slug={slug} locale={lang} />;
}
