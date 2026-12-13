# open-md-cli

The `open-md` command-line binary — clap-based entry point that wires the
library crates together: `build`, `init`, `serve`, `graph`, and the
`wiki convert`/`wiki info` commands.

Part of the [open-md](../../README.md) workspace; see the
[documentation](../../packages/landing/docs/) for the user-facing guide.

## Commands

| Module     | Command                                                                       |
| ---------- | ----------------------------------------------------------------------------- |
| `main.rs`  | clap definitions + dispatch                                                   |
| `build.rs` | thin wrapper over `open-md-build::build`                                      |
| `init.rs`  | `open-md init` site scaffolding                                               |
| `serve.rs` | `open-md serve` static file server (basePath-aware, trailing-slash redirects) |
| `wiki.rs`  | `open-md wiki convert`/`info` CLI surface over `open-md-wiki`                 |

## Usage

```bash
cargo run -p open-md-cli -- build ./docs --output ./dist
cargo run -p open-md-cli -- wiki convert "https://en.wikipedia.org/wiki/Rust_(programming_language)"
```

The package ships `[[bin]] name = "open-md"` — the binary is `open-md`, not
`open-md-cli`.
