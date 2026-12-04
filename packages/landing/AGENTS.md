# AGENTS.md — packages/landing

Next.js marketing/docs site for `markers` → GitHub Pages
(`https://hieudoanm.github.io/markers/`).

## Commands

```bash
pnpm install
pnpm run dev
pnpm run build      # static export → out/
pnpm run lint
pnpm run typecheck
```

## Structure

- `src/app/` — routes; `docs/` content rendered from `docs/**/*.md`
- `src/components/` — shared molecules (byte-identical contract, see below)
- `src/lib/` — `docs.ts` etc.
- `docs/` — Markdown documentation (architecture, markdown, mcp, graph, theming,
  wiki)

## Conventions

- **Fonts:** Inter (sans) via `next/font` (`--font-inter`) in
  `src/app/layout.tsx`; mono stack
  `ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace`. Tokens
  `--font-sans`/`--font-mono` (Tailwind v4 `@theme`). Do not add other
  typefaces.
- **Footer** follows the shared contract via `src/components/Footer.tsx`:
  `© {year} {repo-name}` (lowercase repo name), a one-line tagline/license
  descriptor, and a right-aligned `<nav aria-label="Footer">` with exactly two
  links — `GitHub` (repo root) and `README` (`<repo>#readme`), both
  `target="_blank" rel="noreferrer"`. Reuse it on every page that shows a
  footer.
- **Features & CTA** components live alongside `Footer`: centered head (h2 +
  supporting p), responsive card grid, card = icon chip + h3 + p; CTA =
  alt/surface background, centered h2 + p, primary action plus at most one ghost
  button. Keep copy and link targets per-repo; keep the structure shared.
- **Styling:** Tailwind CSS only — `globals.css` holds `@import 'tailwindcss';`
  plus required official plugins (`@tailwindcss/typography` for docs prose,
  DaisyUI). No `@theme`, `@layer`, `@utility`, or custom selectors; style with
  utilities in `className`. Inter comes from `next/font` `className` on
  `<html>`; smooth scroll uses `scroll-smooth motion-reduce:scroll-auto`.
  Markdown-rendered HTML gets utility classes emitted by `lib/docs.ts`, never
  custom CSS. Inline `style={{}}` only for genuinely dynamic values.
- `output: "export"` must stay; `basePath` is `/markers` in production.

## Validation

`pnpm run lint` + `pnpm run typecheck` + `pnpm run build` (static export must
produce `out/`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may
all differ from your training data. Read the relevant guide in
`node_modules/next/dist/docs/` (resolved from this file's directory; in
monorepos the `next` package may not be visible from the repo root) before
writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a
diff only re-creates the uncommitted change; committing it with your work keeps
the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during
`next dev` or `next build` are part of the `experimental.agentUpgrade` workflow.
Follow these reminders' instructions while respecting user instructions
declining upgrades.

<!-- END:nextjs-agent-upgrade -->
