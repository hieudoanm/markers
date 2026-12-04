//! Markdown formatter: deterministic, line-oriented reformatting in the
//! spirit of prettier's markdown mode. Operates on block structure only —
//! inline markup (emphasis, links, code spans) is never touched.
//!
//! What it does:
//! - preserves frontmatter and fenced code blocks verbatim
//! - normalizes ATX headings (`# Title`, blank lines around, drops closing
//!   `#` sequences)
//! - realigns GFM tables (column padding, `:--`/`:-:`/`--:` alignment)
//! - normalizes list markers (`-` bullets, sequential `1.` numbering) and
//!   keeps blank lines around lists
//! - normalizes thematic breaks to `---` with surrounding blanks
//! - trims trailing whitespace, collapses blank runs, ends with one newline
//!
//! What it deliberately does not do: reflow prose, rewrite inline style,
//! touch HTML blocks or setext headings, or reorder anything.

/// Formats a whole Markdown document, frontmatter included. The result
/// always ends with exactly one newline.
pub fn format(src: &str) -> String {
    let (fm_lines, body) = split_frontmatter(src);

    let mut out: Vec<String> = Vec::new();
    let mut lines = body.lines().peekable();

    // Formatter state.
    let mut in_fence: Option<(char, usize)> = None; // (marker char, fence len)
    let mut in_list = false;
    let mut list_nums: std::collections::HashMap<usize, usize> = std::collections::HashMap::new();
    let mut prev_was_blank = true; // body start counts as a blank boundary
    let mut prev_line_blank_or_start = true;

    macro_rules! push_blank {
        () => {
            if !out.is_empty() && !out.last().is_some_and(|l| l.is_empty()) {
                out.push(String::new());
            }
        };
    }

    while let Some(line) = lines.next() {
        let trimmed = line.trim_end();

        // --- fenced code: verbatim -------------------------------------
        if let Some((ch, len)) = in_fence {
            out.push(line.to_string());
            prev_was_blank = trimmed.is_empty();
            if is_fence_close(trimmed, ch, len) {
                in_fence = None;
                prev_line_blank_or_start = false;
            }
            continue;
        }
        if let Some((ch, len)) = fence_open(trimmed) {
            if !out.is_empty() {
                push_blank!();
            }
            out.push(line.trim_end().to_string());
            in_fence = Some((ch, len));
            prev_was_blank = false;
            prev_line_blank_or_start = false;
            in_list = false;
            list_nums.clear();
            continue;
        }

        // --- tables ------------------------------------------------------
        if trimmed.contains('|')
            && lines
                .peek()
                .is_some_and(|next| is_table_delimiter(next.trim()))
        {
            push_blank!();
            format_table(&mut out, trimmed, lines.next().unwrap(), &mut lines);
            prev_was_blank = false;
            prev_line_blank_or_start = false;
            in_list = false;
            list_nums.clear();
            continue;
        }

        // --- ATX headings ------------------------------------------------
        if let Some((level, text)) = atx_heading(trimmed) {
            push_blank!();
            out.push(format!("{} {}", "#".repeat(level), text));
            push_blank!();
            prev_was_blank = true;
            prev_line_blank_or_start = false;
            in_list = false;
            list_nums.clear();
            continue;
        }

        // --- thematic breaks ---------------------------------------------
        // `---` is ambiguous: after a non-blank line it is a setext
        // underline, not a break — leave those alone.
        if is_thematic_break(trimmed)
            && (prev_was_blank || prev_line_blank_or_start || out.is_empty())
        {
            push_blank!();
            out.push("---".to_string());
            push_blank!();
            prev_was_blank = true;
            prev_line_blank_or_start = false;
            in_list = false;
            list_nums.clear();
            continue;
        }

        // --- list items ---------------------------------------------------
        if let Some(item) = list_item(line) {
            if !in_list {
                push_blank!();
                in_list = true;
            }
            let indent = item.indent;
            let marker = match item.kind {
                ListKind::Bullet => "-".to_string(),
                ListKind::Ordered => {
                    let n = list_nums.entry(indent).or_insert(1);
                    let m = format!("{n}.");
                    *n += 1;
                    m
                }
            };
            out.push(format!(
                "{}{} {}",
                " ".repeat(indent),
                marker,
                item.text.trim_end()
            ));
            prev_was_blank = false;
            prev_line_blank_or_start = false;
            continue;
        }

        // --- everything else ----------------------------------------------
        if trimmed.is_empty() {
            // Collapse runs to a single blank line.
            push_blank!();
            prev_was_blank = true;
            prev_line_blank_or_start = true;
            continue;
        }

        // Indented code (4+ spaces / tab) outside a list: verbatim.
        let is_indented_code = !in_list && (line.starts_with('\t') || line.starts_with("    "));

        if in_list && !is_indented_code && line.starts_with(char::is_whitespace) {
            // Indented continuation of a list item — keep list context.
        } else {
            if in_list {
                push_blank!();
                in_list = false;
                list_nums.clear();
            }
        }

        if is_indented_code {
            out.push(line.to_string()); // preserve trailing spaces verbatim
        } else {
            out.push(trimmed.to_string());
        }
        prev_was_blank = false;
        prev_line_blank_or_start = false;
    }

    // Trailing blanks collapse to nothing; exactly one final newline.
    while out.last().is_some_and(|l| l.is_empty()) {
        out.pop();
    }

    let mut result = String::new();
    for l in &fm_lines {
        result.push_str(l);
        result.push('\n');
    }
    if !fm_lines.is_empty() && !out.is_empty() {
        result.push('\n');
    }
    for l in out {
        result.push_str(&l);
        result.push('\n');
    }
    result
}

