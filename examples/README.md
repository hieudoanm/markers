# Examples

Example projects and usage patterns for markers — the static site generator.

## Purpose

Demonstrates how to use `markers` to generate documentation sites from
Markdown folders. Includes sample content, themes, and expected output.

## Usage

```bash
markers build ./docs          # build a site from example Markdown
markers serve ./docs          # preview the generated site
markers graph docs            # generate the link graph
```

## Conventions

- Example Markdown follows the markers frontmatter and URL conventions.
- Keep examples minimal and focused on one feature each.

## Validation

`cargo test -p markers-cli`; `markers build` on example folders should
produce deterministic output.
