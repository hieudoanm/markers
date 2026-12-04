# markers — Zed extension

Markdown tools for [markers](https://github.com/hieudoanm/markers) sites,
powered by [`markers-markdown`](../../../crates/markers-markdown) compiled
into the extension itself.

Zed's extension API has no file-write or command-palette surface for
worktrees, so this package exposes assistant **slash commands** that take a
worktree-relative Markdown path and return results as text:

```
/markers-toc <file.md>      nested table of contents from the outline
/markers-lint <file.md>     markers lint rules (MD###) as a list
/markers-render <file.md>   rendered HTML
```

The TOC output matches what the VS Code extension inserts between
`<!-- markers:toc -->` markers, so the assistant can paste it straight in.

## How it works

Like `api-zed`, this extension links `markers-markdown`/`markers-site` by
path and runs in-process — no external binary is needed. Worktrees are
read-only for extensions, so results are delivered as slash-command text
rather than files on disk.

## Build

Requires the `wasm32-wasip2` Rust target:

```bash
rustup target add wasm32-wasip2
make build      # cargo build --release --target wasm32-wasip2
make package    # → download/extension-zed-markers.tar.gz
```

`make lint` runs `cargo clippy -D warnings`; `make format` runs `cargo fmt`.

## Install in Zed

Zed builds extensions from source. Because `markers-markdown` is a path
dependency, the extension must be built from this repository checkout:

1. `zed: install extension` in the command palette
2. Choose **Install Dev Extension**
3. Select `packages/extensions/editors/zed` (must contain `extension.toml`,
   `Cargo.toml`, `src/`)

Or copy the directory into `~/.config/zed/extensions/installed/markers/` —
the path dependencies still resolve relative to the repo layout.

For registry distribution the extension would be added as a git submodule of
[zed-industries/extensions](https://github.com/zed-industries/extensions) —
at that point `markers-markdown` would need to be published to crates.io or
vendored.

## Notes

- `Cargo.lock` is committed so Zed's source build stays reproducible.
- The crate is excluded from the root Cargo workspace
  (`workspace.exclude` in the root `Cargo.toml`) — it builds standalone for
  `wasm32-wasip2`.
