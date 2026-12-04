# markers for VS Code

Markdown support powered by [markers](https://github.com/hieudoanm/markers) — a
static site generator for Markdown. One extension replaces the usual Markdown
stack:

| Instead of                  | markers provides                                                                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Markdown preview extensions | **Preview Markdown** (`Ctrl+Shift+V`) — markers-rendered HTML in a webview with the site theme, live refresh, anchor + `.md` link navigation                   |
| markdownlint                | **Lint diagnostics** — `MD###` rules from `markers-markdown`, shown inline (`markers.lint.enabled`)                                                            |
| Markdown All in One         | **Editing toggles** — bold/italic/strikethrough/inline code (`Ctrl+B`, `Ctrl+I`, `Ctrl+Shift+X`, `` Ctrl+Shift+` ``), heading cycle, bullet/ordered/task lists |
| TOC generators              | **Insert/Update Table of Contents** — nested TOC from the document outline, idempotent via `<!-- markers:toc -->` markers                                      |
| Word Count                  | **Status-bar word count** — words/chars/lines, code excluded                                                                                                   |

Plus site commands that shell out to the `markers` CLI: **Build Site**, **Build
Link Graph**, **Serve Site**.

## Commands

```bash
pnpm build:wasm   # build crates/markers-wasm → pkg/ (first time only)
pnpm build        # bundle → dist/
pnpm package      # → build/extension-vscode-markers.vsix
```

Install the `.vsix` with
`code --install-extension build/extension-vscode-markers.vsix`.

## Configuration

| Setting                | Default   | Purpose                                   |
| ---------------------- | --------- | ----------------------------------------- |
| `markers.lint.enabled` | `true`    | Show lint diagnostics in Markdown files   |
| `markers.cliPath`      | `markers` | Path to the markers CLI for site commands |
| `markers.contentDir`   | `docs`    | Content dir for build/graph/serve         |
| `markers.outputDir`    | `dist`    | Output dir (`-o`) for build/serve         |
| `markers.servePort`    | `8080`    | Port for `markers serve`                  |

Requires the `markers` CLI on PATH (or `markers.cliPath`) only for the site
commands — preview, lint, TOC and editing work fully in-process via wasm.
