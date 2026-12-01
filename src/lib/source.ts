import { docs } from '../../.source';
import { loader } from 'fumadocs-core/source';
import {
  DEFAULT_LOCALE,
  i18n,
  SUPPORTED_LANGUAGE_CODES,
  SUPPORTED_LOCALES,
  type LocaleConfig,
} from '@/config/i18n';

interface RawVirtualFile {
  type?: string;
  path: string;
}

const mdxSource = docs.toFumadocsSource();
const filesResolver = mdxSource.files as unknown;
const resolvedFiles = (
  typeof filesResolver === 'function'
    ? (filesResolver as () => RawVirtualFile[])()
    : (mdxSource.files as unknown as RawVirtualFile[])
) as RawVirtualFile[];

/**
 * Exact set of locale-prefixed page paths actually present on disk,
 * e.g. `en/vetrolog/index.mdx`, `zh-cn/vetrolog/index.mdx`.
 * Used to distinguish genuine translations from Fumadocs English fallback pages.
 */
const TRANSLATED_PAGE_PATHS = new Set<string>(
  resolvedFiles
    .filter((file) => file.type === 'page' && typeof file.path === 'string')
    .map((file) => file.path.replace(/\\/g, '/')),
);

const ENGLISH_DOC_PATHS: string[] = Array.from(TRANSLATED_PAGE_PATHS)
  .filter((filePath) => filePath.startsWith(`${DEFAULT_LOCALE}/`))
  .map((filePath) => filePath.slice(DEFAULT_LOCALE.length + 1));

export const source = loader({
  baseUrl: '/docs',
  i18n,
  source: {
    ...mdxSource,
    files: resolvedFiles as never,
  },
});

/**
 * Splits a Fumadocs `page.path` (which preserves its original `<locale>/...` directory prefix
 * even when inherited via `fallbackLanguage`) into its source locale and relative doc path.
 */
export function extractRelativeDocPath(pagePath: string): {
  sourceLocale: string;
  relativePath: string;
} {
  const normalized = pagePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const slashIdx = normalized.indexOf('/');

  if (slashIdx > 0) {
    const firstSeg = normalized.slice(0, slashIdx).toLowerCase();
    if (SUPPORTED_LANGUAGE_CODES.includes(firstSeg)) {
      return {
        sourceLocale: firstSeg,
        relativePath: normalized.slice(slashIdx + 1),
      };
    }
  }

  return {
    sourceLocale: DEFAULT_LOCALE,
    relativePath: normalized,
  };
}

/**
 * Returns `true` when the page has a genuine translation file in `content/docs/<locale>/<relativePath>`.
 * Returns `false` when the route is served via Fumadocs's English fallback.
 */
export function isPageTranslated(pagePath: string, locale: string): boolean {
  const { relativePath } = extractRelativeDocPath(pagePath);
  return TRANSLATED_PAGE_PATHS.has(`${locale.toLowerCase()}/${relativePath}`);
}

/**
 * Resolves the physical path relative to `content/docs/` (either localized or fallback English).
 */
export function getPhysicalDocPath(pagePath: string, locale: string): string {
  const { relativePath } = extractRelativeDocPath(pagePath);
  const lang = locale.toLowerCase();
  if (TRANSLATED_PAGE_PATHS.has(`${lang}/${relativePath}`)) {
    return `${lang}/${relativePath}`;
  }
  return `${DEFAULT_LOCALE}/${relativePath}`;
}

/**
 * Lists every configured locale that has an actual translated file for `pagePath`.
 * Drives SEO `hreflang` alternates and sitemap inclusion so untranslated fallback copies are never indexed.
 */
export function getTranslatedLocalesForPage(pagePath: string): LocaleConfig[] {
  const { relativePath } = extractRelativeDocPath(pagePath);
  return SUPPORTED_LOCALES.filter((locale) =>
    TRANSLATED_PAGE_PATHS.has(`${locale.code}/${relativePath}`),
  );
}

/**
 * Computes translation progress counts for a specific project and locale.
 */
export function getProjectTranslationStats(
  projectSlug: string,
  locale: string,
): { translated: number; total: number } {
  const prefix = `${projectSlug}/`;
  const projectFiles = ENGLISH_DOC_PATHS.filter((p) => p.startsWith(prefix));
  const total = projectFiles.length;
  if (locale === DEFAULT_LOCALE) {
    return { translated: total, total };
  }
  const translated = projectFiles.filter((relPath) =>
    TRANSLATED_PAGE_PATHS.has(`${locale.toLowerCase()}/${relPath}`),
  ).length;
  return { translated, total };
}

/**
 * Computes overall documentation translation coverage for a given locale.
 */
export function getLocaleTranslationStats(locale: string): {
  translated: number;
  total: number;
} {
  const total = ENGLISH_DOC_PATHS.length;
  if (locale === DEFAULT_LOCALE) {
    return { translated: total, total };
  }
  const translated = ENGLISH_DOC_PATHS.filter((relPath) =>
    TRANSLATED_PAGE_PATHS.has(`${locale.toLowerCase()}/${relPath}`),
  ).length;
  return { translated, total };
}

export function getAllEnglishDocRelativePaths(): readonly string[] {
  return ENGLISH_DOC_PATHS;
}
