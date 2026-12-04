# 06 — API Specification

## CLI (`markers-cli`, clap)

- `markers build <content_dir> [output_dir]` — build a static site.
- `markers graph <dir>` — emit `graph.html`/`graph.json`/`graph.dot`.
- `markers --help` — full surface.

## MCP (`markers-mcp`)

Stdio JSON-RPC server exposing `markers_*` tools for docs
search/read/build operations.

## Site contract

- Clean URLs with trailing-slash mapping (`url_for_source`).
- Internal `.md` links resolve to site URLs.
- Output is fully static — hostable on any static host / GitHub Pages.
