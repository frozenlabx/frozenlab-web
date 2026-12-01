import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpen, ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import { AppImage as Image } from '@/components/ui/image';
import { DocsLink } from '@/components/docs/docs-link';
import { LocalePreferenceRedirect } from '@/components/docs/docs-portal-redirect';
import { GithubIcon } from '@/components/ui/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/seo/json-ld';
import { getProjectBySlug } from '@/config/projects';
import { localizeRoute, SUPPORTED_LOCALES } from '@/config/i18n';
import { getLocalizedProject, getUiDictionary } from '@/lib/i18n-ui';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildHreflangLanguages,
  buildPageMetadata,
  buildSoftwareApplicationSchema,
} from '@/lib/seo';

export function generateProjectDetailMetadata(slug: string, locale: string): Metadata {
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: 'Project Not Found',
    };
  }

  const dict = getUiDictionary(locale);
  const localized = getLocalizedProject(project, locale);
  const canonicalEnPath = `/projects/${project.slug}`;
  const localizedPath = localizeRoute(canonicalEnPath, locale);

  return buildPageMetadata({
    title: `${localized.name} — ${dict.projectsPage.detailTitleSuffix}`,
    description: localized.summary,
    pathname: localizedPath,
    locale,
    alternatesLanguages: buildHreflangLanguages(canonicalEnPath, [...SUPPORTED_LOCALES]),
    indexable: true,
    tags: [localized.name, localized.category, ...localized.tags],
  });
}

interface ProjectDetailViewProps {
  slug: string;
  locale: string;
}

export function ProjectDetailView({ slug, locale }: ProjectDetailViewProps) {
  const rawProject = getProjectBySlug(slug);

  if (!rawProject) {
    notFound();
  }

  const dict = getUiDictionary(locale);
  const copy = dict.projectsPage;
  const project = getLocalizedProject(rawProject, locale);
  const status = project.releaseInfo?.status ?? 'alpha';
  const statusLabel = copy.statusLabels[status] ?? status;
  const detailPath = localizeRoute(`/projects/${project.slug}`, locale);

  return (
    <div className="py-12 md:py-20">
      <LocalePreferenceRedirect locale={locale} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            buildSoftwareApplicationSchema(project, locale),
            buildBreadcrumbSchema([
              { name: dict.nav.home, url: buildCanonicalUrl(localizeRoute('/', locale)) },
              {
                name: dict.nav.projects,
                url: buildCanonicalUrl(localizeRoute('/projects', locale)),
              },
              {
                name: project.name,
                url: buildCanonicalUrl(detailPath),
              },
            ]),
          ],
        }}
      />
      <div className="container max-w-4xl">
        {/* Back Link */}
        <Link
          href={localizeRoute('/projects', locale)}
          className="text-muted-foreground hover:text-foreground mb-8 inline-flex items-center gap-1.5 text-xs transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{copy.backToAllProjects}</span>
        </Link>

        {/* Project Header */}
        <div className="border-border flex flex-col items-start justify-between gap-6 border-b pb-8 sm:flex-row">
          <div className="flex items-start gap-4">
            <div className="border-border bg-card/60 relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border p-1.5 shadow-sm">
              <Image
                src={project.logo}
                alt={`${project.name} logo`}
                width={56}
                height={56}
                className="h-full w-full rounded-xl object-contain"
                priority
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {project.name}
                </h1>
                {project.releaseInfo && (
                  <Badge
                    variant={
                      status === 'stable'
                        ? 'stable'
                        : status === 'beta'
                          ? 'beta'
                          : 'alpha'
                    }
                  >
                    v{project.releaseInfo.version} &middot; {statusLabel}
                  </Badge>
                )}
              </div>
              <p className="text-frozen-cyan mt-1 font-mono text-xs">
                {project.category}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <Button asChild size="default" className="flex-1 gap-2 sm:flex-none">
              <DocsLink href={project.docsUrl} locale={locale}>
                <BookOpen className="h-4 w-4" />
                <span>{copy.documentationCta}</span>
              </DocsLink>
            </Button>

            <Button
              asChild
              variant="outline"
              size="default"
              className="flex-1 gap-2 sm:flex-none"
            >
              <Link href={project.githubUrl} target="_blank" rel="noreferrer">
                <GithubIcon className="h-4 w-4" />
                <span>{copy.githubRepoCta}</span>
                <ExternalLink className="ml-0.5 h-3.5 w-3.5 opacity-60" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Overview & Summary */}
        <div className="space-y-8 py-8">
          <div>
            <h2 className="text-foreground mb-3 text-lg font-bold">
              {copy.overviewHeading}
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed">
              {project.summary}
            </p>
          </div>

          {/* Highlights */}
          {project.highlights && project.highlights.length > 0 && (
            <div>
              <h2 className="text-foreground mb-4 text-lg font-bold">
                {copy.highlightsHeading}
              </h2>
              <ul className="grid grid-cols-1 gap-3">
                {project.highlights.map((highlight, idx) => (
                  <li
                    key={idx}
                    className="border-border bg-card/40 text-foreground/90 flex items-start gap-3 rounded-lg border p-4 text-sm"
                  >
                    <CheckCircle2 className="text-frozen-cyan mt-0.5 h-4 w-4 shrink-0" />
                    <span className="leading-relaxed">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Technology Tags */}
          <div>
            <h2 className="text-muted-foreground mb-3 font-mono text-sm font-semibold tracking-wider uppercase">
              {copy.tagsHeading}
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="border-border bg-frozen-secondary text-foreground rounded-md border px-3 py-1 font-mono text-xs"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Documentation Banner */}
          <div className="border-frozen-cyan/30 bg-frozen-secondary/40 flex flex-col items-start justify-between gap-4 rounded-xl border p-6 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-foreground font-bold">
                {copy.readyHeading.replace('{project}', project.name)}
              </h3>
              <p className="text-muted-foreground mt-1 text-xs">
                {copy.readyDescription}
              </p>
            </div>
            <Button asChild size="sm" className="shrink-0 gap-1.5">
              <DocsLink href={project.docsUrl} locale={locale}>
                <span>{copy.openDocsCta}</span>
                <BookOpen className="h-3.5 w-3.5" />
              </DocsLink>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
