# 00 — Overview

Product vision and scope for `open-md`.

- **What it is:** a docsify-inspired static site generator — one Rust
  binary turns a folder of Markdown into a complete static site with
  clean URLs, file-tree nav, light/dark themes, and a generated link-graph
  page. No Node.js, no runtime dependencies, deterministic offline builds.
- **Why it exists:** docsify renders client-side at runtime; `open-md`
  produces real static HTML — faster, indexable, hostable anywhere.
- **Surfaces:** `open-md` CLI (`build`, `graph`), Cargo library crates,
  `open-md-mcp` server, Next.js landing site, desktop wrapper.
- **Scope boundary:** the site pipeline is offline and deterministic;
  `open-md-wiki`/`open-md-grobid` are separate content-ingestion
  pipelines, not part of site serving.
