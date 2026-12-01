import * as React from 'react';
import { notFound } from 'next/navigation';
import { DocsShell } from '@/components/docs/docs-shell';
import { isNonDefaultLocale } from '@/config/i18n';

interface LocalizedDocsLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    lang: string;
  }>;
}

export default async function LocalizedDocsLayout({
  children,
  params,
}: LocalizedDocsLayoutProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <DocsShell locale={lang}>{children}</DocsShell>;
}
