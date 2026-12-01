import * as React from 'react';
import type { Metadata, Viewport } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { DEFAULT_LOCALE } from '@/config/i18n';
import { buildRootMetadata, SHARED_VIEWPORT } from '@/lib/seo';

export const metadata: Metadata = buildRootMetadata(DEFAULT_LOCALE);
export const viewport: Viewport = SHARED_VIEWPORT;

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return <AppShell locale={DEFAULT_LOCALE}>{children}</AppShell>;
}
