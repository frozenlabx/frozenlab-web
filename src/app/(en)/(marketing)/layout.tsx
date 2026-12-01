import * as React from 'react';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { MarketingShell } from '@/components/layout/marketing-shell';

export default function EnglishMarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MarketingShell locale={DEFAULT_LOCALE}>{children}</MarketingShell>;
}
