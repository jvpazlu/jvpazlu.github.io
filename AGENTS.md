# AGENTS.md

Personal portfolio/blog. Astro static site, no UI framework, no tests or linter.
This file is the contract for any change. Follow it exactly; if a rule conflicts
with your default habits, this file wins.

## Definition of done (mandatory)
Every change MUST pass, in order:

1. `npm run check` — 0 errors, 0 warnings, 0 hints.
2. `npm run build` — completes; all expected routes are emitted.

Do not claim a task is done before both succeed. Never "fix" a failure by
deleting the check, disabling types, or adding ignore comments.
The "collection 'conteudo' does not exist or is empty" warning is expected while
content dirs are empty and is harmless.

## Commands
- `npm run dev` — dev server on http://localhost:4322 (port set in `astro.config.mjs`)
- `npm run build` — static output to `dist/`
- `npm run preview` — serve the build
- `npm run check` — TypeScript/Astro diagnostics; the only static check
- Node 24 pinned in `.mise.toml` (`mise install` once) and enforced in
  `package.json` (`engines.node >= 24`) and the deploy workflow.
- There is no `test`, `lint`, or `format` script. NEVER add a test runner,
  linter, or formatter, and NEVER invent lint commands, unless the user
  explicitly asks. `astro check` is the only static verification.

## Non-negotiables
- NEVER hardcode content (titles, projects, posts, dates, links to entries) in
  pages. Read it via `src/lib/content.ts`.
- NEVER call `getCollection` outside `src/lib/content.ts`. Pages use
  `getPosts()` / `getProjects()` / `entrySlug()` / `formatDate()`.
  `getPosts()` and `getProjects()` return entries already sorted
  (newest first); do not re-sort in pages.
- NEVER introduce a UI framework, Tailwind, CSS-in-JS, or a component library.
- NEVER edit generated output: `dist/` and `.astro/` are build artifacts and
  are gitignored.
- NEVER edit files in `node_modules/`.
- Only run `git init`, commit, amend, or push when the user explicitly asks.
- Keep `README.md` accurate. If you change the content model or structure,
  update the README in the same change. Schema truth lives in
  `src/content.config.ts`; human docs truth lives in `README.md`. They must
  never contradict each other.

## Content model — trust `src/content.config.ts`
- Single collection `conteudo` (glob `**/*.md` over `src/content`). NEVER add a
  collection per type.
- Discriminated union on frontmatter `type`: `post` | `project` (English,
  lowercase). A "resenha" is a `type: post` with `book` set — there is no
  `resenha` type.
- Posts: `type`, `title`, `date` required; `tags` defaults `[]`; `book` and
  `cover` optional.
- Projects ARE `.md` (frontmatter + body), NEVER `.json`. There is no `livros`
  collection.
- Project fields: `type`, `name`, `year` required; `description`, `stack`
  (default `[]`), `repo` optional. The project schema is `.loose()`; extra
  frontmatter is allowed.
- `entrySlug()` returns the last path segment, so the filename is the URL slug.
  Files live in `src/content/posts/` and `src/content/projetos/`.
- Adding or renaming a frontmatter field requires editing BOTH
  `src/content.config.ts` (validation) and `src/dev-editor/collections.ts`
  (editor form). Doing only one is a broken change.

## Routes
- Every internal link MUST resolve. Before finishing, check header links,
  section links, back-links, and any `href` you added.
- Required index routes: `/` (`pages/index.astro`), `/blog`
  (`pages/blog/index.astro`), `/projetos` (`pages/projetos/index.astro`), `/404`.
- Detail routes are `blog/[slug].astro` and `projetos/[slug].astro`, generated
  with `getStaticPaths()` from the content layer.
- Home MUST source projects and posts from `getProjects()` / `getPosts()`, not
  hardcoded arrays, and MUST handle the empty state.
- Build internal URLs with `import.meta.env.BASE_URL` (`const base = ...`) and
  concatenate the path. Keep `base` even though the site deploys at root.

## Dev editor (dev-only custom integration)
- `src/dev-editor/` is a custom Astro integration registered in
  `astro.config.mjs`.
- Only active under `astro dev`: injects the `/editor` form and
  `POST /api/dev-editor/<post|project>`, writing `.md` files to disk.
  Localhost-only. It does not exist in `build`/`preview` — do not debug it there.
- Any schema change MUST be mirrored in `collections.ts`.
- Option catalogs live in `src/dev-editor/catalogs.ts` (`tags`, `books`,
  `stack`). The editor only selects from these lists; adding an option means
  editing the arrays. Keep README in sync when catalogs change.
- Stack colors/icons live in `src/lib/tech.ts`. A stack value without an entry
  there still renders, but as a neutral tag. Keep README in sync.

## Styling
- Global tokens/reset/utilities only in `src/styles/global.css` (`:root`:
  `--bg`, `--fg`, `--muted`, `--link`, `--border`, `--surface`, `--font`, `--fs-*`,
  `--measure`, `--measure-narrow`, `--gutter`).
- Page/component CSS goes in the scoped `<style>` inside the `.astro` file.
  Do not move it to `styles/` unless it is truly global.
- Use the existing tokens; do not hardcode colors that a token already covers.
- Shared markdown typography lives in `src/components/Prose.astro`, which wraps
  `<Content />`. Use it on every collection-detail page.
- Tailwind is intentionally not used — keep the scoped-CSS + tokens approach.

## Layout
- `src/layouts/Base.astro` provides `<head>`, header, footer, and the slot. New
  pages MUST wrap their content in `<Base title="...">`.

## Assets
- Only files actually imported/referenced belong in `src/assets/`. Do not leave
  unused assets behind; remove them in the same change that makes them unused.
- Fonts are preloaded in `Base.astro` and declared in `global.css`; keep both
  in sync if the font file changes.

## Deploy
- GitHub Pages via `.github/workflows/deploy.yml`, triggered only on push to
  `main` (`npm ci && npm run build`).
- `site` is set in `astro.config.mjs`; repo is `jvpazlu.github.io`, so `base` is
  intentionally unset. Do not add `base` unless the deploy target changes.

## Quick checklist for every change
- [ ] Content read only via `src/lib/content.ts`, nothing hardcoded.
- [ ] `content.config.ts` and `dev-editor/collections.ts` in sync.
- [ ] All internal links resolve; index routes exist.
- [ ] `BASE_URL` used for internal links; tokens used for styling.
- [ ] No unused assets, no generated files edited.
- [ ] README updated if structure/model changed.
- [ ] `npm run check` then `npm run build` both pass.
