# 04 — Architecture

See [`AGENTS.md`](../AGENTS.md) and `packages/landing/docs/architecture`
for details.

## Crate map

```
markers-cli (clap, thin)
   │
   ├── markers-build ──► build(content_dir, output_dir)
   │      ├── markers-markdown  (MD→HTML, outline, edges)
   │      ├── markers-site      (frontmatter, url_for_source, resolver)
   │      ├── markers-theme     (include_str! assets)
   │      └── markers-graph     (link graph + canvas viewer)
   ├── markers-wiki    (Wikipedia → MD, resumable)
   ├── markers-grobid  (PDF → TEI/MD)
   ├── markers-mcp     (MCP stdio server, markers_* tools)
   └── markers-landing (OG/landing asset generation)
```

## Key decisions

- **Thin CLI:** all logic in library crates; `markers-cli` only parses
  args and calls `markers-build`.
- **Deterministic offline builds:** the site pipeline never touches the
  network — output is reproducible.
- **URL mapping is the contract:** `url_for_source` + trailing-slash URLs
  are load-bearing for serve, resolver, and graph — changes break the
  public URL scheme.
- **Self-contained themes:** assets embedded via `include_str!` — the
  binary emits fully static sites with no external CSS/JS deps.
- **Graph as data + viewer:** `markers graph` emits `.html`/`.json`/`.dot`
  so the graph is consumable by humans and tools.

---

See [`AGENTS.md`](../AGENTS.md) for the authoritative crate list.

## Build pipeline

```
content_dir (Markdown + frontmatter)
   │ markers-build::build(content_dir, output_dir)
   ├── markers-site     parse frontmatter, url_for_source, resolve links
   ├── markers-markdown one pass → HTML + outline + edges
   ├── markers-theme    embedded assets (include_str!) → CSS/JS
   └── markers-graph    page-link graph → graph.html/.json/.dot
   ▼
static site (clean URLs, file-tree nav, light/dark, graph page)
```

## Ingestion pipelines (separate from site serving)

- `markers-wiki` — Wikipedia → Markdown (`WikiClient`, resumable).
- `markers-grobid` — academic PDF corpus → TEI/Markdown.

## Interfaces

- `markers-cli` — clap binary (`build`, `graph`).
- `markers-mcp` — MCP stdio server, `markers_*` tools.
- `markers-landing` — OG/landing asset generation (Rust).

## Key decisions

- Deterministic, offline, zero-runtime-dep builds.
- URL mapping (`url_for_source`, trailing slashes) is the public contract.
- Thin CLI over library crates; per-crate `AGENTS.md` rules.
- Theme assets embedded at compile time — sites are fully self-contained.
