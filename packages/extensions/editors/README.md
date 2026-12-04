# markers — editor extensions

Editor integrations for [markers](https://github.com/hieudoanm/markers) —
Markdown editing and static-site preview powered by the `markers` toolchain.

| Editor    | Directory    | Stack           | How it works                                                        |
| --------- | ------------ | --------------- | ------------------------------------------------------------------- |
| VS Code   | `vscode/`    | TypeScript+wasm | Markdown support + `markers-wasm` preview (`markers-vscode`)        |
| Zed       | `zed/`       | Rust → wasm     | Language recognition for Markdown/markers workflows (`markers-zed`) |
| JetBrains | `jetbrains/` | —               | Placeholder — not implemented yet                                   |

## Build

```bash
# VS Code — first build compiles crates/markers-wasm via wasm-pack
pnpm --filter markers-vscode build
pnpm --filter markers-vscode package        # → build/extension-vscode-markers.vsix

# Zed
make -C packages/extensions/editors/zed package
```

Per-extension READMEs and `AGENTS.md` files document commands, packaging, and
conventions in detail.
