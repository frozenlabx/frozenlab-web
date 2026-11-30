import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { getAllProjects } from '@/config/projects';
import { getAllBlogPosts } from '@/lib/blog';
import { source } from '@/lib/source';

export const dynamic = 'force-static';

function getFileModifiedDate(relativePath: string, fallback: Date): string {
  try {
    const stat = fs.statSync(path.join(process.cwd(), relativePath));
    return stat.mtime.toISOString();
  } catch {
    return fallback.toISOString();
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;
  const projectsConfigDate = getFileModifiedDate(
    'src/config/projects.ts',
    new Date('2026-11-30T00:00:00.000Z'),
  );
  const homeDate = getFileModifiedDate(
    'src/app/(marketing)/page.tsx',
    new Date('2026-11-30T00:00:00.000Z'),
  );

  // Base marketing routes
  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: homeDate,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: projectsConfigDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/docs`,
      lastModified: projectsConfigDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: homeDate,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: getFileModifiedDate(
        'src/app/(marketing)/about/page.tsx',
        new Date('2026-11-30T00:00:00.000Z'),
      ),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  // Projects detail pages
  const projects = getAllProjects();
  for (const project of projects) {
    routes.push({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: projectsConfigDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  }

  // Blog posts
  const posts = getAllBlogPosts();
  for (const post of posts) {
    routes.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.date).toISOString(),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  // Documentation pages (higher priority for project landing index docs)
  const docPages = source.getPages();
  for (const page of docPages) {
    const segments = page.url
      .replace(/^\/docs\/?/, '')
      .split('/')
      .filter(Boolean);
    const isProjectRoot = segments.length === 1;
    const docDate = getFileModifiedDate(
      `content/docs/${page.file.path}`,
      new Date('2026-11-30T00:00:00.000Z'),
    );

    routes.push({
      url: `${baseUrl}${page.url}`,
      lastModified: docDate,
      changeFrequency: 'weekly',
      priority: isProjectRoot ? 0.9 : 0.8,
    });
  }

  return routes;
}
