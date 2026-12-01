import * as React from 'react';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { getNonDefaultLocales, isNonDefaultLocale } from '@/config/i18n';
import { buildRootMetadata, SHARED_VIEWPORT } from '@/lib/seo';

interface LocalizedRootLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    lang: string;
  }>;
}

export const viewport: Viewport = SHARED_VIEWPORT;

export async function generateStaticParams() {
  return getNonDefaultLocales().map((locale) => ({
    lang: locale.code,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildRootMetadata(lang);
}

export default async function LocalizedRootLayout({
  children,
  params,
}: LocalizedRootLayoutProps) {
  const { lang } = await params;

  if (!isNonDefaultLocale(lang)) {
    notFound();
  }

  return <AppShell locale={lang}>{children}</AppShell>;
}
