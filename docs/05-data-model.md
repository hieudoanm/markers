# 05 — Data Model

- **Frontmatter** — parsed by `markers-site`; per-page metadata.
- **URL mapping** — `url_for_source(source_path)` → trailing-slash site
  URL; the public URL contract shared by serve/resolver/graph.
- **Outline + edges** — `markers-markdown` emits per-page outline and
  page→page link edges during the single MD→HTML pass.
- **Graph artifacts** — `graph.html` (canvas viewer), `graph.json`
  (nodes/edges), `graph.dot`.
- **Site output** — static HTML/CSS/JS tree; theme assets embedded from
  `markers-theme` (`md.css` compiled from `packages/styles/md.scss`).
- **Pipeline state** — `markers-wiki`/`markers-grobid` keep resumable
  progress state over their corpora.
