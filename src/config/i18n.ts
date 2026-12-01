import { defineI18n } from 'fumadocs-core/i18n';
import type { Translations } from 'fumadocs-ui/i18n';

/**
 * Localized copy override for an individual open-source project card/detail page.
 */
export interface LocalizedProjectCopy {
  category?: string;
  summary?: string;
  description?: string;
  highlights?: string[];
}

/**
 * Complete UI dictionary shape for site navigation, marketing pages, documentation portals,
 * layouts, and feedback controls.
 */
export interface UiDictionary {
  displayName: string;
  fumadocs: Translations;
  nav: {
    home: string;
    projects: string;
    documentation: string;
    blog: string;
    about: string;
    descriptions: {
      home: string;
      projects: string;
      documentation: string;
      blog: string;
      about: string;
    };
    docsPortalCta: string;
    exploreDocsCta: string;
    githubOrgLabel: string;
    homeAriaLabel: string;
    mainNavAriaLabel: string;
    toggleMenuAriaLabel: string;
    footerCategories: Record<string, string>;
    footerItems: Record<string, string>;
  };
  footer: {
    tagline: string;
    licensePrefix: string;
    licenseName: string;
    languageNavAriaLabel: string;
    staticBadge: string;
  };
  docs: {
    scopeLabel: string;
    selectProjectAriaLabel: string;
    languageLabel: string;
    selectLanguageAriaLabel: string;
    editOnGithub: string;
    editEnglishOnGithub: string;
    translateOnGithub: string;
    reportIssue: string;
    translatedBadge: string;
    fallbackBadge: string;
    fallbackBannerTitle: string;
    fallbackBannerDescription: string;
    viewCanonicalEnglish: string;
    navSubtitle: string;
  };
  portal: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    quickLinksLabel: string;
    gettingStarted: string;
    docsHome: string;
    exploreProject: string;
    translationProgress: string;
    languagesHeading: string;
    contributorEyebrow: string;
    contributorTitle: string;
    contributorDescription: string;
    contributorCta: string;
    projectDescriptions: Record<string, string>;
  };
  home: {
    metaTitle: string;
    metaDescription: string;
    ogAlt: string;
    hero: {
      badge: string;
      headlineLine1: string;
      headlineAccent: string;
      subtextPrefix: string;
      subtextHighlight: string;
      subtextSuffix: string;
      pillars: string[];
      ctaExploreProjects: string;
      ctaSponsor: string;
      ctaGithub: string;
    };
    featuredProjects: {
      eyebrow: string;
      title: string;
      description: string;
      viewAllCta: string;
    };
    philosophy: {
      eyebrow: string;
      title: string;
      description: string;
      principles: Array<{ title: string; description: string }>;
    };
    faq: {
      eyebrow: string;
      title: string;
      description: string;
      items: Array<{ question: string; answer: string }>;
    };
    contributeCta: {
      eyebrow: string;
      title: string;
      description: string;
      guideCta: string;
      portalCta: string;
      sponsorCta: string;
      githubCta: string;
    };
  };
  projectsPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    collectionDescription: string;
    searchPlaceholder: string;
    allCategoriesLabel: string;
    emptyState: string;
    cardDocs: string;
    cardRepo: string;
    cardDetails: string;
    backToAllProjects: string;
    documentationCta: string;
    githubRepoCta: string;
    overviewHeading: string;
    highlightsHeading: string;
    tagsHeading: string;
    readyHeading: string;
    readyDescription: string;
    openDocsCta: string;
    detailTitleSuffix: string;
    statusLabels: Record<string, string>;
    categories: Record<string, string>;
    projectCopy: Record<string, LocalizedProjectCopy>;
  };
  aboutPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    lead: string;
    missionHeading: string;
    missionParagraphs: string[];
    tenetsHeading: string;
    tenets: Array<{ title: string; description: string }>;
    communityTitle: string;
    communityDescription: string;
    communityGithubCta: string;
    communityProjectsCta: string;
  };
  blogPage: {
    metaTitle: string;
    metaDescription: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    readArticle: string;
    backToAll: string;
    fallbackNoticeTitle: string;
    fallbackNoticeDescription: string;
  };
  notFound: {
    eyebrow: string;
    title: string;
    description: string;
    returnHome: string;
    docsPortal: string;
    allProjects: string;
    engineeringBlog: string;
  };
}

