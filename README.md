# GenDocs

A documentation website built with React, Vite, and TypeScript. Docs are
organized into categories with a separate group of external links, an editorial
light/dark theme, and a typed content model (no Markdown pipeline).

## Tech stack

- React 18 + React Router
- Vite 5
- TypeScript (strict)
- Native CSS design system (light/dark via CSS variables)
- [Hugeicons](https://hugeicons.com/icons) for icons
- Bilingual UI — English + Khmer (ខ្មែរ) with a header language switcher

## Getting started

```bash
npm install

# icons: Hugeicons — https://hugeicons.com/icons
npm install @hugeicons/react @hugeicons/core-free-icons

npm run dev      # start the dev server
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Project structure

```
src/
  main.tsx              # app entry, router + LanguageProvider
  App.tsx               # routes: / , /docs/:slug , *
  i18n.tsx              # language context, useLang, pick(), UI string table
  styles.css            # design system + layout
  components/           # Header, Sidebar, Layout, ThemeToggle, LanguageToggle
  pages/                # HomePage, DocPage, NotFoundPage
  content/              # typed catalog: categories, docs, links + helpers
```

## Editing content

All content lives in `src/content/`:

- `categories.ts` - document categories
- `docs.tsx` - documents (title, slug, category, JSX body)
- `links.ts` - external links (title, URL)

Adding a doc or link is a single typed entry; references are validated at build
time.

## Languages (English + Khmer)

The interface ships in English and Khmer (ខ្មែរ); the switcher lives in the
header and the choice persists in `localStorage`.

- UI strings live in `src/i18n.tsx` (the `ui` table).
- Content is localized: `Category.title`, `Doc.title` and `Doc.body` are
  `Localized<T>` — `{ en, km }` — resolved for the active language with
  `pick(value, lang)`. Code blocks, URLs and library names stay identical
  across languages.
- To add a language: extend the `Lang` union in `src/i18n.tsx`, add its entry
  to `LANGUAGES` and `ui`, then fill the new key on every localized content
  value (TypeScript flags any that are missing).

## Planning

Specs and change history live in `openspec/` (spec-driven workflow).
