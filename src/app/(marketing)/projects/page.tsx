import type { Metadata } from 'next';
import { getAllProjects } from '@/config/projects';
import { ProjectGrid } from '@/components/projects/project-grid';
import { JsonLd } from '@/components/seo/json-ld';
import { siteConfig } from '@/config/site';
import {
  buildBreadcrumbSchema,
  buildCanonicalUrl,
  buildPageMetadata,
  buildSoftwareApplicationSchema,
} from '@/lib/seo';
import { Layers } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Open-Source Projects',
  description:
    'Explore FrozenLab open-source developer tools: VetroLog, Flutter-Kick, Image Quality Guard, and UI Guard. 100% free and MIT licensed.',
  pathname: '/projects',
});

export default function ProjectsPage() {
  const projects = getAllProjects();

  return (
    <div className="py-12 md:py-20">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              name: 'Open-Source Projects | FrozenLab',
              url: buildCanonicalUrl('/projects'),
              description:
                'Registry of 100% free, open-source developer tools built by FrozenLab.',
              publisher: {
                '@id': `${siteConfig.url}/#organization`,
              },
            },
            {
              '@type': 'ItemList',
              itemListElement: projects.map((project, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: buildSoftwareApplicationSchema(project),
              })),
            },
            buildBreadcrumbSchema([
              { name: 'Home', url: buildCanonicalUrl('/') },
              { name: 'Projects', url: buildCanonicalUrl('/projects') },
            ]),
          ],
        }}
      />
      <div className="container">
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <div className="text-frozen-cyan mb-2 inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase">
            <Layers className="h-3.5 w-3.5" />
            <span>Project Registry</span>
          </div>
          <h1 className="text-foreground text-3xl font-extrabold tracking-tight sm:text-4xl">
            Open-Source Projects
          </h1>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
            Every tool in the FrozenLab organization is engineered as an independent,
            reusable software solution. Browse projects, inspect source code on GitHub, or
            consult dedicated documentation suites.
          </p>
        </div>

        {/* Interactive Filterable Grid */}
        <ProjectGrid projects={projects} showFilter />
      </div>
    </div>
  );
}