export interface PartialUiDictionary {
  displayName?: string;
  fumadocs?: Partial<Translations>;
  nav?: Partial<
    Omit<UiDictionary['nav'], 'descriptions' | 'footerCategories' | 'footerItems'>
  > & {
    descriptions?: Partial<UiDictionary['nav']['descriptions']>;
    footerCategories?: Record<string, string>;
    footerItems?: Record<string, string>;
  };
  footer?: Partial<UiDictionary['footer']>;
  docs?: Partial<UiDictionary['docs']>;
  portal?: Partial<Omit<UiDictionary['portal'], 'projectDescriptions'>> & {
    projectDescriptions?: Record<string, string>;
  };
  home?: {
    metaTitle?: string;
    metaDescription?: string;
    ogAlt?: string;
    hero?: Partial<UiDictionary['home']['hero']>;
    featuredProjects?: Partial<UiDictionary['home']['featuredProjects']>;
    philosophy?: Partial<UiDictionary['home']['philosophy']>;
    faq?: Partial<UiDictionary['home']['faq']>;
    contributeCta?: Partial<UiDictionary['home']['contributeCta']>;
  };
  projectsPage?: Partial<
    Omit<UiDictionary['projectsPage'], 'statusLabels' | 'categories' | 'projectCopy'>
  > & {
    statusLabels?: Record<string, string>;
    categories?: Record<string, string>;
    projectCopy?: Record<string, LocalizedProjectCopy>;
  };
  aboutPage?: Partial<UiDictionary['aboutPage']>;
  blogPage?: Partial<UiDictionary['blogPage']>;
  notFound?: Partial<UiDictionary['notFound']>;
}

/**
 * Metadata definition for each supported documentation language.
 */
export interface LocaleConfig {
  /** Lowercase URL path prefix used on GitHub Pages (case-safe) */
  code: string;
  /** Standard BCP-47 language tag for `<html lang="...">` and Schema.org `inLanguage` */
  htmlLang: string;
  /** Search-engine hreflang attribute value */
  hreflang: string;
  /** OpenGraph og:locale value */
  ogLocale: string;
  /** Text direction for layout (`ltr` or `rtl`) */
  dir: 'ltr' | 'rtl';
  /** Native script display name shown in Language Switcher */
  nativeName: string;
  /** English display name shown as helpful subtitle */
  englishName: string;
}

/**
 * FrozenLab Extensible Locale Registry
 *
 * HOW OPEN-SOURCE CONTRIBUTORS CAN ADD A NEW LANGUAGE:
 * 1. Copy `content/docs/en/` documentation pages into `content/docs/<your-locale-code>/`.
 * 2. Create `src/config/locales/<your-locale-code>.json` (copy `en.json` and translate UI strings).
 * 3. Register your locale metadata in `SUPPORTED_LOCALES` below and map its dictionary in `src/lib/i18n-ui.ts`.
 * 4. Run `pnpm check && pnpm build` to verify links, metadata, hreflang, and static HTML export.
 *
 * URL codes MUST be lowercase and free of digits (Fumadocs dir parser constraint), e.g.:
 * 'zh-cn', 'zh-tw', 'hi', 'bn', 'es', 'fr', 'de', 'ja', 'ko', 'pt-br', 'ar'.
 */
export const DEFAULT_LOCALE = 'en' as const;

export const SUPPORTED_LOCALES: readonly LocaleConfig[] = [
  {
    code: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    ogLocale: 'en_US',
    dir: 'ltr',
    nativeName: 'English',
    englishName: 'English',
  },
  {
    code: 'zh-cn',
    htmlLang: 'zh-CN',
    hreflang: 'zh-CN',
    ogLocale: 'zh_CN',
    dir: 'ltr',
    nativeName: '简体中文',
    englishName: 'Chinese (Simplified)',
  },
  {
    code: 'hi',
    htmlLang: 'hi',
    hreflang: 'hi',
    ogLocale: 'hi_IN',
    dir: 'ltr',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
  },
] as const;

export const SUPPORTED_LANGUAGE_CODES: string[] = SUPPORTED_LOCALES.map(
  (locale) => locale.code,
);

const LOCALE_MAP = new Map<string, LocaleConfig>(
  SUPPORTED_LOCALES.map((locale) => [locale.code, locale]),
);

/**
 * Fumadocs core i18n configuration.
 * - `hideLocale: 'default-locale'`: English stays at `/docs/...`; others live at `/<lang>/docs/...`.
 * - `parser: 'dir'`: keeps each language isolated in `content/docs/<lang>/...`.
 * - `fallbackLanguage: 'en'`: renders full sidebars even for partial translations
 *   (SEO duplicate-content risk is neutralized via `noindex` + English canonical on fallback pages).
 */
export const i18n = defineI18n({
  defaultLanguage: DEFAULT_LOCALE,
  languages: SUPPORTED_LANGUAGE_CODES,
  hideLocale: 'default-locale',
  parser: 'dir',
  fallbackLanguage: DEFAULT_LOCALE,
});

