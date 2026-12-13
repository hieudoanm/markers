# open-md for VS Code

Markdown support powered by [open-md](https://github.com/hieudoanm/open.md) — a
static site generator for Markdown. One extension replaces the usual Markdown
stack:

| Instead of                  | open-md provides                                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Markdown preview extensions | **Preview Markdown** (`Ctrl+Shift+V`) — open-md-rendered HTML in a webview with the site theme, live refresh, anchor + `.md` link navigation                   |
| markdownlint                | **Lint diagnostics** — `MD###` rules from `open-md-markdown`, shown inline (`openmd.lint.enabled`)                                                             |
| Markdown All in One         | **Editing toggles** — bold/italic/strikethrough/inline code (`Ctrl+B`, `Ctrl+I`, `Ctrl+Shift+X`, `` Ctrl+Shift+` ``), heading cycle, bullet/ordered/task lists |
| TOC generators              | **Insert/Update Table of Contents** — nested TOC from the document outline, idempotent via `<!-- open-md:toc -->` open-md                                      |
| Word Count                  | **Status-bar word count** — words/chars/lines, code excluded                                                                                                   |

Plus site commands that shell out to the `open-md` CLI: **Build Site**, **Build
Link Graph**, **Serve Site**.

## Commands

```bash
pnpm build:wasm   # build crates/open-md-wasm → pkg/ (first time only)
pnpm build        # bundle → dist/
pnpm package      # → build/extension-vscode-open-md.vsix
```

Install the `.vsix` with
`code --install-extension build/extension-vscode-open-md.vsix`.

## Configuration

| Setting               | Default   | Purpose                                   |
| --------------------- | --------- | ----------------------------------------- |
| `openmd.lint.enabled` | `true`    | Show lint diagnostics in Markdown files   |
| `openmd.cliPath`      | `open-md` | Path to the open-md CLI for site commands |
| `openmd.contentDir`   | `docs`    | Content dir for build/graph/serve         |
| `openmd.outputDir`    | `dist`    | Output dir (`-o`) for build/serve         |
| `openmd.servePort`    | `8080`    | Port for `open-md serve`                  |

Requires the `open-md` CLI on PATH (or `openmd.cliPath`) only for the site
commands — preview, lint, TOC and editing work fully in-process via wasm.
