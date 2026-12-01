#!/usr/bin/env node

/**
 * FrozenLab Multilingual Content & Documentation Validator
 *
 * Enforces:
 * 1. Registered locale integrity (`src/config/i18n.ts` <-> `src/config/locales/*.json` <-> `content/docs/<lang>`)
 * 2. Project registry alignment (`src/config/projects.ts` <-> `content/docs/en/<slug>`)
 * 3. Mirrored file parity across non-default locales (catches typos / orphaned translations)
 * 4. Valid `meta.json` structure (resolving localized or fallback English targets)
 * 5. Valid MDX YAML frontmatter (`title`, `description`) and internal links across all locales
 */

import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT_DIR = process.cwd();
const DOCS_DIR = path.join(ROOT_DIR, 'content/docs');
const DEFAULT_LOCALE = 'en';
const EN_DOCS_DIR = path.join(DOCS_DIR, DEFAULT_LOCALE);
const BLOG_DIR = path.join(ROOT_DIR, 'content/blog');
const PROJECTS_CONFIG = path.join(ROOT_DIR, 'src/config/projects.ts');
const I18N_CONFIG = path.join(ROOT_DIR, 'src/config/i18n.ts');
const LOCALES_DICT_DIR = path.join(ROOT_DIR, 'src/config/locales');

let errorCount = 0;
let checkedFiles = 0;

function logError(file, message) {
  console.error(`\x1b[31m[ERROR]\x1b[0m ${path.relative(ROOT_DIR, file)}: ${message}`);
  errorCount++;
}

function logInfo(message) {
  console.log(`\x1b[36m[INFO]\x1b[0m ${message}`);
}

function logSuccess(message) {
  console.log(`\x1b[32m[PASS]\x1b[0m ${message}`);
}

