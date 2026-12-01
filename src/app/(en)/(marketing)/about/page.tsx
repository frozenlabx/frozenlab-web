import type { Metadata } from 'next';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { AboutView, generateAboutMetadata } from '@/components/marketing/about-view';

export const metadata: Metadata = generateAboutMetadata(DEFAULT_LOCALE);

export default function AboutPage() {
  return <AboutView locale={DEFAULT_LOCALE} />;
}
