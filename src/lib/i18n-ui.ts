import { defineI18nUI } from 'fumadocs-ui/i18n';
import {
  DEFAULT_LOCALE,
  i18n,
  SUPPORTED_LANGUAGE_CODES,
  type PartialUiDictionary,
  type UiDictionary,
} from '@/config/i18n';
import type { Project } from '@/types/project';
import type { NavItem } from '@/config/navigation';
import enDict from '@/config/locales/en.json';
import zhCnDict from '@/config/locales/zh-cn.json';
import hiDict from '@/config/locales/hi.json';

/**
 * Map every registered locale code in `src/config/i18n.ts` to its dictionary JSON.
 * Any missing translation key gracefully falls back to English (`en.json`).
 */
const RAW_DICTIONARIES: Record<string, PartialUiDictionary> = {
  en: enDict,
  'zh-cn': zhCnDict,
  hi: hiDict,
};

const baseDictionary: UiDictionary = enDict as UiDictionary;

function mergeDictionary(partial?: PartialUiDictionary): UiDictionary {
  if (!partial) return baseDictionary;
  return {
    displayName: partial.displayName ?? baseDictionary.displayName,
    fumadocs: {
      ...baseDictionary.fumadocs,
      ...partial.fumadocs,
    },
    nav: {
      ...baseDictionary.nav,
      ...partial.nav,
      descriptions: {
        ...baseDictionary.nav.descriptions,
        ...partial.nav?.descriptions,
      },
      footerCategories: {
        ...baseDictionary.nav.footerCategories,
        ...partial.nav?.footerCategories,
      },
      footerItems: {
        ...baseDictionary.nav.footerItems,
        ...partial.nav?.footerItems,
      },
    },
    footer: {
      ...baseDictionary.footer,
      ...partial.footer,
    },
    docs: {
      ...baseDictionary.docs,
      ...partial.docs,
    },
    portal: {
      ...baseDictionary.portal,
      ...partial.portal,
      projectDescriptions: {
        ...baseDictionary.portal.projectDescriptions,
        ...partial.portal?.projectDescriptions,
      },
    },
    home: {
      metaTitle: partial.home?.metaTitle ?? baseDictionary.home.metaTitle,
      metaDescription:
        partial.home?.metaDescription ?? baseDictionary.home.metaDescription,
      ogAlt: partial.home?.ogAlt ?? baseDictionary.home.ogAlt,
      hero: {
        ...baseDictionary.home.hero,
        ...partial.home?.hero,
      },
      featuredProjects: {
        ...baseDictionary.home.featuredProjects,
        ...partial.home?.featuredProjects,
      },
      philosophy: {
        ...baseDictionary.home.philosophy,
        ...partial.home?.philosophy,
      },
      faq: {
        ...baseDictionary.home.faq,
        ...partial.home?.faq,
      },
      contributeCta: {
        ...baseDictionary.home.contributeCta,
        ...partial.home?.contributeCta,
      },
    },
    projectsPage: {
      ...baseDictionary.projectsPage,
      ...partial.projectsPage,
      statusLabels: {
        ...baseDictionary.projectsPage.statusLabels,
        ...partial.projectsPage?.statusLabels,
      },
      categories: {
        ...baseDictionary.projectsPage.categories,
        ...partial.projectsPage?.categories,
      },
      projectCopy: {
        ...baseDictionary.projectsPage.projectCopy,
        ...partial.projectsPage?.projectCopy,
      },
    },
    aboutPage: {
      ...baseDictionary.aboutPage,
      ...partial.aboutPage,
    },
    blogPage: {
      ...baseDictionary.blogPage,
      ...partial.blogPage,
    },
    notFound: {
      ...baseDictionary.notFound,
      ...partial.notFound,
    },
  };
}

const MERGED_DICTIONARIES: Record<string, UiDictionary> = Object.fromEntries(
  SUPPORTED_LANGUAGE_CODES.map((code) => [code, mergeDictionary(RAW_DICTIONARIES[code])]),
);

const fumadocsTranslations = Object.fromEntries(
  SUPPORTED_LANGUAGE_CODES.map((code) => {
    const dict = MERGED_DICTIONARIES[code] ?? baseDictionary;
    return [
      code,
      {
        displayName: dict.displayName,
        ...dict.fumadocs,
      },
    ];
  }),
);

export const i18nUI = defineI18nUI(i18n, {
  translations: fumadocsTranslations,
});

export function getUiDictionary(locale?: string): UiDictionary {
  const key = (locale ?? DEFAULT_LOCALE).toLowerCase();
  return MERGED_DICTIONARIES[key] ?? baseDictionary;
}

export interface LocalizedProject extends Omit<Project, 'category'> {
  category: string;
  canonicalCategory: Project['category'];
}

/**
 * Returns a localized copy of a project definition (falling back to English fields from `projects.ts`
 * whenever a locale has not provided custom marketing copy).
 */
export function getLocalizedProject(project: Project, locale?: string): LocalizedProject {
  const dict = getUiDictionary(locale);
  const override = dict.projectsPage.projectCopy[project.slug];
  const localizedCategory =
    override?.category ??
    dict.projectsPage.categories[project.category] ??
    project.category;

  return {
    ...project,
    category: localizedCategory,
    canonicalCategory: project.category,
    summary: override?.summary ?? project.summary,
    description: override?.description ?? project.description,
    highlights: override?.highlights ?? project.highlights,
  };
}

/**
 * Resolves localized display title and description for top-level navigation items.
 */
export function getLocalizedMainNavItem(
  item: NavItem,
  dict: UiDictionary,
): { title: string; description?: string } {
  switch (item.href) {
    case '/':
      return { title: dict.nav.home, description: dict.nav.descriptions.home };
    case '/projects':
      return { title: dict.nav.projects, description: dict.nav.descriptions.projects };
    case '/docs':
      return {
        title: dict.nav.documentation,
        description: dict.nav.descriptions.documentation,
      };
    case '/blog':
      return { title: dict.nav.blog, description: dict.nav.descriptions.blog };
    case '/about':
      return { title: dict.nav.about, description: dict.nav.descriptions.about };
    default:
      return { title: item.title, description: item.description };
  }
}
