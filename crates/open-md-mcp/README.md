# open-md-mcp

`open-md-mcp` — a stdio [Model Context Protocol](https://modelcontextprotocol.io)
server (built on `rmcp`) that exposes open-md' operations as tools so MCP
clients can build sites and inspect content programmatically.

Part of the [open-md](../../README.md) workspace; see
[MCP server](../../packages/landing/docs/mcp.md) for client configuration.

## Tools

| Tool                      | Purpose                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `open_md_build`           | Build a site (`content_dir`, `output_dir`) → page/asset counts |
| `open_md_list_pages`      | Discover pages → title, URL, source, draft/order/label         |
| `open_md_render_markdown` | Render a Markdown string → HTML, outline, title, edges         |
| `open_md_site_graph`      | Scan a directory → nodes/edges/stats JSON                      |
| `open_md_site_config`     | Resolved site config (title, basePath, theme, footer)          |

Tool names carry the `open_md_` prefix to avoid collisions with other MCP
servers. All results are pretty-printed JSON; failures return
`ErrorData::internal_error`.

## Usage

```bash
cargo run -p open-md-mcp           # stdio server — point an MCP client at it
```

```json
{ "mcpServers": { "open-md": { "command": "open-md-mcp" } } }
```
