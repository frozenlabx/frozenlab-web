import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import { generateHomeMetadata, HomeView } from '@/components/marketing/home-view';

interface LocalizedHomePageProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata({
  params,
}: LocalizedHomePageProps): Promise<Metadata> {
  const { lang } = await params;
  return generateHomeMetadata(lang);
}

export default async function LocalizedHomePage({ params }: LocalizedHomePageProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <HomeView locale={lang} />;
}
