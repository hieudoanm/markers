---
title: Install the CLI on Windows
description: Download and install the open-md binary for Windows.
order: 60
---

# How to install the open-md CLI on Windows

For 64-bit Windows.

## Option 1: manual download (recommended)

Prebuilt binaries are published to the
[latest release](https://github.com/hieudoanm/open.md/releases/latest).

1. Open the [downloads page](https://hieudoanm.github.io/open.md/downloads/) and
   download **Windows** under **CLI** —
   `cli-open-md-x86_64-pc-windows-msvc.exe`.
2. Rename it to `openmd.exe` and place it in a directory on your `PATH` (for
   example `%LOCALAPPDATA%\Programs\open-md\` or `C:\tools\`).
3. Open a new terminal and verify:

```powershell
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

- `open-md is not recognized` — the directory is not on `PATH`. Add it via
  Settings → Environment Variables, or call the binary by full path.
- SmartScreen warning — the binary is unsigned. Choose **More info → Run
  anyway**.