function loadRegisteredLocales() {
  if (!fs.existsSync(I18N_CONFIG)) {
    logError(I18N_CONFIG, 'src/config/i18n.ts file not found');
    return ['en'];
  }
  const raw = fs.readFileSync(I18N_CONFIG, 'utf8');
  const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '');

  const codes = [...stripped.matchAll(/code:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  if (codes.length === 0) {
    logError(I18N_CONFIG, 'No locales registered in SUPPORTED_LOCALES');
    return ['en'];
  }

  for (const code of codes) {
    if (!/^[a-z]+(-[a-z]+)*$/.test(code)) {
      logError(
        I18N_CONFIG,
        `Locale code "${code}" must be lowercase letters/hyphens with no digits (Fumadocs dir parser requirement)`,
      );
    }
    const dictPath = path.join(LOCALES_DICT_DIR, `${code}.json`);
    if (!fs.existsSync(dictPath)) {
      logError(dictPath, `Missing UI dictionary JSON for registered locale "${code}"`);
    } else {
      checkedFiles++;
      try {
        const parsed = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
        if (!parsed.displayName) {
          logError(dictPath, 'UI dictionary missing "displayName"');
        }
      } catch (err) {
        logError(dictPath, `Invalid JSON in UI dictionary: ${err.message}`);
      }
    }
  }

  return codes;
}

// 1. Validate root folders inside content/docs correspond only to registered locales
function validateDocsLocaleDirectories(registeredLocales) {
  logInfo('Validating content/docs/<locale> directory layout...');
  if (!fs.existsSync(DOCS_DIR)) {
    logError(DOCS_DIR, 'content/docs directory not found');
    return;
  }

  const localeSet = new Set(registeredLocales);
  const topEntries = fs.readdirSync(DOCS_DIR, { withFileTypes: true });
  for (const entry of topEntries) {
    const fullPath = path.join(DOCS_DIR, entry.name);
    if (!entry.isDirectory()) {
      logError(
        fullPath,
        `Unexpected file directly in content/docs/. Move locale content inside content/docs/<locale>/ (e.g. content/docs/en/).`,
      );
      continue;
    }
    if (!localeSet.has(entry.name)) {
      logError(
        fullPath,
        `Unregistered locale folder "content/docs/${entry.name}". Register "${entry.name}" in src/config/i18n.ts or move project docs under content/docs/en/.`,
      );
    }
  }
}

// 2. Verify Project Folders against Central Registry inside content/docs/en/
function validateProjectDocAlignment(registeredLocales) {
  logInfo('Validating project registry alignment with content/docs/en...');
  if (!fs.existsSync(PROJECTS_CONFIG)) {
    logError(PROJECTS_CONFIG, 'src/config/projects.ts file not found');
    return;
  }

  const rawContent = fs.readFileSync(PROJECTS_CONFIG, 'utf8');
  const strippedContent = rawContent
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*/g, '');

  const slugMatches = [...strippedContent.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(
    (m) => m[1],
  );
  const localeSet = new Set(registeredLocales);

  for (const slug of slugMatches) {
    if (localeSet.has(slug)) {
      logError(
        PROJECTS_CONFIG,
        `Project slug "${slug}" collides with a registered locale`,
      );
    }
    const projectDocDir = path.join(EN_DOCS_DIR, slug);
    if (!fs.existsSync(projectDocDir)) {
      logError(
        projectDocDir,
        `Project slug "${slug}" registered in projects.ts has no matching folder in content/docs/en/${slug}`,
      );
    } else {
      const metaPath = path.join(projectDocDir, 'meta.json');
      if (!fs.existsSync(metaPath)) {
        logError(
          metaPath,
          `Missing required meta.json in project doc folder content/docs/en/${slug}`,
        );
      }
    }
  }
}

// 3. Validate all meta.json files across all locale directories
function validateMetaFiles(localeRootDir, localeCode) {
  if (!fs.existsSync(localeRootDir)) return;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name === 'meta.json') {
        checkedFiles++;
        const relDir = path.relative(localeRootDir, dir);
        const enFallbackDir = path.join(EN_DOCS_DIR, relDir);

        try {
          const raw = fs.readFileSync(fullPath, 'utf8');
          const parsed = JSON.parse(raw);

          if (!parsed.title) {
            logError(fullPath, 'meta.json missing "title" property');
          }

          if (Array.isArray(parsed.pages)) {
            for (const pageName of parsed.pages) {
              // Ignore Fumadocs separator/rest/extract/link directives
              if (
                pageName === '...' ||
                pageName === 'z...a' ||
                pageName.startsWith('---') ||
                pageName.startsWith('!') ||
                /^\[.*\]\(.*\)$/.test(pageName)
              ) {
                continue;
              }
              const targetName = pageName.startsWith('...')
                ? pageName.slice(3)
                : pageName;

              const existsInLocale =
                fs.existsSync(path.join(dir, `${targetName}.mdx`)) ||
                fs.existsSync(path.join(dir, `${targetName}.md`)) ||
                fs.existsSync(path.join(dir, targetName));

              const existsInFallback =
                localeCode !== DEFAULT_LOCALE &&
                (fs.existsSync(path.join(enFallbackDir, `${targetName}.mdx`)) ||
                  fs.existsSync(path.join(enFallbackDir, `${targetName}.md`)) ||
                  fs.existsSync(path.join(enFallbackDir, targetName)));

              if (!existsInLocale && !existsInFallback) {
                logError(
                  fullPath,
                  `meta.json references "${pageName}" which does not exist in ${path.relative(
                    ROOT_DIR,
                    dir,
                  )} or fallback en/${relDir}`,
                );
              }
            }
          }
        } catch (err) {
          logError(fullPath, `Invalid JSON formatting: ${err.message}`);
        }
      }
    }
  }

  walk(localeRootDir);
}

// Collect all canonical English doc routes for link checking
const knownDocRoutes = new Set(['/docs', '/projects', '/blog', '/about']);

function indexEnglishDocRoutes(dir, currentSlug = '') {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      indexEnglishDocRoutes(
        fullPath,
        currentSlug ? `${currentSlug}/${entry.name}` : entry.name,
      );
    } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      const baseName = entry.name.replace(/\.mdx?$/, '');
      let route = '/docs';
      if (currentSlug) {
        route += `/${currentSlug}`;
      }
      if (baseName !== 'index') {
        route += `/${baseName}`;
      }
      knownDocRoutes.add(route);
    }
  }
}

function stripLocalePrefixForCheck(targetUrl, registeredLocales) {
  const clean =
    targetUrl.length > 1 && targetUrl.endsWith('/') ? targetUrl.slice(0, -1) : targetUrl;
  const parts = clean.split('/').filter(Boolean);
  if (
    parts.length > 1 &&
    parts[0] !== DEFAULT_LOCALE &&
    registeredLocales.includes(parts[0]) &&
    parts[1] === 'docs'
  ) {
    return `/${parts.slice(1).join('/')}`;
  }
  return clean;
}

