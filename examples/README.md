# Examples

Example projects and usage patterns for open-md — the static site generator.

## Purpose

Demonstrates how to use `open-md` to generate documentation sites from
Markdown folders. Includes sample content, themes, and expected output.

## Usage

```bash
open-md build ./docs          # build a site from example Markdown
open-md serve ./docs          # preview the generated site
open-md graph docs            # generate the link graph
```

## Conventions

- Example Markdown follows the open-md frontmatter and URL conventions.
- Keep examples minimal and focused on one feature each.

## Validation

`cargo test -p open-md-cli`; `open-md build` on example folders should
produce deterministic output.
