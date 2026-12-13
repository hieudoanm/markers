# open-md-landing

YAML → single-file landing page generator (OG images, landing assets);
Rust port of the landify Go core.

## Purpose

`open-md-landing` is the Rust port of the landify Go implementation's core
commands. It takes YAML configuration and produces single-file landing pages
with embedded OG images and landing assets.

## Modules

- `build` — page assembly and output generation
- `color` — color palette and theme handling
- `config` — YAML configuration parsing and validation
- `load` — input loading and preprocessing
- `meta` — metadata extraction and OpenGraph tags
- `og` — OG image generation
- `placeholder` — placeholder image/text generation
- `themes` — theme definitions and application
- `validate` — input validation and error reporting

## Structure

- `templates/` — page/output templates
- `styles.css` — embedded stylesheet source
- `examples/` — sample inputs/outputs
- `tests/` — integration tests

## Conventions

- Output must stay byte-stable for identical input (deterministic builds).
- Keep the port faithful to the Go landify behaviour — this crate is a
  compatibility port, not a redesign.

## Commands

```bash
cargo test -p open-md-landing
cargo run -p open-md-landing -- --help   # if a bin target exists
cargo clippy -p open-md-landing --all-targets -- -D warnings
cargo fmt -p open-md-landing -- --check
```

## Validation

`cargo test -p open-md-landing`; workspace clippy `-D warnings` + fmt clean.

See [`AGENTS.md`](AGENTS.md) for the full implementation contract.