export function isValidLocale(locale: string): boolean {
  return LOCALE_MAP.has(locale.toLowerCase());
}

export function isNonDefaultLocale(locale: string): boolean {
  const normalized = locale.toLowerCase();
  return normalized !== DEFAULT_LOCALE && LOCALE_MAP.has(normalized);
}

export function getLocaleConfig(locale?: string): LocaleConfig {
  if (!locale) {
    return SUPPORTED_LOCALES[0]!;
  }
  return LOCALE_MAP.get(locale.toLowerCase()) ?? SUPPORTED_LOCALES[0]!;
}

export function getNonDefaultLocales(): LocaleConfig[] {
  return SUPPORTED_LOCALES.filter((locale) => locale.code !== DEFAULT_LOCALE);
}

/**
 * Extracts active locale and unprefixed canonical pathname from a Next.js pathname
 * (which already excludes Next.js `basePath`).
 *
 * Examples:
 * - `/docs/vetrolog` -> `{ locale: 'en', canonicalPath: '/docs/vetrolog' }`
 * - `/zh-cn/docs/vetrolog` -> `{ locale: 'zh-cn', canonicalPath: '/docs/vetrolog' }`
 * - `/hi/docs` -> `{ locale: 'hi', canonicalPath: '/docs' }`
 */
export function stripLocalePrefix(pathname: string): {
  locale: string;
  canonicalPath: string;
} {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const segments = clean.split('/').filter(Boolean);
  const firstSegment = segments[0]?.toLowerCase();

  if (firstSegment && isNonDefaultLocale(firstSegment)) {
    const remaining = segments.slice(1).join('/');
    return {
      locale: firstSegment,
      canonicalPath: remaining ? `/${remaining}` : '/',
    };
  }

  return {
    locale: DEFAULT_LOCALE,
    canonicalPath: clean || '/',
  };
}

const LOCALIZABLE_ROUTE_PREFIXES = ['/projects', '/blog', '/about', '/docs'] as const;

/**
 * Returns true if an unprefixed canonical path represents a localized application route
 * (excluding static files like `/images/...`, `/llms.txt`, `/robots.txt`, `/sitemap.xml`).
 */
export function isLocalizablePath(canonicalPath: string): boolean {
  if (canonicalPath === '/') {
    return true;
  }
  return LOCALIZABLE_ROUTE_PREFIXES.some(
    (prefix) => canonicalPath === prefix || canonicalPath.startsWith(`${prefix}/`),
  );
}

/**
 * Rewrites any localizable internal route (`/`, `/projects`, `/blog`, `/about`, `/docs/...`)
 * to the target locale URL (`/${locale}/...` for non-default locales, unprefixed for English),
 * preserving hashes and query strings while leaving external links and static assets untouched.
 */
export function localizeRoute(href: string, targetLocale: string): string {
  if (!href || !href.startsWith('/') || href.startsWith('//')) {
    return href;
  }

  const match = href.match(/^([^?#]*)(.*)$/);
  const pathPart = match?.[1] ?? href;
  const suffix = match?.[2] ?? '';

  const { canonicalPath: rawCanonical } = stripLocalePrefix(pathPart);
  const canonicalPath =
    rawCanonical.length > 1 && rawCanonical.endsWith('/')
      ? rawCanonical.slice(0, -1)
      : rawCanonical;

  if (!isLocalizablePath(canonicalPath)) {
    return href;
  }

  const normalizedLocale = getLocaleConfig(targetLocale).code;
  if (normalizedLocale === DEFAULT_LOCALE) {
    return `${canonicalPath}${suffix}`;
  }

  if (canonicalPath === '/') {
    return `/${normalizedLocale}${suffix}`;
  }

  return `/${normalizedLocale}${canonicalPath}${suffix}`;
}

/**
 * Rewrites a canonical documentation path (e.g. `/docs/vetrolog`) to a target locale URL
 * (`/${locale}/docs/...` for non-default locales, `/docs/...` for English), preserving hashes/queries.
 * Non-documentation links (marketing/external) are returned untouched.
 */
export function localizeDocsHref(href: string, targetLocale: string): string {
  if (!href || !href.startsWith('/') || href.startsWith('//')) {
    return href;
  }

  const match = href.match(/^([^?#]*)(.*)$/);
  const pathPart = match?.[1] ?? href;
  const { canonicalPath } = stripLocalePrefix(pathPart);

  // Only localize routes under `/docs`
  if (canonicalPath !== '/docs' && !canonicalPath.startsWith('/docs/')) {
    return href;
  }

  return localizeRoute(href, targetLocale);
}
