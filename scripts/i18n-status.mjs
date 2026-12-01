#!/usr/bin/env node

/**
 * FrozenLab Documentation Translation Coverage Report (`pnpm docs:i18n-status`)
 *
 * Prints translation progress across all registered locales and projects,
 * listing missing files to help community contributors target high-impact pages.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DOCS_DIR = path.join(ROOT_DIR, 'content/docs');
const EN_DIR = path.join(DOCS_DIR, 'en');
const I18N_CONFIG = path.join(ROOT_DIR, 'src/config/i18n.ts');

function getLocales() {
  const raw = fs
    .readFileSync(I18N_CONFIG, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*/g, '');

  const codes = [...raw.matchAll(/code:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const names = [...raw.matchAll(/nativeName:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);

  return codes.map((code, idx) => ({
    code,
    nativeName: names[idx] ?? code,
  }));
}

function collectRelativeDocs(dir, rootDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectRelativeDocs(full, rootDir));
    } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      results.push(path.relative(rootDir, full).replace(/\\/g, '/'));
    }
  }
  return results.sort();
}

const enFiles = collectRelativeDocs(EN_DIR);
const projects = [...new Set(enFiles.map((file) => file.split('/')[0]))].sort();
const locales = getLocales().filter((l) => l.code !== 'en');

console.log('\n=== FrozenLab Documentation Translation Status ===');
console.log(`Canonical English Source Pages: ${enFiles.length}\n`);

if (locales.length === 0) {
  console.log('No additional languages configured yet.');
  process.exit(0);
}

for (const locale of locales) {
  const localeDir = path.join(DOCS_DIR, locale.code);
  const translatedSet = new Set(collectRelativeDocs(localeDir));
  const totalTranslated = enFiles.filter((file) => translatedSet.has(file)).length;
  const pct =
    enFiles.length > 0 ? Math.round((totalTranslated / enFiles.length) * 100) : 0;

  console.log(
    `Language: ${locale.nativeName} (${locale.code}) — ${totalTranslated}/${enFiles.length} pages (${pct}%)`,
  );

  for (const project of projects) {
    const projectEnFiles = enFiles.filter((file) => file.startsWith(`${project}/`));
    const projectTranslated = projectEnFiles.filter((file) =>
      translatedSet.has(file),
    ).length;
    const projectPct = Math.round((projectTranslated / projectEnFiles.length) * 100);
    console.log(
      `  • ${project}: ${projectTranslated}/${projectEnFiles.length} (${projectPct}%)`,
    );
  }

  const missing = enFiles.filter((file) => !translatedSet.has(file));
  if (missing.length > 0) {
    console.log(`  Missing pages (${missing.length}):`);
    for (const file of missing.slice(0, 10)) {
      console.log(`    - content/docs/${locale.code}/${file}`);
    }
    if (missing.length > 10) {
      console.log(`    ... and ${missing.length - 10} more`);
    }
  }
  console.log('');
}
