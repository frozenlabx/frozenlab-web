import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import {
  DocsPortalView,
  generateDocsPortalMetadata,
} from '@/components/docs/docs-portal-view';

interface LocalizedDocsPortalProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: LocalizedDocsPortalProps): Promise<Metadata> {
  const { lang } = await params;
  return generateDocsPortalMetadata(lang);
}

export default async function LocalizedDocsPortalPage({
  params,
}: LocalizedDocsPortalProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <DocsPortalView locale={lang} />;
}
