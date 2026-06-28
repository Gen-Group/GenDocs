## 1. Project scaffold

- [x] 1.1 Create `package.json` with `react`, `react-dom`, `react-router-dom` deps and `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom` dev deps; add `dev`, `build`, `preview` scripts
- [x] 1.2 Add `vite.config.ts` using `@vitejs/plugin-react`
- [x] 1.3 Add `tsconfig.json` (and `tsconfig.node.json`) configured for React + bundler module resolution, strict mode on
- [x] 1.4 Add `index.html` with a `#root` mount point and `src/main.tsx` entry
- [x] 1.5 Run `npm install` and confirm `npm run dev` serves a blank app without errors

## 2. Content model

- [x] 2.1 Create `src/content/types.ts` defining `Category`, `Doc`, and `ExternalLink` types
- [x] 2.2 Create `src/content/categories.ts` exporting at least 2 categories
- [x] 2.3 Create `src/content/docs.ts` exporting 4 placeholder docs (unique slugs) distributed across the categories, each with a title and placeholder body
- [x] 2.4 Create `src/content/links.ts` exporting 4 placeholder external links (title + URL)
- [x] 2.5 Create `src/content/index.ts` with helpers: `getDocBySlug(slug)`, `docsByCategory()`, and re-exports of categories/docs/links

## 3. App shell, layout, and routing

- [x] 3.1 Implement `src/components/Header.tsx`
- [x] 3.2 Implement `src/components/Sidebar.tsx`: render docs grouped under their categories, plus a distinct external-links group, with active-doc highlighting
- [x] 3.3 Implement `src/components/Layout.tsx` composing header + sidebar + main content area (persistent across routes)
- [x] 3.4 Implement `src/App.tsx` with routes: `/` (home), `/docs/:slug` (doc page), and a catch-all not-found
- [x] 3.5 Wire `BrowserRouter` and `App` in `src/main.tsx`
- [x] 3.6 Add minimal CSS for the layout (sidebar + content) and active-link styling

## 4. Pages

- [x] 4.1 Implement `src/pages/HomePage.tsx` listing all categories with links to each doc
- [x] 4.2 Implement `src/pages/DocPage.tsx`: read `:slug`, look up the doc, render its title and body; show not-found state for unknown slug
- [x] 4.3 Implement `src/pages/NotFoundPage.tsx` rendered within the layout

## 5. External links rendering

- [x] 5.1 Render the 4 external links in the Sidebar as a separate labeled group
- [x] 5.2 Ensure external links open in a new tab with `target="_blank"` and `rel="noopener noreferrer"`

## 6. Verification

- [x] 6.1 Manually verify: home lists all categories/docs; clicking a doc updates the URL and renders its content; active doc is highlighted
- [x] 6.2 Manually verify: external-links group is visible, distinct from categories, and links open externally; unknown route shows not-found
- [x] 6.3 Run `npm run build` and confirm type-checking passes and a static bundle is produced
