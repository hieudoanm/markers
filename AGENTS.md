# AGENTS.md — markers

`markers` is a static site generator for documentation, inspired by docsify —
point it at a folder of Markdown and it produces a complete static site:
clean URLs, file-tree navigation, light/dark themes, and a generated graph
page. Single Rust binary, no Node.js or runtime dependencies.

## Structure

- `crates/markers-cli` — thin `markers` binary (clap)
- `crates/markers-build` — build pipeline (`build(content_dir, output_dir)`)
- `crates/markers-markdown` — one-pass Markdown → HTML + outline + edges
- `crates/markers-site` — zero-dep foundation: frontmatter, URL mapping,
  link resolver, HTML escaping
- `crates/markers-theme` — self-contained theme assets (`include_str!`)
- `crates/markers-graph` — page-link graph + dependency-free canvas viewer
- `crates/markers-wiki` — Wikipedia → Markdown converter (`WikiClient`,
  resumable pipeline)
- `crates/markers-grobid` — academic PDF corpus → TEI/Markdown pipeline
- `crates/markers-mcp` — MCP server exposing `markers_*` tools
- `crates/markers-landing` — OG image / landing asset generation (Rust)
- `crates/markers-wasm` — `#[wasm_bindgen]` exports over `markers-markdown`
  (render + lint) for the editor extensions; pnpm package `@markers/wasm`
- `packages/extensions/editors/{vscode,zed,jetbrains}` — editor extensions:
  VS Code (`markers-vscode`, preview/TOC/lint/word-count/editing + CLI
  commands via `@markers/wasm`), Zed (`markers-zed`, slash commands
  embedding `markers-markdown`), JetBrains (`markers-jetbrains`, Kotlin
  plugin shelling out to the `markers` CLI)
- `packages/landing` — Next.js marketing/docs site → GitHub Pages
- `packages/desktop` — desktop app wrapper
- `packages/styles/md.scss` — `md.css` stylesheet source (standalone pnpm project;
  compiled copy embedded in `markers-theme`)
- `packages/landing/docs/` — per-topic docs (architecture, markdown, mcp,
  graph, theming, wiki)

## Commands

```bash
cargo build --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p markers-cli -- build ./docs          # build a site
cargo run -p markers-cli -- graph docs            # graph.html/.json/.dot
cargo run -p markers-cli -- --help
```

## Conventions

- Crates stay lean; `markers-cli` is a thin clap layer — business logic lives
  in the library crates.
- Deterministic, offline builds; no network in the site pipeline.
- URL mapping (`url_for_source`, trailing-slash URLs) is load-bearing — it is
  the public URL contract for serve/resolver/graph.
- Per-crate rules live in each `crates/*/AGENTS.md`; docs in
  `packages/landing/docs/`.

## Validation

`cargo test --workspace` + clippy `-D warnings` + fmt clean; per-crate checks
in each crate's `AGENTS.md`.
