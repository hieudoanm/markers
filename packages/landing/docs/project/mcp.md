---
title: MCP server
order: 8
---

# MCP server

`open-md-mcp` is a stdio
[Model Context Protocol](https://modelcontextprotocol.io) server that exposes
open-md' operations as tools — build sites, list pages, render Markdown, inspect
the link graph — so MCP-capable agents (and other clients) can drive the
generator directly.

## Setup

Point your MCP client at the binary:

```json
{
  "mcpServers": {
    "open-md": {
      "command": "open-md-mcp"
    }
  }
}
```

Install it with the same scripts as `open-md` (`install-local.sh`, `install.sh`,
or `cargo install --path crates/open-md-mcp`).

## Tools

All tools return pretty-printed JSON; failures surface as MCP errors.

| Tool                      | Parameters                    | Returns                                                 |
| ------------------------- | ----------------------------- | ------------------------------------------------------- |
| `open_md_build`           | `content_dir?`, `output_dir?` | Build summary (pages, assets, graph)                    |
| `open_md_list_pages`      | `content_dir?`                | Discovered pages: title, url, source, draft/order/label |
| `open_md_render_markdown` | `markdown`, `source_path?`    | Rendered HTML, outline, title, link edges               |
| `open_md_site_graph`      | `content_dir?`                | Nodes/edges/stats without building                      |
| `open_md_site_config`     | `content_dir?`                | Resolved config (title, basePath, theme, footer)        |

`content_dir`/`output_dir` default to `docs`/`dist`, matching the CLI.

## Not exposed

`serve` and `init` are intentionally absent — a long-running server and an
interactive scaffold don't fit a request/response tool model.
