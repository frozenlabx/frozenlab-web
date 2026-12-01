import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Newspaper, Calendar, Clock, ArrowRight } from 'lucide-react';
import { getAllBlogPosts } from '@/lib/blog';
import { formatDate } from '@/lib/utils';
import { LocalePreferenceRedirect } from '@/components/docs/docs-portal-redirect';
import { JsonLd } from '@/components/seo/json-ld';
import { getLocaleConfig, localizeRoute, SUPPORTED_LOCALES } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { siteConfig } from '@/config/site';
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildHreflangLanguages,
  buildPageMetadata,
} from '@/lib/seo';

export function generateBlogListMetadata(locale: string): Metadata {
  const dict = getUiDictionary(locale);
  const localizedPath = localizeRoute('/blog', locale);

  return buildPageMetadata({
    title: dict.blogPage.metaTitle,
    description: dict.blogPage.metaDescription,
    pathname: localizedPath,
    locale,
    alternatesLanguages: buildHreflangLanguages('/blog', [...SUPPORTED_LOCALES]),
    indexable: true,
  });
}

interface BlogListViewProps {
  locale: string;
}

export function BlogListView({ locale }: BlogListViewProps) {
  const posts = getAllBlogPosts();
  const dict = getUiDictionary(locale);
  const copy = dict.blogPage;
  const localeConfig = getLocaleConfig(locale);
  const blogPath = localizeRoute('/blog', locale);

  return (
    <div className="py-12 md:py-20">
      <LocalePreferenceRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Blog',
              name: `${siteConfig.name} ${copy.metaTitle}`,
              url: buildCanonicalUrl(blogPath),
              inLanguage: localeConfig.htmlLang,
              description: copy.metaDescription,
              publisher: {
                '@id': `${siteConfig.url}/#organization`,
              },
              blogPost: posts.map((post) => buildBlogPostingSchema(post, locale)),
            },
            buildBreadcrumbSchema([
              { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
              { name: dict.nav.blog, url: buildCanonicalUrl(blogPath) },
            ]),
          ],
        }}
      />
      <div className="container max-w-4xl">
        {/* Header */}
        <div className="mb-12">
          <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
            <Newspaper className="h-3.5 w-3.5" />
            <span>{copy.eyebrow}</span>
          </div>
          <h1 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
            {copy.title}
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
            {copy.subtitle}
          </p>
        </div>

        {/* Post List */}
        <div className="space-y-6">
          {posts.map((post) => {
            const postHref = localizeRoute(`/blog/${post.slug}`, locale);
            return (
              <article
                key={post.slug}
                className="group border-border bg-card/50 hover:border-frozen-cyan/40 hover:bg-frozen-secondary/30 rounded-xl border p-6 backdrop-blur-sm transition-all md:p-8"
              >
                <div className="text-muted-foreground mb-3 flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </span>
                  {post.readingTime && (
                    <>
                      <span>&middot;</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {post.readingTime}
                      </span>
                    </>
                  )}
                  <span>&middot;</span>
                  <span className="text-frozen-cyan">{post.author.name}</span>
                </div>

                <h2 className="text-foreground group-hover:text-frozen-cyan mb-3 text-xl font-bold tracking-tight transition-colors sm:text-2xl">
                  <Link href={postHref} lang="en">
                    {post.title}
                  </Link>
                </h2>

                <p
                  className="text-muted-foreground mb-5 text-sm leading-relaxed"
                  lang="en"
                >
                  {post.description}
                </p>

                <div className="border-border/60 flex items-center justify-between gap-4 border-t pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-muted/60 text-muted-foreground rounded px-2 py-0.5 font-mono text-[11px]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={postHref}
                    className="text-frozen-cyan inline-flex shrink-0 items-center gap-1 text-xs font-semibold hover:underline"
                  >
                    <span>{copy.readArticle}</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
