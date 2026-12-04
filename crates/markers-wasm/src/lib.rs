//! markers-wasm: WebAssembly bindings over `markers-markdown` for editor
//! extensions (VS Code, Zed). All functions take the raw file text —
//! frontmatter is split off here so callers never deal with it — and return
//! JSON strings, matching the `markers-mcp` result convention.

use markers_markdown::{lint, render};
use markers_site::frontmatter;
use serde::Serialize;
use wasm_bindgen::prelude::*;

#[derive(Serialize)]
struct OutlineEntry {
    level: u8,
    id: String,
    text: String,
}

#[derive(Serialize)]
struct RenderOut {
    html: String,
    outline: Vec<OutlineEntry>,
    /// Leading h1 lifted out of the body, when present.
    title: Option<String>,
    /// `title:` from frontmatter, when present.
    fm_title: Option<String>,
    /// (source, target) page pairs for internal Markdown links.
    edges: Vec<(String, String)>,
}

#[derive(Serialize)]
struct LintIssueOut {
    line: usize,
    column: usize,
    rule: String,
    message: String,
    severity: &'static str,
}

/// Splits frontmatter off `text` and returns (frontmatter, body).
fn split(text: &str) -> Result<(Option<frontmatter::Frontmatter>, &str), JsError> {
    frontmatter::split(text).map_err(|e| JsError::new(&e))
}

/// Renders a Markdown document to HTML plus its outline and link edges.
/// `source` is the page's content-root-relative path (used for link
/// resolution context and edge reporting); pass the file name when unknown.
/// Links are not rewritten — `resolver` is `None`, matching single-file
/// preview semantics.
#[wasm_bindgen]
pub fn render_markdown(source: &str, text: &str) -> Result<String, JsError> {
    let (fm, body) = split(text)?;
    let r = render(source, body, None);
    let out = RenderOut {
        html: r.html,
        outline: r
            .outline
            .into_iter()
            .map(|h| OutlineEntry {
                level: h.level,
                id: h.id,
                text: h.text,
            })
            .collect(),
        title: r.title,
        fm_title: fm.and_then(|f| f.title),
        edges: r.edges,
    };
    serde_json::to_string(&out).map_err(|e| JsError::new(&e.to_string()))
}

/// Lints a Markdown document, returning a JSON array of issues. Frontmatter
/// is stripped first so `---` fences never trigger rules.
#[wasm_bindgen]
pub fn lint_markdown(text: &str) -> Result<String, JsError> {
    let (_, body) = split(text)?;
    let issues: Vec<LintIssueOut> = lint::lint(body)
        .into_iter()
        .map(|i| LintIssueOut {
            line: i.line,
            column: i.column,
            rule: i.rule.to_string(),
            message: i.message,
            severity: "warning",
        })
        .collect();
    serde_json::to_string(&issues).map_err(|e| JsError::new(&e.to_string()))
}