// ---------------------------------------------------------------------------
// Frontmatter
// ---------------------------------------------------------------------------

/// Returns (frontmatter lines verbatim, body). Mirrors
/// `markers_site::frontmatter::split` semantics — an unclosed `---` is not
/// frontmatter.
fn split_frontmatter(src: &str) -> (Vec<String>, &str) {
    let Ok((fm, body)) = markers_site::frontmatter::split(src) else {
        return (Vec::new(), src);
    };
    if fm.is_none() {
        return (Vec::new(), src);
    }
    // The frontmatter region is everything before `body` in `src`.
    let region = &src[..src.len() - body.len()];
    let fm_lines: Vec<String> = region
        .lines()
        .map(str::trim_end)
        .filter(|l| !l.is_empty())
        .map(str::to_string)
        .collect();
    (fm_lines, body)
}

// ---------------------------------------------------------------------------
// Block detectors
// ---------------------------------------------------------------------------

/// `(char, len)` for an opening fence: ``` or ~~~ (3+), with optional info.
fn fence_open(line: &str) -> Option<(char, usize)> {
    let t = line.trim_start();
    let ch = t.chars().next()?;
    if ch != '`' && ch != '~' {
        return None;
    }
    let len = t.chars().take_while(|&c| c == ch).count();
    if len < 3 {
        return None;
    }
    // Info string on a backtick fence may not contain backticks.
    if ch == '`' && t[len..].contains('`') {
        return None;
    }
    Some((ch, len))
}

fn is_fence_close(line: &str, ch: char, len: usize) -> bool {
    let t = line.trim();
    t.chars().count() >= len && t.chars().all(|c| c == ch) && t.starts_with(ch)
}

struct ListItem<'a> {
    indent: usize,
    kind: ListKind,
    text: &'a str,
}

#[derive(PartialEq)]
enum ListKind {
    Bullet,
    Ordered,
}

/// Matches `- item`, `* item`, `+ item`, `1. item`, `1) item` with up to 3
/// spaces of indentation (4+ is indented code, handled elsewhere).
fn list_item(line: &str) -> Option<ListItem<'_>> {
    let indent = line.len() - line.trim_start().len();
    if indent > 3 || line.starts_with('\t') {
        return None;
    }
    let t = line.trim_start();
    match t.chars().next()? {
        '-' | '*' | '+' if t[1..].starts_with(' ') || t[1..].is_empty() => Some(ListItem {
            indent,
            kind: ListKind::Bullet,
            text: t[1..].trim_start(),
        }),
        '0'..='9' => {
            let digits_end = t.find(|c: char| !c.is_ascii_digit()).unwrap_or(t.len());
            let rest = &t[digits_end..];
            let delim_len = rest.chars().next().map_or(0, char::len_utf8);
            let has_space = rest[delim_len..].starts_with(' ');
            let bare = rest.len() == delim_len;
            if matches!(rest.chars().next(), Some('.') | Some(')')) && (has_space || bare) {
                Some(ListItem {
                    indent,
                    kind: ListKind::Ordered,
                    text: rest[delim_len..].trim_start(),
                })
            } else {
                None
            }
        }
        _ => None,
    }
}

