import type { Metadata } from 'next';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { generateHomeMetadata, HomeView } from '@/components/marketing/home-view';

export const metadata: Metadata = generateHomeMetadata(DEFAULT_LOCALE);

export default function HomePage() {
  return <HomeView locale={DEFAULT_LOCALE} />;
}
