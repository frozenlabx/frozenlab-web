import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import { AboutView, generateAboutMetadata } from '@/components/marketing/about-view';

interface LocalizedAboutPageProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: LocalizedAboutPageProps): Promise<Metadata> {
  const { lang } = await params;
  return generateAboutMetadata(lang);
}

export default async function LocalizedAboutPage({ params }: LocalizedAboutPageProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <AboutView locale={lang} />;
}
