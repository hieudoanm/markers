# 06 — API Specification

## CLI (`open-md-cli`, clap)

- `open-md build <content_dir> [output_dir]` — build a static site.
- `open-md graph <dir>` — emit `graph.html`/`graph.json`/`graph.dot`.
- `open-md --help` — full surface.

## MCP (`open-md-mcp`)

Stdio JSON-RPC server exposing `open_md_*` tools for docs
search/read/build operations.

## Site contract

- Clean URLs with trailing-slash mapping (`url_for_source`).
- Internal `.md` links resolve to site URLs.
- Output is fully static — hostable on any static host / GitHub Pages.
