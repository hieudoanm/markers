# open-md — Zed extension

Markdown tools for [open-md](https://github.com/hieudoanm/open.md) sites,
powered by [`open-md-markdown`](../../../crates/open-md-markdown) compiled
into the extension itself.

Zed's extension API has no file-write or command-palette surface for
worktrees, so this package exposes assistant **slash commands** that take a
worktree-relative Markdown path and return results as text:

```
/open-md-toc <file.md>      nested table of contents from the outline
/open-md-lint <file.md>     open-md lint rules (MD###) as a list
/open-md-render <file.md>   rendered HTML
```

The TOC output matches what the VS Code extension inserts between
`<!-- open-md:toc -->` open-md, so the assistant can paste it straight in.

## How it works

Like `api-zed`, this extension links `open-md-markdown`/`open-md-site` by
path and runs in-process — no external binary is needed. Worktrees are
read-only for extensions, so results are delivered as slash-command text
rather than files on disk.

## Build

Requires the `wasm32-wasip2` Rust target:

```bash
rustup target add wasm32-wasip2
make build      # cargo build --release --target wasm32-wasip2
make package    # → download/extension-zed-open-md.tar.gz
```

`make lint` runs `cargo clippy -D warnings`; `make format` runs `cargo fmt`.

## Install in Zed

Zed builds extensions from source. Because `open-md-markdown` is a path
dependency, the extension must be built from this repository checkout:

1. `zed: install extension` in the command palette
2. Choose **Install Dev Extension**
3. Select `packages/extensions/editors/zed` (must contain `extension.toml`,
   `Cargo.toml`, `src/`)

Or copy the directory into `~/.config/zed/extensions/installed/open-md/` —
the path dependencies still resolve relative to the repo layout.

For registry distribution the extension would be added as a git submodule of
[zed-industries/extensions](https://github.com/zed-industries/extensions) —
at that point `open-md-markdown` would need to be published to crates.io or
vendored.

## Notes

- `Cargo.lock` is committed so Zed's source build stays reproducible.
- The crate is excluded from the root Cargo workspace
  (`workspace.exclude` in the root `Cargo.toml`) — it builds standalone for
  `wasm32-wasip2`.
