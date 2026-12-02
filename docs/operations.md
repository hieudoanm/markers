# Operations — markers

## Build & test

```bash
cargo build --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p markers-cli -- build ./docs   # build a site
cargo run -p markers-cli -- graph docs     # graph artifacts
```

## Conventions

- `markers-cli` stays a thin clap layer; logic in `markers-*` crates.
- Deterministic, offline site builds — no network in the pipeline.
- `url_for_source`/trailing-slash URL mapping is load-bearing.
- Keep files ≲200 lines; per-crate rules in `crates/*/AGENTS.md`.
- `packages/md.scss` → compiled `md.css` embedded in `markers-theme`.

## Releases & deploys

CI builds release binaries and deploys `packages/landing` to GitHub Pages
(`/markers`). Generated user sites are fully static — any static host.

## Debugging

- Broken links/URLs: check `url_for_source` mapping and the link
  resolver in `markers-site`.
- Missing styles: verify the compiled `md.css` inside `markers-theme`
  matches `packages/md.scss`.
- Graph issues: inspect `graph.json` nodes/edges from `markers graph`.
