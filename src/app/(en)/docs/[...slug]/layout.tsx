import * as React from 'react';
import { DocsShell } from '@/components/docs/docs-shell';
import { DEFAULT_LOCALE } from '@/config/i18n';

export default function EnglishDocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell locale={DEFAULT_LOCALE}>{children}</DocsShell>;
}
