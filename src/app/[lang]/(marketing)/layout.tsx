import * as React from 'react';
import { notFound } from 'next/navigation';
import { isNonDefaultLocale } from '@/config/i18n';
import { MarketingShell } from '@/components/layout/marketing-shell';

interface LocalizedMarketingLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    lang: string;
  }>;
}

export default async function LocalizedMarketingLayout({
  children,
  params,
}: LocalizedMarketingLayoutProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <MarketingShell locale={lang}>{children}</MarketingShell>;
}