/// ATX heading → (level, normalized text). Strips the optional closing
/// `#` sequence and collapses inner whitespace runs after the hashes.
fn atx_heading(line: &str) -> Option<(usize, String)> {
    let indent = line.len() - line.trim_start().len();
    if indent > 3 {
        return None;
    }
    let t = line.trim();
    let hashes = t.chars().take_while(|&c| c == '#').count();
    if hashes == 0 || hashes > 6 {
        return None;
    }
    let rest = &t[hashes..];
    if !rest.is_empty() && !rest.starts_with(' ') && !rest.starts_with('\t') {
        return None; // `#NoSpace` is not a heading
    }
    let mut text = rest.trim().to_string();
    // Drop an optional closing sequence: ` text ###` → `text`.
    if let Some(pos) = text.rfind(' ') {
        let tail = &text[pos + 1..];
        if !tail.is_empty() && tail.chars().all(|c| c == '#') {
            text = text[..pos].trim_end().to_string();
        }
    }
    Some((hashes, text))
}

fn is_thematic_break(line: &str) -> bool {
    let t = line.trim();
    if t.len() < 3 {
        return false;
    }
    let mut chars = t.chars().filter(|c| !c.is_whitespace());
    let Some(first) = chars.next() else {
        return false;
    };
    if !matches!(first, '-' | '*' | '_') {
        return false;
    }
    chars.all(|c| c == first) && t.chars().filter(|c| !c.is_whitespace()).count() >= 3
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

/// A delimiter row like `| --- | :---: | ---: |` (leading/trailing pipes
/// optional, `:` marks alignment).
fn is_table_delimiter(line: &str) -> bool {
    let cells = split_row(line);
    !cells.is_empty()
        && cells.iter().all(|c| {
            let t = c.trim();
            let core = t.trim_matches(':');
            !core.is_empty()
                && core.chars().all(|ch| ch == '-')
                && t.chars().all(|ch| ch == '-' || ch == ':' || ch == ' ')
        })
}

#[derive(Clone, Copy, PartialEq)]
enum Align {
    Left,
    Center,
    Right,
}

/// Splits a table row on unescaped `|`, trimming cells. A leading/trailing
/// pipe produces no empty edge cells.
fn split_row(line: &str) -> Vec<String> {
    let t = line.trim();
    let mut cells = Vec::new();
    let mut cur = String::new();
    let chars = t.chars();
    let mut escaped = false;
    for c in chars {
        if escaped {
            cur.push(c);
            escaped = false;
        } else if c == '\\' {
            cur.push(c);
            escaped = true;
        } else if c == '|' {
            cells.push(cur.trim().to_string());
            cur.clear();
        } else {
            cur.push(c);
        }
    }
    cells.push(cur.trim().to_string());
    // Drop the empty edge cells produced by outer pipes.
    if cells.first().is_some_and(|c| c.is_empty()) {
        cells.remove(0);
    }
    if cells.last().is_some_and(|c| c.is_empty()) {
        cells.pop();
    }
    cells
}

fn cell_width(cell: &str) -> usize {
    cell.chars().count()
}

/// Consumes the header, delimiter and body rows of a table starting at
/// `header`, realigns every column and pushes the result to `out`.
fn format_table<'a, I>(
    out: &mut Vec<String>,
    header: &str,
    delimiter: &str,
    lines: &mut std::iter::Peekable<I>,
) where
    I: Iterator<Item = &'a str>,
{
    let head = split_row(header);
    let delim_cells = split_row(delimiter);
    let aligns: Vec<Align> = delim_cells
        .iter()
        .map(|c| {
            let t = c.trim();
            let left = t.starts_with(':');
            let right = t.ends_with(':');
            match (left, right) {
                (true, true) => Align::Center,
                (false, true) => Align::Right,
                _ => Align::Left,
            }
        })
        .collect();

    let mut rows: Vec<Vec<String>> = vec![head];
    while let Some(next) = lines.peek() {
        let t = next.trim();
        if t.is_empty() || !t.contains('|') {
            break;
        }
        rows.push(split_row(t));
        lines.next();
    }
    rows.insert(1, delim_cells);

    let cols = rows.iter().map(|r| r.len()).max().unwrap_or(0);
    for r in &mut rows {
        r.resize(cols, String::new());
    }
    // Widths come from content rows only — the delimiter row (index 1)
    // must not stretch columns.
    let widths: Vec<usize> = (0..cols)
        .map(|c| {
            rows.iter()
                .enumerate()
                .filter(|(i, _)| *i != 1)
                .map(|(_, r)| cell_width(&r[c]))
                .max()
                .unwrap_or(0)
        })
        .collect();

    let render_row = |cells: &[String]| -> String {
        let mut s = String::from("|");
        for (c, cell) in cells.iter().enumerate() {
            let w = widths[c];
            let pad = w.saturating_sub(cell_width(cell));
            s.push(' ');
            match aligns.get(c).copied().unwrap_or(Align::Left) {
                Align::Left => {
                    s.push_str(cell);
                    s.push_str(&" ".repeat(pad));
                }
                Align::Right => {
                    s.push_str(&" ".repeat(pad));
                    s.push_str(cell);
                }
                Align::Center => {
                    let l = pad / 2;
                    s.push_str(&" ".repeat(l));
                    s.push_str(cell);
                    s.push_str(&" ".repeat(pad - l));
                }
            }
            s.push_str(" |");
        }
        s
    };

    let render_delim_cell = |c: usize| -> String {
        let w = widths[c].max(3);
        match aligns.get(c).copied().unwrap_or(Align::Left) {
            Align::Left => "-".repeat(w),
            Align::Right => format!("{}:", "-".repeat(w - 1)),
            Align::Center => format!(":{}:", "-".repeat(w - 2)),
        }
    };

    out.push(render_row(&rows[0]));
    let mut delim_line = String::from("|");
    for c in 0..cols {
        delim_line.push(' ');
        delim_line.push_str(&render_delim_cell(c));
        delim_line.push_str(" |");
    }
    out.push(delim_line);
    for row in rows.iter().skip(2) {
        out.push(render_row(row));
    }
    push_blank_sep(out);
}

