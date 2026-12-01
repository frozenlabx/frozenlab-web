import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import {
  generateProjectsMetadata,
  ProjectsView,
} from '@/components/projects/projects-view';

interface LocalizedProjectsPageProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: LocalizedProjectsPageProps): Promise<Metadata> {
  const { lang } = await params;
  return generateProjectsMetadata(lang);
}

export default async function LocalizedProjectsPage({
  params,
}: LocalizedProjectsPageProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <ProjectsView locale={lang} />;
}
