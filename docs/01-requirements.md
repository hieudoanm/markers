# 01 — Requirements

## Functional requirements

- **FR-1** `open-md build <content_dir> [output_dir]` → complete static
  site: clean URLs, file-tree navigation, light/dark themes.
- **FR-2** Markdown → HTML in one pass producing outline + link edges.
- **FR-3** Frontmatter support, URL mapping (`url_for_source`,
  trailing-slash URLs) — the public URL contract for serve/resolver/graph.
- **FR-4** Link resolver rewriting internal `.md` links to site URLs.
- **FR-5** Generated graph page showing how pages link (`open-md graph`
  → `graph.html`/`.json`/`.dot`); dependency-free canvas viewer.
- **FR-6** `open-md-wiki`: Wikipedia → Markdown converter (resumable).
- **FR-7** `open-md-grobid`: academic PDF corpus → TEI/Markdown.
- **FR-8** `open-md-mcp`: MCP server exposing `open_md_*` tools.
- **FR-9** Landing/desktop packages; OG image generation (`open-md-landing`).

## Non-functional requirements

- **NFR-1** Single Rust binary; zero runtime deps; no Node.js for builds.
- **NFR-2** Deterministic, offline site builds — no network in the site
  pipeline.
- **NFR-3** `cargo test --workspace` + clippy `-D warnings` + fmt clean.
- **NFR-4** `open-md-cli` stays a thin clap layer; logic in library crates.
