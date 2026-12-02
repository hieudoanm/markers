# 02 — Features

| Feature         | Crate                     | Description                                  |
| --------------- | ------------------------- | -------------------------------------------- |
| Build           | markers-build             | `build(content_dir, output_dir)` pipeline    |
| Markdown        | markers-markdown          | One-pass MD→HTML + outline + edges           |
| Site foundation | markers-site              | Frontmatter, URL mapping, resolver, escaping |
| Themes          | markers-theme             | Self-contained assets (`include_str!`)       |
| Graph           | markers-graph             | Page-link graph + canvas viewer              |
| Wiki            | markers-wiki              | Wikipedia → Markdown (resumable)             |
| Grobid          | markers-grobid            | Academic PDF → TEI/Markdown                  |
| MCP             | markers-mcp               | `markers_*` tools over stdio                 |
| Landing assets  | markers-landing           | OG image generation                          |
| CLI             | markers-cli               | `markers` binary (clap)                      |
| Web packages    | packages/landing, desktop | Marketing site + app wrapper                 |
