---
title: Editor extensions
order: 7
---

# Editor extensions

`markers` ships editor integrations alongside the CLI — Markdown preview,
linting, table of contents, and site commands inside VS Code, Zed, and JetBrains
IDEs. All of them are powered by the same Rust crates as the CLI: the VS Code
extension uses the `@markers/wasm` WebAssembly build of `markers-markdown`, the
JetBrains plugin shells out to the `markers` binary, and the Zed extension is a
small Rust/WASM language extension.

Prebuilt artifacts are attached to every
[GitHub release](https://github.com/hieudoanm/markers/releases/latest) — see
[Downloads](/downloads/).

## VS Code — `markers-vscode`

One extension replaces the usual Markdown stack (docs-markdown,
markdown-all-in-one, markdownlint, wordcount):

- Live Markdown preview rendered by `@markers/wasm` with the `md.css` theme
- Insertable table of contents from the rendered outline
- Editing toggles (bold, italic, strikethrough, inline code, heading cycle,
  lists)
- Lint diagnostics (`MD###` rules from `markers-markdown::lint`)
- Status-bar word count
- `markers build|graph|serve` commands via the workspace `markers` CLI

Install the `.vsix` from the
[latest release](https://github.com/hieudoanm/markers/releases/latest) with
`code --install-extension extension-vscode-markers.vsix`, or build it from
source:

```bash
pnpm --filter markers-vscode package   # → build/extension-vscode-markers.vsix
```

## Zed — `markers-zed`

Language recognition and Markdown workflow support for Zed, distributed as a
source tarball (`extension-zed-markers.tar.gz`). Install via Zed's extension
viewer or `zed: install extension` from the downloaded archive.

```bash
make -C packages/extensions/editors/zed package
# → download/extension-zed-markers.tar.gz
```

## JetBrains — `markers-jetbrains`

IntelliJ Platform plugin (`io.github.hieudoanm.markers.idea`) for IntelliJ IDEA
and the other JetBrains IDEs. Wraps the `markers` CLI — build/graph/serve
actions, configurable content/output directories and CLI path under **Settings →
Tools → markers**.

```bash
cd packages/extensions/editors/jetbrains
./gradlew buildPlugin test koverVerify   # → build/distributions/*.zip
```

## Workspace layout

```text
crates/markers-wasm/                    # #[wasm_bindgen] exports over markers-markdown
packages/extensions/editors/
├── vscode/    # markers-vscode — TypeScript + @markers/wasm
├── zed/       # markers-zed — Rust → wasm32-wasip2
└── jetbrains/ # markers-jetbrains — Kotlin / IntelliJ Platform
```

Each extension has its own `AGENTS.md` and README with build, packaging, and
convention details. CI builds and tests all three on every push and attaches the
artifacts to the rolling `latest` release.
