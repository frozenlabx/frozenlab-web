import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import { getAllProjects } from '@/config/projects';
import {
  generateProjectDetailMetadata,
  ProjectDetailView,
} from '@/components/projects/project-detail-view';

interface LocalizedProjectDetailPageProps {
  params: Promise<{
    lang: string;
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
}: LocalizedProjectDetailPageProps): Promise<Metadata> {
  const { lang, slug } = await params;
  return generateProjectDetailMetadata(slug, lang);
}

export default async function LocalizedProjectDetailPage({
  params,
}: LocalizedProjectDetailPageProps) {
  const { lang, slug } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <ProjectDetailView slug={slug} locale={lang} />;
}
