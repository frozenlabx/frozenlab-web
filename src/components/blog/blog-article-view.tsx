import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, Languages, User } from 'lucide-react';
import { getBlogPostBySlug } from '@/lib/blog';
import { formatDate } from '@/lib/utils';
import { LocalePreferenceRedirect } from '@/components/docs/docs-portal-redirect';
import { JsonLd } from '@/components/seo/json-ld';
import { DEFAULT_LOCALE, getLocaleConfig, localizeRoute } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildPageMetadata,
} from '@/lib/seo';

export function generateBlogArticleMetadata(slug: string, locale: string): Metadata {
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: 'Article Not Found',
    };
  }

  const canonicalEnPath = `/blog/${post.slug}`;
  const localizedPath = localizeRoute(canonicalEnPath, locale);
  const isCanonicalLocale = locale === DEFAULT_LOCALE;

  return buildPageMetadata({
    title: post.title,
    description: post.description,
    pathname: localizedPath,
    canonicalPathname: canonicalEnPath,
    locale: DEFAULT_LOCALE,
    indexable: isCanonicalLocale,
    type: 'article',
    publishedTime: post.date,
    tags: post.tags,
  });
}

interface BlogArticleViewProps {
  slug: string;
  locale: string;
}

export function BlogArticleView({ slug, locale }: BlogArticleViewProps) {
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const dict = getUiDictionary(locale);
  const copy = dict.blogPage;
  const localeConfig = getLocaleConfig(locale);
  const articlePath = localizeRoute(`/blog/${post.slug}`, locale);

  return (
    <div className="py-12 md:py-20">
      <LocalePreferenceRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildBlogPostingSchema(post, DEFAULT_LOCALE),
            buildBreadcrumbSchema([
              { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
              {
                name: dict.nav.blog,
                url: buildCanonicalUrl(localizeRoute('/blog', locale)),
              },
              { name: post.title, url: buildCanonicalUrl(articlePath) },
            ]),
          ],
        }}
      />
      <div className="container max-w-3xl">
        {/* Back Link */}
        <Link
          href={localizeRoute('/blog', locale)}
          className="text-muted-foreground hover:text-foreground mb-8 inline-flex items-center gap-1.5 text-xs transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{copy.backToAll}</span>
        </Link>

        {locale !== DEFAULT_LOCALE && (
          <div className="border-frozen-cyan/30 bg-frozen-secondary/40 mb-8 flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm">
            <Languages className="text-frozen-cyan mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="text-foreground font-semibold">{copy.fallbackNoticeTitle}</p>
              <p className="text-muted-foreground mt-1">
                {copy.fallbackNoticeDescription.replace(
                  '{language}',
                  localeConfig.nativeName,
                )}
              </p>
            </div>
          </div>
        )}

        <div lang="en" dir="ltr">
          {/* Article Header */}
          <header className="border-border mb-10 border-b pb-8">
            <div className="text-muted-foreground mb-4 flex flex-wrap items-center gap-3 font-mono text-xs">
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
              <span className="text-frozen-cyan flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                {post.author.name}
              </span>
            </div>

            <h1 className="text-foreground mb-4 text-3xl leading-[1.15] font-extrabold tracking-tight sm:text-4xl md:text-5xl">
              {post.title}
            </h1>

            <p className="text-muted-foreground text-base leading-relaxed sm:text-lg">
              {post.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="border-border bg-muted/60 text-muted-foreground rounded border px-2.5 py-0.5 font-mono text-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </header>

          {/* Content Body */}
          <div className="prose prose-slate dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-a:text-frozen-cyan prose-pre:bg-frozen-bg prose-pre:border prose-pre:border-border text-foreground/90 max-w-none font-sans leading-relaxed whitespace-pre-wrap">
            {post.content}
          </div>
        </div>
      </div>
    </div>
  );
}
