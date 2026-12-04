# 09 — Testing Strategy

- **Rust tests** — `cargo test --workspace` across all crates; per-crate
  rules in each `crates/*/AGENTS.md`.
- **Determinism** — offline build outputs are reproducible; snapshot/
  fixture-based checks where applicable.
- **URL contract** — `url_for_source`/trailing-slash mapping is the
  load-bearing surface under test.
- **Gates** — `cargo clippy --workspace --all-targets -- -D warnings` and
  `cargo fmt --all -- --check`.
- **Acceptance:** `cargo test --workspace` green; `markers build`
  produces a working static site.
