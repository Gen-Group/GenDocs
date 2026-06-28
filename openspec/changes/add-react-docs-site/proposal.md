## Why

There is no documentation website yet — the repo only contains planning files. We want a fast, maintainable docs site where readers can browse multiple documents organized into categories, and where editors can add new docs and external links by editing typed data. Building it now on a modern, well-supported stack (React + Vite + TypeScript) gives us type safety and a quick dev/build loop from the start.

## What Changes

- Scaffold a new React + Vite + TypeScript single-page application at the repo root.
- Add a docs site shell: a persistent layout with a sidebar that groups documents by **category**, a header, and client-side routing between docs.
- Add a typed docs content model: documents and categories are defined as TypeScript data/components (no Markdown pipeline), giving compile-time validation of the catalog.
- Seed the catalog with **4 documents** organized under categories (placeholder content for now; real text to be supplied later).
- Add an **external links** section listing **4 links** (title + URL), rendered as a distinct group in the navigation.
- Add a home/landing page that lists categories and the docs within them.

## Capabilities

### New Capabilities
- `docs-site-shell`: The React + Vite + TypeScript application scaffold, app layout (header + sidebar + content area), and client-side routing between the home page and individual doc pages.
- `docs-catalog`: The typed content model for documents and categories, the category-grouped navigation, rendering of an individual doc page, and the 4 seed documents.
- `external-links`: A typed list of external links (title + URL) and its rendering as a navigable group, seeded with 4 links.

### Modified Capabilities
<!-- None — no existing specs in openspec/specs/. -->

## Impact

- **New application code** at repo root: `package.json`, Vite/TypeScript config, `index.html`, and `src/` (app shell, routing, catalog data, components, pages).
- **New dependencies**: `react`, `react-dom`, `react-router-dom`, `vite`, `@vitejs/plugin-react`, `typescript`, and type packages.
- **Tooling**: `npm run dev` / `npm run build` scripts; no backend or database introduced.
- **Content authoring workflow**: docs and links are added/edited as TypeScript entries, validated at build time.
