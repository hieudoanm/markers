# 04 — Architecture

See [`AGENTS.md`](../AGENTS.md) and `packages/landing/docs/architecture`
for details.

## Crate map

```
open-md-cli (clap, thin)
   │
   ├── open-md-build ──► build(content_dir, output_dir)
   │      ├── open-md-markdown  (MD→HTML, outline, edges)
   │      ├── open-md-site      (frontmatter, url_for_source, resolver)
   │      ├── open-md-theme     (include_str! assets)
   │      └── open-md-graph     (link graph + canvas viewer)
   ├── open-md-wiki    (Wikipedia → MD, resumable)
   ├── open-md-grobid  (PDF → TEI/MD)
   ├── open-md-mcp     (MCP stdio server, open_md_* tools)
   └── open-md-landing (OG/landing asset generation)
```

## Key decisions

- **Thin CLI:** all logic in library crates; `open-md-cli` only parses
  args and calls `open-md-build`.
- **Deterministic offline builds:** the site pipeline never touches the
  network — output is reproducible.
- **URL mapping is the contract:** `url_for_source` + trailing-slash URLs
  are load-bearing for serve, resolver, and graph — changes break the
  public URL scheme.
- **Self-contained themes:** assets embedded via `include_str!` — the
  binary emits fully static sites with no external CSS/JS deps.
- **Graph as data + viewer:** `open-md graph` emits `.html`/`.json`/`.dot`
  so the graph is consumable by humans and tools.

---

See [`AGENTS.md`](../AGENTS.md) for the authoritative crate list.

## Build pipeline

```
content_dir (Markdown + frontmatter)
   │ open-md-build::build(content_dir, output_dir)
   ├── open-md-site     parse frontmatter, url_for_source, resolve links
   ├── open-md-markdown one pass → HTML + outline + edges
   ├── open-md-theme    embedded assets (include_str!) → CSS/JS
   └── open-md-graph    page-link graph → graph.html/.json/.dot
   ▼
static site (clean URLs, file-tree nav, light/dark, graph page)
```

## Ingestion pipelines (separate from site serving)

- `open-md-wiki` — Wikipedia → Markdown (`WikiClient`, resumable).
- `open-md-grobid` — academic PDF corpus → TEI/Markdown.

## Interfaces

- `open-md-cli` — clap binary (`build`, `graph`).
- `open-md-mcp` — MCP stdio server, `open_md_*` tools.
- `open-md-landing` — OG/landing asset generation (Rust).

## Key decisions

- Deterministic, offline, zero-runtime-dep builds.
- URL mapping (`url_for_source`, trailing slashes) is the public contract.
- Thin CLI over library crates; per-crate `AGENTS.md` rules.
- Theme assets embedded at compile time — sites are fully self-contained.
