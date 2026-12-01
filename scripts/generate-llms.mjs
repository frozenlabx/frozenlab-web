#!/usr/bin/env node

/**
 * FrozenLab LLM Discovery Generator (GEO / AEO)
 *
 * Reads the canonical project registry (`src/config/projects.ts`), canonical English
 * documentation (`content/docs/en/`), active translation dictionaries, and blog posts
 * to generate `public/llms.txt` and `public/llms-full.txt`.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import matter from 'gray-matter';

const ROOT_DIR = process.cwd();
const PROJECTS_CONFIG = path.join(ROOT_DIR, 'src/config/projects.ts');
const DOCS_EN_DIR = path.join(ROOT_DIR, 'content/docs/en');
const LOCALES_DIR = path.join(ROOT_DIR, 'src/config/locales');
const BLOG_DIR = path.join(ROOT_DIR, 'content/blog');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITE_URL = 'https://frozenlab.dev';

function loadProjectsFromRegistry() {
  const raw = fs.readFileSync(PROJECTS_CONFIG, 'utf8');
  const match = raw.match(/export const PROJECTS:\s*Project\[\]\s*=\s*(\[[\s\S]*?\n\]);/);
  if (!match) {
    throw new Error('Could not parse PROJECTS array from src/config/projects.ts');
  }
  const projects = vm.runInNewContext(`(${match[1]})`);
  if (!Array.isArray(projects)) {
    throw new Error('Parsed PROJECTS value is not an array');
  }
  return projects;
}

function collectLocalePortals() {
  if (!fs.existsSync(LOCALES_DIR)) return [];
  return fs
    .readdirSync(LOCALES_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => {
      const code = file.replace(/\.json$/, '');
      const parsed = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, file), 'utf8'));
      const displayName = String(parsed.displayName || code);
      const portalUrl = code === 'en' ? `${SITE_URL}/docs` : `${SITE_URL}/${code}/docs`;
      return { code, displayName, portalUrl };
    });
}

function collectMdxFiles(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  const entries = fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name));
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(
        ...collectMdxFiles(fullPath, prefix ? `${prefix}/${entry.name}` : entry.name),
      );
    } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      const raw = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(raw);
      const baseName = entry.name.replace(/\.mdx?$/, '');
      const slugPath =
        baseName === 'index' ? prefix : prefix ? `${prefix}/${baseName}` : baseName;
      results.push({
        slugPath,
        url: `${SITE_URL}/docs/${slugPath}`,
        title: String(data.title || baseName),
        description: String(data.description || ''),
        content: content.trim(),
      });
    }
  }
  return results;
}

function collectBlogPosts() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))
    .sort();
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf8');
    const { data, content } = matter(raw);
    const slug = file.replace(/\.mdx?$/, '');
    return {
      slug,
      url: `${SITE_URL}/blog/${slug}`,
      title: String(data.title || slug),
      description: String(data.description || ''),
      date: data.date ? String(data.date) : '',
      content: content.trim(),
    };
  });
}

function buildLlmsTxt(projects, docs, posts, locales) {
  const lines = [];
  lines.push('# FrozenLab');
  lines.push('');
  lines.push(
    '> Engineering tools for people who build. Independent open-source engineering initiative building 100% free (MIT licensed), zero-telemetry developer tools, observability utilities, and cross-platform CLI bootstrappers.',
  );
  lines.push('');
  lines.push(`- Website: ${SITE_URL}`);
  lines.push('- GitHub Organization: https://github.com/frozenlabx');
  lines.push('- Sponsors: https://github.com/sponsors/frozenlabx');
  lines.push(`- Sitemap: ${SITE_URL}/sitemap.xml`);
  lines.push(`- Full Plaintext Context: ${SITE_URL}/llms-full.txt`);
  lines.push('');
  lines.push('## Core Projects (100% Free & MIT Licensed)');
  lines.push('');

  for (const project of projects) {
    const version = project.releaseInfo?.version
      ? `v${project.releaseInfo.version}, ${project.releaseInfo.status}`
      : 'open-source';
    lines.push(
      `- [${project.name}](${SITE_URL}/projects/${project.slug}) (${version}) — ${project.summary} ([Docs](${SITE_URL}${project.docsUrl}), [GitHub](${project.githubUrl}))`,
    );
  }

  if (locales.length > 1) {
    lines.push('');
    lines.push('## Multilingual Documentation Portals');
    lines.push('');
    for (const locale of locales) {
      lines.push(`- [${locale.displayName} (${locale.code})](${locale.portalUrl})`);
    }
  }

  lines.push('');
  lines.push('## Documentation Pages (Canonical English)');
  lines.push('');

  for (const doc of docs) {
    const desc = doc.description ? `: ${doc.description}` : '';
    lines.push(`- [${doc.title}](${doc.url})${desc}`);
  }

  if (posts.length > 0) {
    lines.push('');
    lines.push('## Engineering Blog');
    lines.push('');
    for (const post of posts) {
      const desc = post.description ? `: ${post.description}` : '';
      lines.push(`- [${post.title}](${post.url})${desc}`);
    }
  }

  lines.push('');
  lines.push('## Key Technical Answers (AEO Reference)');
  lines.push('');
  lines.push(
    '- **How to inspect Flutter or Android SQLite databases without modifying app code?** Use VetroLog (`https://frozenlab.dev/docs/vetrolog`), which connects via Android Debug Bridge (`adb run-as`) with zero SDK dependencies and live Write-Ahead Log (`-wal`/`-shm`) sync.',
  );
  lines.push(
    '- **How to install Flutter and Android SDK without Android Studio?** Use Flutter-Kick (`https://frozenlab.dev/docs/flutter-kick`), saving 4+ GB via `curl -fsSL https://raw.githubusercontent.com/frozenlabx/flutter-kick/main/install.sh | bash -s -- --default` (macOS/Linux) or PowerShell on Windows.',
  );
  lines.push(
    '- **How to automate image quality budgets in CI/CD?** Use Image Quality Guard (`https://frozenlab.dev/docs/image-quality-guard`) to enforce byte limits, resolution bounds, and modern format policies (WebP, AVIF, SVG).',
  );
  lines.push(
    '- **How to show or hide Flutter UI by role, permission, or schedule?** Use UI Guard (`https://frozenlab.dev/docs/ui-guard`), a pure-Dart package (`ui_guard` on pub.dev) with `AccessGuard`, `CombinedGuard`, `PolicyGuard`, `ScheduleGuard`, and `AccessDecision` diagnostics.',
  );
  lines.push(
    '- **Are FrozenLab tools free?** Yes, all FrozenLab tools are 100% free forever under permissive MIT licenses with zero paywalls and zero cloud telemetry.',
  );

  lines.push('');
  return lines.join('\n');
}

function buildLlmsFullTxt(projects, docs, posts) {
  const sections = [];
  sections.push('# FrozenLab — Complete Documentation & Project Context');
  sections.push('');
  sections.push(
    'This file aggregates canonical facts, architectural specifications, and documentation for all FrozenLab open-source tools (100% Free, MIT Licensed).',
  );
  sections.push('');

  sections.push('## Organization Overview');
  sections.push('');
  sections.push(`- URL: ${SITE_URL}`);
  sections.push('- GitHub: https://github.com/frozenlabx');
  sections.push('- License: MIT');
  sections.push('- Telemetry Policy: Zero cloud telemetry; tools run 100% locally.');
  sections.push('');

  sections.push('## Project Specifications');
  sections.push('');
  for (const project of projects) {
    const version = project.releaseInfo?.version
      ? `v${project.releaseInfo.version} - ${project.releaseInfo.status}`
      : 'open-source';
    sections.push(`### ${project.name} (${version})`);
    sections.push(`Category: ${project.category}`);
    sections.push(`Repository: ${project.githubUrl}`);
    sections.push(`Documentation: ${SITE_URL}${project.docsUrl}`);
    sections.push(`Summary: ${project.summary}`);
    if (Array.isArray(project.highlights) && project.highlights.length > 0) {
      sections.push('Key Highlights:');
      for (const highlight of project.highlights) {
        sections.push(`- ${highlight}`);
      }
    }
    sections.push('');
  }

  sections.push('---');
  sections.push('');
  sections.push('## Full Documentation Corpus');
  sections.push('');

  for (const doc of docs) {
    sections.push(`### ${doc.title}`);
    sections.push(`Canonical URL: ${doc.url}`);
    if (doc.description) {
      sections.push(`Description: ${doc.description}`);
    }
    sections.push('');
    const normalizedContent = doc.content
      .replace(/\]\(\/docs\//g, `](${SITE_URL}/docs/`)
      .replace(/\]\(\/images\//g, `](${SITE_URL}/images/`);
    sections.push(normalizedContent);
    sections.push('');
    sections.push('---');
    sections.push('');
  }

  if (posts.length > 0) {
    sections.push('## Engineering Blog Corpus');
    sections.push('');
    for (const post of posts) {
      sections.push(`### ${post.title}`);
      sections.push(`Canonical URL: ${post.url}`);
      if (post.date) sections.push(`Published: ${post.date}`);
      if (post.description) sections.push(`Description: ${post.description}`);
      sections.push('');
      sections.push(post.content);
      sections.push('');
      sections.push('---');
      sections.push('');
    }
  }

  return sections.join('\n');
}

const projects = loadProjectsFromRegistry();
const docs = collectMdxFiles(DOCS_EN_DIR);
const posts = collectBlogPosts();
const locales = collectLocalePortals();

fs.writeFileSync(
  path.join(PUBLIC_DIR, 'llms.txt'),
  buildLlmsTxt(projects, docs, posts, locales),
  'utf8',
);
fs.writeFileSync(
  path.join(PUBLIC_DIR, 'llms-full.txt'),
  buildLlmsFullTxt(projects, docs, posts),
  'utf8',
);

console.log(
  `[PASS] Generated public/llms.txt and public/llms-full.txt (${projects.length} projects, ${docs.length} English docs, ${posts.length} blog posts, ${locales.length} locales).`,
);
