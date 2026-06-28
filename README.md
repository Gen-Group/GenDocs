# GenDocs

A documentation website built with React, Vite, and TypeScript. Docs are
organized into categories with a separate group of external links, an editorial
light/dark theme, and a typed content model (no Markdown pipeline).

## Tech stack

- React 18 + React Router
- Vite 5
- TypeScript (strict)
- Native CSS design system (light/dark via CSS variables)
- [@phosphor-icons/react](https://github.com/phosphor-icons/react) for icons

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Project structure

```
src/
  main.tsx              # app entry, router provider
  App.tsx               # routes: / , /docs/:slug , *
  styles.css            # design system + layout
  components/           # Header, Sidebar, Layout, ThemeToggle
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

## Planning

Specs and change history live in `openspec/` (spec-driven workflow).
