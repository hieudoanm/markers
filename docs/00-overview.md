# 00 — Overview

Product vision and scope for `markers`.

- **What it is:** a docsify-inspired static site generator — one Rust
  binary turns a folder of Markdown into a complete static site with
  clean URLs, file-tree nav, light/dark themes, and a generated link-graph
  page. No Node.js, no runtime dependencies, deterministic offline builds.
- **Why it exists:** docsify renders client-side at runtime; `markers`
  produces real static HTML — faster, indexable, hostable anywhere.
- **Surfaces:** `markers` CLI (`build`, `graph`), Cargo library crates,
  `markers-mcp` server, Next.js landing site, desktop wrapper.
- **Scope boundary:** the site pipeline is offline and deterministic;
  `markers-wiki`/`markers-grobid` are separate content-ingestion
  pipelines, not part of site serving.
