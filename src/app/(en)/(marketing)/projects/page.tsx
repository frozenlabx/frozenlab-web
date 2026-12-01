import type { Metadata } from 'next';
import { DEFAULT_LOCALE } from '@/config/i18n';
import {
  generateProjectsMetadata,
  ProjectsView,
} from '@/components/projects/projects-view';

export const metadata: Metadata = generateProjectsMetadata(DEFAULT_LOCALE);

export default function ProjectsPage() {
  return <ProjectsView locale={DEFAULT_LOCALE} />;
}
