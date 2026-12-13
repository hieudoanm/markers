# 02 — Features

| Feature         | Crate                     | Description                                  |
| --------------- | ------------------------- | -------------------------------------------- |
| Build           | open-md-build             | `build(content_dir, output_dir)` pipeline    |
| Markdown        | open-md-markdown          | One-pass MD→HTML + outline + edges           |
| Site foundation | open-md-site              | Frontmatter, URL mapping, resolver, escaping |
| Themes          | open-md-theme             | Self-contained assets (`include_str!`)       |
| Graph           | open-md-graph             | Page-link graph + canvas viewer              |
| Wiki            | open-md-wiki              | Wikipedia → Markdown (resumable)             |
| Grobid          | open-md-grobid            | Academic PDF → TEI/Markdown                  |
| MCP             | open-md-mcp               | `open_md_*` tools over stdio                 |
| Landing assets  | open-md-landing           | OG image generation                          |
| CLI             | open-md-cli               | `open-md` binary (clap)                      |
| Web packages    | packages/landing, desktop | Marketing site + app wrapper                 |
