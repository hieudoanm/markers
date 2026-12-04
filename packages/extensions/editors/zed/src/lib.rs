// markers — Zed extension.
//
// Zed's extension API has no file-write or command-palette surface for
// worktrees (only read-text-file, process spawn, downloads into the
// extension dir, and slash-command text output), so the extension embeds
// `markers-markdown` directly and returns results as slash-command text —
// the assistant (or the user) can then write them where needed.
//
// Commands (all take a worktree-relative Markdown path):
//   /markers-toc <file.md>      nested TOC from the rendered outline
//   /markers-lint <file.md>     markers lint rules as a list
//   /markers-render <file.md>   rendered HTML
//   /markers-format <file.md>   formatted Markdown (frontmatter preserved)

use markers_markdown::{format, lint, render};
use markers_site::frontmatter;
use zed_extension_api::{self as zed};

struct MarkersExtension;

impl zed::Extension for MarkersExtension {
    fn new() -> Self {
        Self
    }

    fn run_slash_command(
        &self,
        command: zed::SlashCommand,
        args: Vec<String>,
        worktree: Option<&zed::Worktree>,
    ) -> zed::Result<zed::SlashCommandOutput> {
        let worktree = worktree.ok_or("no worktree available")?;
        let rel = args
            .first()
            .ok_or("usage: /markers-<cmd> <file.md>")?
            .to_string();
        if !rel.to_lowercase().ends_with(".md") {
            return Err("expected a .md path".into());
        }
        let root = worktree.root_path();
        let abs = format!("{}/{}", root.trim_end_matches('/'), rel);
        let text = worktree
            .read_text_file(&abs)
            .map_err(|e| format!("cannot read {rel}: {e}"))?;

        match command.name.as_str() {
            // Format needs the raw text — frontmatter is preserved, not
            // stripped like the other commands.
            "markers-format" => Ok(text_output(format::format(&text))),
            _ => {
                let (fm, body) = frontmatter::split(&text).map_err(|e| e.to_string())?;
                let fm_title = fm.and_then(|f| f.title);
                match command.name.as_str() {
                    "markers-toc" => toc(&rel, body),
                    "markers-lint" => lint_cmd(body),
                    "markers-render" => render_cmd(&rel, body, fm_title),
                    other => Err(format!("unknown command: {other}")),
                }
            }
        }
    }
}

/// Renders the outline into a nested Markdown TOC (same shape the VS Code
/// extension inserts between `<!-- markers:toc -->` markers).
fn toc(rel: &str, body: &str) -> zed::Result<zed::SlashCommandOutput> {
    let r = render(rel, body, None);
    if r.outline.is_empty() {
        return Ok(text_output("No headings found.".to_string()));
    }
    let base = r.outline.iter().map(|h| h.level).min().unwrap_or(2);
    let mut out = String::from("## Contents\n\n");
    for h in &r.outline {
        let depth = h.level.saturating_sub(base);
        out.push_str(&"  ".repeat(depth as usize));
        out.push_str(&format!("- [{}](#{})\n", h.text, h.id));
    }
    Ok(text_output(out))
}

fn lint_cmd(body: &str) -> zed::Result<zed::SlashCommandOutput> {
    let issues = lint::lint(body);
    if issues.is_empty() {
        return Ok(text_output("No lint issues.".to_string()));
    }
    let mut out = String::new();
    for i in &issues {
        out.push_str(&format!(
            "- `{}` line {}:{} — {}\n",
            i.rule, i.line, i.column, i.message
        ));
    }
    Ok(text_output(out))
}

fn render_cmd(
    rel: &str,
    body: &str,
    fm_title: Option<String>,
) -> zed::Result<zed::SlashCommandOutput> {
    let r = render(rel, body, None);
    let mut out = format!("<!-- rendered {} -->\n\n```html\n{}\n```\n", rel, r.html);
    if let Some(title) = r.title.or(fm_title) {
        out = format!("<!-- title: {title} -->\n\n{out}");
    }
    Ok(text_output(out))
}

fn text_output(text: String) -> zed::SlashCommandOutput {
    zed::SlashCommandOutput {
        text,
        sections: vec![],
    }
}

zed::register_extension!(MarkersExtension);
