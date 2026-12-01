import * as React from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';

interface MarketingShellProps {
  locale: string;
  children: React.ReactNode;
}

export function MarketingShell({ locale, children }: MarketingShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header locale={locale} />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} />
    </div>
  );
}
