# 11 — Deployment

- **CLI:** release binaries via CI (`markers`); install via
  `scripts/install*.sh` conventions where present.
- **Landing:** `packages/landing` static export → GitHub Pages at
  `/markers`; per-topic docs in `packages/landing/docs/`.
- **Generated sites:** users deploy `markers build` output anywhere —
  GitHub Pages included (fully static).
- **MCP:** runs locally over stdio; no deployment needed.
