## Context

The repository currently holds only OpenSpec planning files — there is no application code. We are building a documentation website from scratch. The product is a reader-facing docs site: visitors browse multiple documents organized into categories, plus a small set of external links. Content volume is small initially (4 seed docs, 4 links) but the structure must scale to "more docs and more categories."

Per decisions already made with the requester:
- Stack: **React + Vite + TypeScript**.
- Content authoring: documents and categories are **typed TypeScript data/components** — no Markdown/MDX pipeline.
- The real content of the 4 docs and 4 links is not yet available (the source Google Doc is private), so seed entries use placeholder content.

## Goals / Non-Goals

**Goals:**
- A working React + Vite + TypeScript SPA with a header/sidebar/content layout.
- Category-grouped navigation plus a distinct external-links group.
- A typed catalog so the doc/category/link structure is validated at build time.
- Seeded with 4 docs (across categories) and 4 links, easy to extend.

**Non-Goals:**
- No backend, database, CMS, or authentication.
- No Markdown/MDX rendering pipeline.
- No search, theming/dark-mode, or i18n in this change (can come later).
- No deployment/hosting setup — local dev and static build only.

## Decisions

### Build tooling: Vite + `@vitejs/plugin-react`
Vite gives a fast dev server and a simple static build. **Alternative considered:** Next.js — rejected as overkill (we need no SSR/routing framework/server) and heavier than a static SPA warrants.

### Routing: `react-router-dom` (client-side)
Routes: `/` (home), `/docs/:slug` (document page), and a catch-all not-found. **Alternative considered:** hand-rolled state-based view switching — rejected because real URLs per doc are required by the spec and router gives that cleanly. Hash routing was considered for static hosting simplicity but standard history routing is fine for dev and most static hosts with a fallback.

### Content model: typed data modules
Define TypeScript types and export arrays:
- `Category { id: string; title: string; order?: number }`
- `Doc { id: string; slug: string; title: string; categoryId: string; body: ReactNode | string }`
- `ExternalLink { title: string; url: string }`

Catalog lives under `src/content/` (`categories.ts`, `docs.ts`, `links.ts`). Navigation is derived by grouping docs by `categoryId`. **Why:** compile-time validation of references and fields; adding a doc = adding one typed entry. **Alternative considered:** JSON files — rejected because it loses type-checking of category references and can't embed rich/JSX body content.

### Body content as components/JSX
Each doc's `body` is renderable React content, so placeholder docs can hold real markup now and be swapped later. **Alternative considered:** plain strings only — kept as an allowed simpler form, but supporting `ReactNode` future-proofs richer docs without a Markdown pipeline.

### Project structure
```
index.html
package.json, tsconfig.json, vite.config.ts
src/
  main.tsx            # app entry, router provider
  App.tsx             # routes
  components/Layout.tsx, Sidebar.tsx, Header.tsx
  pages/HomePage.tsx, DocPage.tsx, NotFoundPage.tsx
  content/categories.ts, docs.ts, links.ts, types.ts
  content/index.ts    # helpers: getDocBySlug, docsByCategory
```

## Risks / Trade-offs

- **Static hosting + history routing** → deep links like `/docs/foo` 404 on some static hosts. Mitigation: document the SPA-fallback requirement; revisit hash routing at deploy time (deploy is out of scope here).
- **Placeholder content ships** → site reads as unfinished. Mitigation: clearly label placeholders and isolate all content in `src/content/` so a single edit pass replaces it once the real text arrives.
- **Typed content has a small authoring learning curve** vs Markdown. Mitigation: provide a clear `Doc`/`Category` example and helper functions so adding entries is copy-paste simple.
- **Scope creep** (search, theming) → Mitigation: explicitly listed as Non-Goals.

## Open Questions

- What are the real titles/bodies for the 4 documents and the titles/URLs for the 4 links? (Pending — source doc is private. Placeholders used until provided.)
- Preferred category names/grouping for the 4 docs? (Default: assign seed docs to two placeholder categories; adjust when real content is known.)
