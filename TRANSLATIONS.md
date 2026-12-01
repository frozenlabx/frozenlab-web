# FrozenLab Documentation Translation & Localization Guide

Welcome! FrozenLab documentation is open-source and designed so community developers anywhere in the world can contribute translations in **any language** (Chinese, Hindi, Bengali, Spanish, French, German, Japanese, Korean, Portuguese, Arabic, etc.) without touching page renderers or SEO wiring.

You do **not** need to translate all documentation pages at once:

- Missing pages automatically inherit the English documentation sidebar and show a **"Not yet translated"** banner with a direct GitHub translate button.
- Search engines automatically skip untranslated fallback copies (`noindex, follow`) and generate `hreflang` + `x-default` alternates **only** for genuinely translated pages.

---

## Table of Contents

1. [Active Languages & Coverage](#active-languages--coverage)
2. [Option A: Translate Pages for an Existing Language (No Coding Required)](#option-a-translate-pages-for-an-existing-language-no-coding-required)
3. [Option B: Add a Brand-New Language](#option-b-add-a-brand-new-language)
4. [Translation Rules & SEO Best Practices](#translation-rules--seo-best-practices)
5. [Local Verification & Troubleshooting](#local-verification--troubleshooting)
6. [Pull Request Checklist](#pull-request-checklist)

---

## Active Languages & Coverage

| Code    | Native Name | BCP-47 / HTML `lang` | Direction | Docs URL      |
| :------ | :---------- | :------------------- | :-------- | :------------ |
| `en`    | English     | `en`                 | `ltr`     | `/docs`       |
| `zh-cn` | 简体中文    | `zh-CN`              | `ltr`     | `/zh-cn/docs` |
| `hi`    | हिन्दी       | `hi`                 | `ltr`     | `/hi/docs`    |

Check real-time translation coverage for every project locally anytime:

```bash
pnpm docs:i18n-status
```

---

## Option A: Translate Pages for an Existing Language (No Coding Required)

If your target language already exists under `content/docs/<locale>/` (for example `zh-cn` or `hi`):

### Fastest Way (Directly in GitHub Browser)

1. Open the page you want to translate on the website (for example `/zh-cn/docs/vetrolog/getting-started/quickstart`).
2. Click **"Translate this page on GitHub"** in the fallback banner or footer.
3. Copy the content from the English source file (`content/docs/en/...`), translate the frontmatter + Markdown prose, and submit a Pull Request!

### Local Git Workflow

1. **Fork and clone** the repository:
   ```bash
   git clone https://github.com/<your-username>/frozenlab-web.git
   cd frozenlab-web
   pnpm install
   ```
2. **List missing translations**:
   ```bash
   pnpm docs:i18n-status
   ```
3. **Copy the exact English file path** into your language folder:
   ```bash
   # Example: translating Flutter-Kick Quick Start into Hindi
   cp content/docs/en/flutter-kick/quickstart.mdx content/docs/hi/flutter-kick/quickstart.mdx
   ```
   > **Important:** Keep the exact same folder structure and filename as `content/docs/en/`.
4. **Translate** the `title`, `description` YAML frontmatter, and Markdown text (follow the [Translation Rules](#translation-rules--seo-best-practices)).
5. _(Optional)_ Add or update `meta.json` inside `content/docs/<locale>/<project>/` (or any nested folder like `getting-started/meta.json`) to translate sidebar labels.
6. **Validate & Preview**:
   ```bash
   pnpm docs:check
   pnpm dev
   ```
   Open `http://localhost:3000/<locale>/docs` to preview your translation live.

---

## Option B: Add a Brand-New Language

Adding support for a brand-new language takes **4 small, isolated steps** — no changes to Next.js routes, sitemap logic, or SEO utilities are needed.

Below is an example walkthrough adding **Spanish (`es`)** (and notes for RTL languages like Arabic `ar`).

### Step 1: Choose a Valid Locale Code

Use a **lowercase BCP-47 tag with no digits** (`/^[a-z]+(-[a-z]+)*$/`):

- Examples: `es`, `bn`, `fr`, `de`, `ja`, `ko`, `pt-br`, `zh-tw`, `ar`, `ur`.
- **Why lowercase & no digits?** GitHub Pages hosts case-sensitive static URLs, and Fumadocs's directory parser requires locale segments without digits.

### Step 2: Create the UI Dictionary JSON

Copy `src/config/locales/en.json` to `src/config/locales/es.json`:

```bash
cp src/config/locales/en.json src/config/locales/es.json
```

Translate the UI labels inside `src/config/locales/es.json` (any omitted key gracefully falls back to English):

```json
{
  "displayName": "Español",
  "fumadocs": {
    "search": "Buscar",
    "searchNoResult": "No se encontraron resultados",
    "toc": "En esta página",
    "tocNoHeadings": "Sin encabezados",
    "lastUpdate": "Última actualización",
    "chooseLanguage": "Elegir idioma",
    "nextPage": "Página siguiente",
    "previousPage": "Página anterior",
    "chooseTheme": "Tema",
    "editOnGithub": "Editar en GitHub"
  },
  "docs": {
    "scopeLabel": "Proyecto de documentación",
    "selectProjectAriaLabel": "Seleccionar proyecto de documentación",
    "languageLabel": "Idioma",
    "selectLanguageAriaLabel": "Cambiar idioma de documentación",
    "editOnGithub": "Editar esta página en GitHub",
    "editEnglishOnGithub": "Editar fuente en inglés en GitHub",
    "translateOnGithub": "Traducir esta página en GitHub",
    "reportIssue": "Reportar un problema de documentación",
    "translatedBadge": "Traducido",
    "fallbackBadge": "English",
    "fallbackBannerTitle": "Esta página aún no está traducida al {language}",
    "fallbackBannerDescription": "Se muestra la documentación canónica en inglés. Puedes contribuir con una traducción mediante Pull Request en GitHub.",
    "viewCanonicalEnglish": "Ver página en inglés",
    "navSubtitle": "/ docs"
  },
  "portal": {
    "metaTitle": "Portal de Documentación",
    "metaDescription": "Guías completas, instalación y referencia CLI para herramientas open-source de FrozenLab.",
    "eyebrow": "Documentación Multi-Proyecto",
    "title": "Portal de Documentación",
    "subtitle": "Documentación centralizada y tipada para todas las herramientas open-source de FrozenLab.",
    "quickLinksLabel": "Enlaces rápidos",
    "gettingStarted": "Primeros pasos",
    "docsHome": "Inicio de documentación",
    "exploreProject": "Explorar docs de {project}",
    "translationProgress": "{translated}/{total} páginas traducidas",
    "languagesHeading": "Idiomas de documentación",
    "contributorEyebrow": "Documentación como código · Traducción abierta",
    "contributorTitle": "¿Notaste un error o quieres ayudar a traducir?",
    "contributorDescription": "Cada página proviene directamente de archivos Markdown y MDX en Git. Puedes mejorar guías o sumar idiomas mediante Pull Requests.",
    "contributorCta": "Leer guía de contribución",
    "projectDescriptions": {
      "vetrolog": "Inspector SQLite de escritorio sin configuración para desarrolladores móviles.",
      "flutter-kick": "Instalador automatizado y ligero para Android SDK headless y Flutter sin Android Studio.",
      "image-quality-guard": "Validación determinista de imágenes y control de calidad para pipelines modernos.",
      "ui-guard": "Widgets de Flutter para control de acceso a la UI por roles, permisos y horarios."
    }
  }
}
```

### Step 3: Map Dictionary & Register Locale Metadata

1. Register the JSON import in `src/lib/i18n-ui.ts`:

```ts
import esDict from '@/config/locales/es.json';

const RAW_DICTIONARIES: Record<string, PartialUiDictionary> = {
  en: enDict,
  'zh-cn': zhCnDict,
  hi: hiDict,
  es: esDict,
};
```

2. Add the locale entry to `SUPPORTED_LOCALES` in `src/config/i18n.ts`:

```ts
export const SUPPORTED_LOCALES: readonly LocaleConfig[] = [
  // ...existing locales...
  {
    code: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    ogLocale: 'es_ES',
    dir: 'ltr',
    nativeName: 'Español',
    englishName: 'Spanish',
  },
] as const;
```

> **RTL Languages (Arabic `ar`, Urdu `ur`, Persian `fa`, Hebrew `he`):** Set `"dir": "rtl"` in `SUPPORTED_LOCALES`. Both `<html dir="rtl">` and Fumadocs UI layout direction adapt automatically.

### Step 4: Create Initial Translated Documentation Content

Create `content/docs/es/meta.json` and translate at least the project landing pages (`index.mdx` + `meta.json`) so your language starts with real indexable pages:

```text
content/docs/es/
├── meta.json
├── vetrolog/
│   ├── meta.json
│   └── index.mdx
├── flutter-kick/
│   ├── meta.json
│   └── index.mdx
├── image-quality-guard/
│   ├── meta.json
│   └── index.mdx
└── ui-guard/
    ├── meta.json
    └── index.mdx
```

Example `content/docs/es/meta.json`:

```json
{
  "title": "Documentación",
  "pages": ["vetrolog", "flutter-kick", "image-quality-guard", "ui-guard"]
}
```

_(You can copy each project's `meta.json` from `content/docs/en/<project>/meta.json` and translate only `"title"` and `"description"` — keep the `"root": true` and `"pages": [...]` keys identical to English!)_

---

## Translation Rules & SEO Best Practices

1. **Always Translate `title` and `description` Frontmatter**

   ```markdown
   ---
   title: 'Descripción general de VetroLog'
   description: 'Inspector SQLite de escritorio sin configuración para desarrolladores móviles.'
   ---
   ```
   - Wrap titles containing colons (`:`) in double quotes (`"Title: Subtitle"`).

2. **Keep Internal Links Root-Relative (`/docs/...`)**
   - Always write `[Guía de instalación](/docs/vetrolog/getting-started/installation)` — **do not** manually prefix `/es/docs/...`.
   - FrozenLab's MDX link resolver automatically rewrites `/docs/...` links to keep readers inside their active language (`/es/docs/...`), and the validator verifies every link against English routes.

3. **Do Not Modify Code Identifiers, CLI Flags, or Image Paths**
   - Keep CLI commands (`--doctor`, `--fix`, package names, JSON keys) exact.
   - Keep image URLs (`/images/projects/...`) unchanged unless contributing a localized screenshot under `public/images/projects/...`.

4. **Preserve Question Marks in FAQ Headings (AEO / Schema.org)**
   - In `troubleshooting/faq.mdx` or `diagnostics.mdx`, end FAQ subheadings (`##` / `###`) with ASCII `?` or full-width `？` so structured `FAQPage` Schema.org JSON-LD continues extracting cleanly.

5. **Never Copy Untranslated English Pages Into `content/docs/<locale>/`**
   - Leave untranslated files out of your locale directory! Fumadocs automatically serves the fallback sidebar & English prose with `<meta name="robots" content="noindex, follow">` and canonical URL pointing back to English until a real translation exists.

---

## Local Verification & Troubleshooting

Run the full validation and static build suite before opening a PR:

```bash
pnpm format            # Format MDX, JSON, and TS files with Prettier
pnpm check             # Runs ESLint, TypeScript strict check, Prettier, and docs:check
pnpm docs:i18n-status  # Prints translation percentage per project
pnpm build             # Generates llms.txt, compiles MDX, and exports static HTML to /out
```

### Common Validation Errors (`pnpm docs:check`)

| Error Message                                          | Cause & Fix                                                                                                 |
| :----------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| `Unregistered locale folder "content/docs/<x>"`        | Register `<x>` inside `SUPPORTED_LOCALES` (`src/config/i18n.ts`) and map its dictionary in `i18n-ui.ts`.    |
| `Translated file "..." has no matching English source` | Filename or folder typo — ensure exact path match with `content/docs/en/...`.                               |
| `Missing UI dictionary JSON for registered locale`     | Create `src/config/locales/<code>.json` copied from `en.json`.                                              |
| `Broken internal documentation link`                   | Target `/docs/...` link does not match any canonical English route in `content/docs/en/`.                   |
| `Locale code "..." must be lowercase letters/hyphens`  | Remove uppercase letters or numbers from locale directory/code (e.g., use `zh-cn` not `zh-CN` or `es-419`). |

---

## Pull Request Checklist

- [ ] Open or reference a `[Translation]` issue using our [Translation Issue Template](./.github/ISSUE_TEMPLATE/translation.yml) (optional for small fixes).
- [ ] All filenames mirror `content/docs/en/...` cleanly.
- [ ] `pnpm check` passes with `0` errors.
- [ ] `pnpm build` completes cleanly without Next.js export errors.
