# 08 — Tech Stack

| Layer     | Technology                                             |
| --------- | ------------------------------------------------------ |
| Core      | Rust (Cargo workspace `crates/*`)                      |
| CLI       | `markers-cli` — clap, thin                             |
| Markdown  | `markers-markdown` — one-pass MD→HTML                  |
| Site      | `markers-site` — zero-dep foundation                   |
| Theme     | `markers-theme` — `include_str!` assets                |
| Graph     | `markers-graph` — canvas viewer, no deps               |
| Ingestion | `markers-wiki` (Wikipedia), `markers-grobid` (PDF/TEI) |
| MCP       | `markers-mcp` — stdio JSON-RPC                         |
| Landing   | Next.js static export → GitHub Pages                   |
| Desktop   | `packages/desktop` wrapper                             |
| Styles    | `packages/md.scss` → `md.css`                          |
| CI        | GitHub Actions: cargo checks, release, Pages           |
