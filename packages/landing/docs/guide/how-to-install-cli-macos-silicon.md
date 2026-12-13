---
title: Install the CLI on macOS (Apple Silicon)
description: Download and install the open-md binary for macOS (Apple Silicon).
order: 60
---

# How to install the open-md CLI on macOS (Apple Silicon)

For Macs with an M-series chip (arm64).

## Option 1: manual download (recommended)

Prebuilt binaries are published to the
[latest release](https://github.com/hieudoanm/open.md/releases/latest).

1. Open the [downloads page](https://hieudoanm.github.io/open.md/downloads/) and
   download **cli-open-md-aarch64-apple-darwin** under **CLI** —
   `cli-open-md-aarch64-apple-darwin`.
2. Make it executable and move it onto your `PATH`:

```sh
chmod +x cli-open-md-aarch64-apple-darwin
mv cli-open-md-aarch64-apple-darwin ~/.local/bin/open-md
```

3. Verify:

```sh
open-md --version
```

## Option 2: install script (builds from source)

`scripts/install.sh` does not download a prebuilt binary — it fetches the source
tarball and compiles with Cargo, so it needs a
[Rust toolchain](https://rustup.rs/):

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/open.md/master/scripts/install.sh | sh
```

The script installs `open-md` and `open-md-mcp` under `~/.local` (override with
`PREFIX=/path`).

## Troubleshooting

- `open-md: command not found` — the install directory is not on your `PATH`.
  Add `export PATH="$HOME/.local/bin:$PATH"` to your shell profile.
- Gatekeeper warning — the binary is unsigned. Right-click → Open, or run
  `xattr -d com.apple.quarantine` on the installed binary.
