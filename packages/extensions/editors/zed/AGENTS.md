# AGENTS.md — `packages/extensions/editors/zed`

Zed extension for open-md: a Rust crate compiled to `wasm32-wasip2` that
embeds `open-md-markdown` + `open-md-site` (path dependencies) and exposes
assistant slash commands (toc/lint/render/format). Unlike `vectors-zed` there is no CLI subprocess —
rendering and linting run in-process.

## Layout

| Path             | Holds                                                                        |
| ---------------- | ---------------------------------------------------------------------------- |
| `extension.toml` | Zed manifest: id, metadata, `[slash_commands.*]`                             |
| `Cargo.toml`     | cdylib crate; deps `zed_extension_api` + `open-md-markdown` + `open-md-site` |
| `src/lib.rs`     | `Extension` impl: read file → frontmatter split → toc/lint/render/format     |
| `Makefile`       | `build` / `package` / `lint` / `format` / `clean`                            |
| `download/`      | `extension-zed-open-md.tar.gz` release artifact (gitignored)                 |

## Commands

```bash
make build      # wasm32-wasip2 debug build
make package    # → download/extension-zed-open-md.tar.gz
make lint       # clippy
make format     # rustfmt
```

## Conventions

- Build target is **`wasm32-wasip2`** (not `wasip1`, not
  `wasm32-unknown-unknown`). `make build`/`make package` handle it.
- Keep `Cargo.lock` committed — Zed builds from source and the lockfile keeps
  `zed_extension_api`/`open-md-*` deps reproducible.
- The crate is listed in the root workspace's `exclude` — do not add it to
  `members`; it only builds for `wasm32-wasip2`.
- Zed's extension API cannot write into the worktree — results are returned
  as slash-command text (TOC markdown, lint list, HTML in a fenced block).
  Do not invent a write surface; if upstream adds one (or an MCP surface),
  migrate.
- Frontmatter is stripped via `open_md_site::frontmatter::split` before
  render/lint, matching the `open-md-wasm` contract.
- Release asset name is fixed: `extension-zed-open-md.tar.gz`.

## Validation

- `make lint` (clippy) and `make build` for `wasm32-wasip2` must pass.
