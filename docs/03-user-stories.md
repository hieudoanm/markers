# 03 — User Stories

- **As a docs author**, I want `open-md build ./docs` to emit a complete
  site. _Acceptance:_ output has clean URLs, nav tree, themes, graph page.
- **As a reader**, I want internal `.md` links to just work.
  _Acceptance:_ resolver rewrites them to site URLs.
- **As a maintainer**, I want the URL scheme stable. _Acceptance:_
  `url_for_source`/trailing-slash mapping is the tested contract.
- **As an AI agent**, I want to query docs via MCP. _Acceptance:_
  `open-md-mcp` exposes `open_md_*` tools.
- **As a researcher**, I want Wikipedia/PDF corpora as Markdown.
  _Acceptance:_ `open-md-wiki`/`open-md-grobid` resumable pipelines.
