import type { Metadata } from 'next';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { getAllProjects } from '@/config/projects';
import {
  generateProjectDetailMetadata,
  ProjectDetailView,
} from '@/components/projects/project-detail-view';

interface ProjectDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return getAllProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  return generateProjectDetailMetadata(slug, DEFAULT_LOCALE);
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  return <ProjectDetailView slug={slug} locale={DEFAULT_LOCALE} />;
}