fn push_blank_sep(out: &mut Vec<String>) {
    if !out.is_empty() && !out.last().is_some_and(|l| l.is_empty()) {
        out.push(String::new());
    }
}

#[cfg(test)]
mod tests {
    use super::format;

    #[test]
    fn heading_spacing_and_closing_hashes() {
        let src = "#  Title\n\n##  Section Two  ###\ntext\n# Last";
        let out = format(src);
        assert_eq!(out, "# Title\n\n## Section Two\n\ntext\n\n# Last\n");
        // `#NoSpace` is not an ATX heading — left alone.
        assert_eq!(format("#NoSpace\n"), "#NoSpace\n");
    }

    #[test]
    fn table_alignment() {
        let src = "| a | b |\n|---|--:|\n| 1 | 22 |\n| 333 | 4 |";
        let out = format(src);
        assert_eq!(
            out,
            "| a   |  b |\n| --- | --: |\n| 1   | 22 |\n| 333 |  4 |\n"
        );
    }

    #[test]
    fn table_preserves_inner_pipe_escape() {
        let src = "| a \\| b | c |\n| --- | --- |\n| 1 | 2 |";
        let out = format(src);
        assert!(out.contains("a \\| b"), "{out}");
    }

    #[test]
    fn lists_normalize_markers_and_numbers() {
        let src = "* one\n+ two\n3. three\n4) four\ntext";
        let out = format(src);
        assert_eq!(out, "- one\n- two\n1. three\n2. four\n\ntext\n");
    }

    #[test]
    fn fenced_code_is_verbatim() {
        let src = "```rust\nfn  main( ) {\n    weird   \n}\n```\n# After";
        let out = format(src);
        assert!(out.contains("fn  main( ) {\n    weird   \n}"), "{out}");
        assert!(out.contains("```\n\n# After"), "{out}");
    }

    #[test]
    fn frontmatter_preserved() {
        let src = "---\ntitle: x\n---\n\n# Hi  \n";
        let out = format(src);
        assert!(out.starts_with("---\ntitle: x\n---\n\n# Hi\n"), "{out}");
    }

    #[test]
    fn collapses_blank_runs_and_trailing_space() {
        let src = "a   \n\n\n\nb\t\n";
        let out = format(src);
        assert_eq!(out, "a\n\nb\n");
    }

    #[test]
    fn setext_underline_not_treated_as_hr() {
        let src = "Title\n---\n\ntext";
        let out = format(src);
        assert!(out.contains("Title\n---"), "{out}");
    }

    #[test]
    fn thematic_break_normalized() {
        let src = "a\n\n* * *\n\nb";
        let out = format(src);
        assert!(out.contains("a\n\n---\n\nb"), "{out}");
    }

    #[test]
    fn empty_input() {
        assert_eq!(format(""), "");
        assert_eq!(format("\n\n"), "");
    }
}
