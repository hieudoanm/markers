# 12 — Operations

See [`04-architecture.md`](04-architecture.md) and `packages/landing/docs/`
for details.

- **URL mapping is load-bearing:** `url_for_source` + trailing-slash
  URLs are the public contract for serve/resolver/graph — changes need
  migration care.
- **Offline invariant:** the site pipeline must never add network calls;
  keep builds deterministic.
- **Theme assets:** `md.css` source is `packages/styles/md.scss`; the compiled
  copy is embedded in `markers-theme` — recompile when styles change.
- **Crate discipline:** `markers-cli` stays thin; new logic goes in the
  library crates; keep files ≲200 lines.
- **Rollback:** release binaries are immutable; Pages redeploys from
  `master`.

---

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
- `packages/styles/md.scss` → compiled `md.css` embedded in `markers-theme`.

## Releases & deploys

CI builds release binaries and deploys `packages/landing` to GitHub Pages
(`/markers`). Generated user sites are fully static — any static host.

## Debugging

- Broken links/URLs: check `url_for_source` mapping and the link
  resolver in `markers-site`.
- Missing styles: verify the compiled `md.css` inside `markers-theme`
  matches `packages/styles/md.scss`.
- Graph issues: inspect `graph.json` nodes/edges from `markers graph`.
