# AGENTS.md — crates/open-md-landing (`open-md-landing`)

Rust port of the landify Go implementation's core commands: YAML →
single-file landing page generator producing OG images and landing assets.
Modules: `build`, `color`, `config`, `load`, `meta`, `og`, `placeholder`,
`themes`, `validate`.

## Commands

```bash
cargo test -p open-md-landing
cargo run -p open-md-landing -- --help   # if a bin target exists
```

## Structure

- `templates/` — page/output templates
- `styles.css` — embedded stylesheet source
- `examples/` — sample inputs/outputs
- `tests/` — integration tests

## Conventions

- Output must stay byte-stable for identical input (deterministic builds).
- Keep the port faithful to the Go landify behaviour — this crate is a
  compatibility port, not a redesign.

## Validation

`cargo test -p open-md-landing`; workspace clippy `-D warnings` + fmt clean.
