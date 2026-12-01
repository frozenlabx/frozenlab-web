import type { Metadata } from 'next';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { getAllBlogPosts } from '@/lib/blog';
import {
  BlogArticleView,
  generateBlogArticleMetadata,
} from '@/components/blog/blog-article-view';

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  return generateBlogArticleMetadata(slug, DEFAULT_LOCALE);
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  return <BlogArticleView slug={slug} locale={DEFAULT_LOCALE} />;
}
