import type { Metadata } from 'next';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { BlogListView, generateBlogListMetadata } from '@/components/blog/blog-list-view';

export const metadata: Metadata = generateBlogListMetadata(DEFAULT_LOCALE);

export default function BlogListingPage() {
  return <BlogListView locale={DEFAULT_LOCALE} />;
}
