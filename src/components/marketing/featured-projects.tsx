import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { getFeaturedProjects } from '@/config/projects';
import { DEFAULT_LOCALE, localizeRoute } from '@/config/i18n';
import { getUiDictionary } from '@/lib/i18n-ui';
import { ProjectCard } from '@/components/projects/project-card';
import { Button } from '@/components/ui/button';

interface FeaturedProjectsProps {
  locale?: string;
}

export function FeaturedProjects({
  locale = DEFAULT_LOCALE,
}: FeaturedProjectsProps = {}) {
  const featured = getFeaturedProjects();
  const dict = getUiDictionary(locale);
  const copy = dict.home.featuredProjects;

  return (
    <section className="border-border/60 bg-muted/20 border-b py-16 md:py-24">
      <div className="container">
        {/* Section Header */}
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
              <Layers className="h-3.5 w-3.5" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2 className="text-foreground text-3xl font-bold tracking-tight">
              {copy.title}
            </h2>
            <p className="text-muted-foreground mt-2 max-w-xl text-sm">
              {copy.description}
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="gap-1.5 self-start md:self-auto"
          >
            <Link href={localizeRoute('/projects', locale)}>
              <span>{copy.viewAllCta.replace('{count}', String(featured.length))}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {featured.map((project) => (
            <ProjectCard key={project.id} project={project} locale={locale} featured />
          ))}
        </div>
      </div>
    </section>
  );
}
