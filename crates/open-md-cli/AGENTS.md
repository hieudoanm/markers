# open-md-cli — Agent Guide

Back to the [workspace README](../../README.md) · [docs](../../packages/landing/docs/).

## Conventions

- This crate is a **binary** — keep it thin. Business logic belongs in the
  library crates (`open-md-build`, `open-md-wiki`, `open-md-site`, …); the CLI
  only parses args, calls the library, formats output, sets exit codes.
- clap derive for all arguments; match the existing command/flag naming
  (`--output`, `--format`, `--quiet`).
- Errors print as `open-md <area>: <message>` on stderr and exit non-zero.
- `serve.rs` must stay `basePath`-aware: strip the configured prefix before
  resolving files, and redirect `/dir` → `/dir/` for clean URLs.

## Validation

```bash
cargo build -p open-md-cli        # produces target/{debug,release}/open-md
cargo clippy -p open-md-cli
cargo run -p open-md-cli -- --help
```
