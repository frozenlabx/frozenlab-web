'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Layers, Home } from 'lucide-react';
import { DocsLink } from '@/components/docs/docs-link';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { localizeRoute, stripLocalePrefix } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { usePreferredLocale } from '@/lib/locale-preference';

export function NotFoundView() {
  const pathname = usePathname();
  const { locale: routeLocale, canonicalPath } = stripLocalePrefix(pathname);
  const isDocsRoute = canonicalPath === '/docs' || canonicalPath.startsWith('/docs/');
  const activeLocale = usePreferredLocale(routeLocale, { isDocsRoute });
  const dict = getUiDictionary(activeLocale);
  const copy = dict.notFound;

  return (
    <div className="flex min-h-screen flex-col">
      <Header locale={activeLocale} />
      <main className="flex flex-1 items-center justify-center py-20">
        <div className="container max-w-lg text-center">
          <div className="border-border bg-card/60 rounded-2xl border p-8 shadow-xl backdrop-blur-md md:p-12">
            <span className="text-frozen-cyan font-mono text-xs tracking-widest uppercase">
              {copy.eyebrow}
            </span>
            <h1 className="text-foreground mt-2 mb-3 text-3xl font-extrabold tracking-tight">
              {copy.title}
            </h1>
            <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
              {copy.description}
            </p>

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="default" className="w-full gap-2 sm:w-auto">
                <Link href={localizeRoute('/', activeLocale)}>
                  <Home className="h-4 w-4" />
                  <span>{copy.returnHome}</span>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="default"
                className="w-full gap-2 sm:w-auto"
              >
                <DocsLink href="/docs" locale={activeLocale}>
                  <BookOpen className="text-frozen-cyan h-4 w-4" />
                  <span>{copy.docsPortal}</span>
                </DocsLink>
              </Button>
            </div>

            <div className="border-border text-muted-foreground mt-6 flex items-center justify-center gap-4 border-t pt-6 text-xs">
              <Link
                href={localizeRoute('/projects', activeLocale)}
                className="hover:text-foreground inline-flex items-center gap-1"
              >
                <Layers className="h-3 w-3" />
                <span>{copy.allProjects}</span>
              </Link>
              <span>&middot;</span>
              <Link
                href={localizeRoute('/blog', activeLocale)}
                className="hover:text-foreground"
              >
                {copy.engineeringBlog}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer locale={activeLocale} />
    </div>
  );
}