// 4. Validate MDX frontmatter, translation path parity, and internal links
function validateMdxFiles(localeRootDir, localeCode, registeredLocales) {
  if (!fs.existsSync(localeRootDir)) return;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
        checkedFiles++;
        const relFromLocale = path.relative(localeRootDir, fullPath);

        // Verify non-default locales strictly mirror an existing English file path
        if (localeCode !== DEFAULT_LOCALE) {
          const enCounterpart = path.join(EN_DOCS_DIR, relFromLocale);
          const altExt = relFromLocale.endsWith('.mdx')
            ? relFromLocale.replace(/\.mdx$/, '.md')
            : relFromLocale.replace(/\.md$/, '.mdx');
          const enAltCounterpart = path.join(EN_DOCS_DIR, altExt);

          if (!fs.existsSync(enCounterpart) && !fs.existsSync(enAltCounterpart)) {
            logError(
              fullPath,
              `Translated file "${relFromLocale}" has no matching English source in content/docs/en/${relFromLocale}. Check for filename typos.`,
            );
          }
        }

        const fileContents = fs.readFileSync(fullPath, 'utf8');
        try {
          const { data, content } = matter(fileContents);

          if (!data.title || typeof data.title !== 'string') {
            logError(fullPath, 'Missing or non-string "title" in frontmatter');
          }

          if (!data.description || typeof data.description !== 'string') {
            logError(fullPath, 'Missing or non-string "description" in frontmatter');
          }

          // Check internal root-relative links (excluding image assets)
          const internalLinks = [
            ...content.matchAll(/(?<!!)\[([^\]]+)\]\((\/[^\)#\s]*)/g),
          ];
          for (const match of internalLinks) {
            const targetUrl = match[2];
            if (targetUrl.startsWith('/images/')) continue;
            const normalized = stripLocalePrefixForCheck(targetUrl, registeredLocales);
            if (!knownDocRoutes.has(normalized)) {
              logError(
                fullPath,
                `Broken internal documentation link: "${targetUrl}" (destination not found in canonical content/docs/en routes)`,
              );
            }
          }
        } catch (err) {
          logError(fullPath, `Frontmatter parsing error: ${err.message}`);
        }
      }
    }
  }

  walk(localeRootDir);
}

// 5. Validate Blog Frontmatter
function validateBlogFiles() {
  if (!fs.existsSync(BLOG_DIR)) return;
  const entries = fs.readdirSync(BLOG_DIR, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      checkedFiles++;
      const fullPath = path.join(BLOG_DIR, entry.name);
      const raw = fs.readFileSync(fullPath, 'utf8');

      try {
        const { data } = matter(raw);
        if (!data.title) logError(fullPath, 'Blog post missing "title"');
        if (!data.description) logError(fullPath, 'Blog post missing "description"');
        if (!data.date) logError(fullPath, 'Blog post missing "date"');
      } catch (err) {
        logError(fullPath, `Blog frontmatter error: ${err.message}`);
      }
    }
  }
}

// Execution
console.log('\n--- FrozenLab Multilingual Content & Documentation Verification ---');
const registeredLocales = loadRegisteredLocales();
validateDocsLocaleDirectories(registeredLocales);
indexEnglishDocRoutes(EN_DOCS_DIR);
validateProjectDocAlignment(registeredLocales);

for (const locale of registeredLocales) {
  const localeDir = path.join(DOCS_DIR, locale);
  validateMetaFiles(localeDir, locale);
  validateMdxFiles(localeDir, locale, registeredLocales);
}

validateBlogFiles();

console.log('-------------------------------------------------------------------');
if (errorCount > 0) {
  console.error(
    `\x1b[31m[FAILED]\x1b[0m Content validation failed with ${errorCount} error(s) across ${checkedFiles} checked files.`,
  );
  process.exit(1);
} else {
  logSuccess(
    `All ${checkedFiles} content, metadata, and dictionary files passed across ${registeredLocales.length} locale(s) (${registeredLocales.join(', ')}).`,
  );
  process.exit(0);
}
