# Contributing to open-md

Thanks for contributing to open-md, a static site generator for documentation —
point it at a folder of Markdown and get a complete static site plus a link
graph.

## Repository layout

A Cargo workspace with two binaries and six library crates under `crates/`:

- `open-md-cli` — the `open-md` binary (build, serve, init, wiki).
- `open-md-mcp` — the `open-md-mcp` MCP server over stdio.
- `open-md-build`, `open-md-site`, `open-md-markdown`, `open-md-theme`,
  `open-md-graph`, `open-md-wiki` — pipeline, discovery, rendering, graph, and
  Wikipedia import.
- `packages/landing` — docs site deployed to GitHub Pages.

Dependency direction: `open-md-cli`/`open-md-mcp` → `open-md-build`/
`open-md-theme`/`open-md-graph` → `open-md-markdown` → `open-md-site`. Keep it
acyclic.

## Setup

```bash
git clone https://github.com/hieudoanm/open.md.git
cd open-md
cargo build
```

## Checks

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

## Conventions

- The directory layout is the configuration — no config file beyond optional
  `open-md.yaml` and frontmatter.
- Internal Markdown links must be rewritten to clean trailing-slash URLs;
  broken links stay untouched so they remain visible.
- Keep crates lean; errors are `Result<_, String>`.
- Update `README.md` and `packages/landing/docs/` when behaviour changes.

## License

By contributing, you agree that your contributions will be licensed under the
repository license in [`LICENSE`](LICENSE).
