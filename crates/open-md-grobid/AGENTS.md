# open-md-grobid — Agent Guide

Back to the [workspace README](../../README.md).

## Conventions

- Ported from the `grobid.rs` project — keep module boundaries
  (`grobid_client`, `metadata`, `render`, `corpus`) intact; the TEI parser
  matches elements by **local name** (namespace-agnostic) via
  `descendant_named`/`descendants_named`/`tei_root` — do not reintroduce
  xpath-string matching.
- Metadata author/DOI/journal lookups are scoped to `teiHeader` on purpose —
  document-wide search picks up reference-list authors.
- Resumable pipeline: existing `tei/*.tei.xml` and `md/*.md` are skipped;
  the convert command exits non-zero if any file failed.
- HTTP goes through `reqwest` clients built in `cli.rs`/`grobid_client` —
  health probes use a short-timeout client; the convert client has a 300s
  timeout; Crossref uses a 15s client with a `open-md/` user agent.
- `GROBID_*` env vars configure the external GROBID service — keep the names;
  they describe the upstream tool, not this crate.
- Corpus artifacts live in `<data-dir>/.grobid/` (db, index.json,
  metadata/, process.json, index.html). `open-md grobid` is exposed through
  `open-md-cli`'s thin clap layer — business logic stays here.
- MCP tools keep the `grobid_*` prefix and `grobid://` resource URIs.

## Validation

```bash
cargo test -p open-md-grobid
cargo clippy -p open-md-grobid --all-targets -- -D warnings
cargo run -p open-md-cli -- grobid stats   # needs a corpus DB (GROBID_DATA_DIR)
```
