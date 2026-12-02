# 12 — Operations

See [`architecture.md`](architecture.md) and `packages/landing/docs/`
for details.

- **URL mapping is load-bearing:** `url_for_source` + trailing-slash
  URLs are the public contract for serve/resolver/graph — changes need
  migration care.
- **Offline invariant:** the site pipeline must never add network calls;
  keep builds deterministic.
- **Theme assets:** `md.css` source is `packages/md.scss`; the compiled
  copy is embedded in `markers-theme` — recompile when styles change.
- **Crate discipline:** `markers-cli` stays thin; new logic goes in the
  library crates; keep files ≲200 lines.
- **Rollback:** release binaries are immutable; Pages redeploys from
  `master`.
