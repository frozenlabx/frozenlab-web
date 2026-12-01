import type { Metadata } from 'next';
import {
  DocsPortalView,
  generateDocsPortalMetadata,
} from '@/components/docs/docs-portal-view';
import { DEFAULT_LOCALE } from '@/config/i18n';

export const metadata: Metadata = generateDocsPortalMetadata(DEFAULT_LOCALE);

export default function EnglishDocsPortalPage() {
  return <DocsPortalView locale={DEFAULT_LOCALE} />;
}
