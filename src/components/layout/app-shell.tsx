import * as React from 'react';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { FumadocsProvider } from '@/components/layout/fumadocs-provider';
import { JsonLd } from '@/components/seo/json-ld';
import { buildOrganizationSchema, buildWebSiteSchema } from '@/lib/seo';
import { getLocaleConfig } from '@/config/i18n';
import { i18nUI } from '@/lib/i18n-ui';
import '@/app/globals.css';

interface AppShellProps {
  locale: string;
  children: React.ReactNode;
}

/**
 * Shared HTML root shell used across `(en)` and `[lang]` root layouts so every statically
 * exported HTML document carries the accurate BCP-47 `lang` and `dir` attributes.
 */
export function AppShell({ locale, children }: AppShellProps) {
  const localeConfig = getLocaleConfig(locale);
  const i18nProps = i18nUI.provider(localeConfig.code);

  return (
    <html lang={localeConfig.htmlLang} dir={localeConfig.dir} suppressHydrationWarning>
      <body className="bg-background text-foreground selection:bg-frozen-cyan/20 selection:text-frozen-cyan min-h-screen font-sans antialiased">
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@graph': [buildOrganizationSchema(), buildWebSiteSchema()],
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <FumadocsProvider dir={localeConfig.dir} i18nProps={i18nProps}>
            {children}
          </FumadocsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
