# Architecture — markers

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
