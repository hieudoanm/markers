//! Markdown lint: a deterministic, line-oriented rule set in the spirit of
//! markdownlint, tuned for the markers dialect (GFM tables, task lists,
//! alerts, fenced code). Rules are reported as `LintIssue`s with stable
//! `MD###` ids so editors can map them to diagnostics.
//!
//! Scope is intentionally line-level: inline style rules (emphasis spacing,
//! table column style) are left to dedicated linters. Fenced code blocks
//! suppress the rules that would false-positive inside them (hard tabs,
//! trailing spaces, blank-line checks); the fence lines themselves are still
//! checked. Lists inside blockquotes and setext headings are out of scope.

/// One lint finding. `line`/`column` are 1-based; `rule` is a stable
/// markdownlint-compatible id.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct LintIssue {
    pub line: usize,
    pub column: usize,
    pub rule: &'static str,
    pub message: String,
}

/// Lints a Markdown document body (frontmatter already stripped).
pub fn lint(body: &str) -> Vec<LintIssue> {
    let lines: Vec<&str> = body.lines().collect();
    let mut issues = Vec::new();
    let mut in_fence = false;
    let mut fence_marker = '`';
    let mut fence_len = 0usize;
    let mut blank_run = 0usize;
    let mut in_list = false;
    let mut list_end = 0usize;

    for (i, line) in lines.iter().enumerate() {
        let n = i + 1;
        let trimmed = line.trim();
        let indent = line.len() - line.trim_start().len();

        // Fence tracking (``` or ~~~, up to 3 leading spaces).
        if let Some((marker, len, info)) = fence_run(line) {
            if !in_fence {
                in_fence = true;
                fence_marker = marker;
                fence_len = len;
                // MD040: opening fence must name a language.
                if info.is_empty() {
                    issues.push(issue(
                        n,
                        indent + len + 1,
                        "MD040",
                        "Fenced code blocks should have a language specified",
                    ));
                }
                // Indented fences usually live inside lists — skip the
                // surrounding-blank check there to avoid false positives.
                // MD031 wants blanks around the *block*: before the opening
                // fence and after the closing one, never inside it.
                if indent == 0 && i > 0 && !lines[i - 1].trim().is_empty() {
                    issues.push(issue(
                        n,
                        1,
                        "MD031",
                        "fenced code blocks should be surrounded by blank lines",
                    ));
                }
            } else if marker == fence_marker && len >= fence_len && info.is_empty() {
                in_fence = false;
                if indent == 0 && i + 1 < lines.len() && !lines[i + 1].trim().is_empty() {
                    issues.push(issue(
                        n,
                        1,
                        "MD031",
                        "fenced code blocks should be surrounded by blank lines",
                    ));
                }
            }
        }

        let on_fence_line = fence_run(line).is_some();
        if !in_fence || on_fence_line {
            check_line_rules(line, n, &mut issues);
            check_atx(line, i, n, &lines, &mut issues);
        }

        // MD010: hard tabs outside fenced code.
        if !in_fence && line.contains('\t') {
            let col = line
                .find('\t')
                .map(|b| line[..b].chars().count() + 1)
                .unwrap_or(1);
            issues.push(issue(
                n,
                col,
                "MD010",
                "Hard tabs are not allowed; use spaces for indentation",
            ));
        }

        // MD012: multiple consecutive blank lines (blank lines inside fenced
        // code are content, not spacing violations).
        if trimmed.is_empty() {
            if !in_fence {
                blank_run += 1;
                if blank_run > 1 {
                    issues.push(issue(n, 1, "MD012", "Multiple consecutive blank lines"));
                }
            }
        } else {
            blank_run = 0;
        }

        // MD032: lists must be surrounded by blank lines. A list block is a
        // run of list markers plus indented continuation lines; blank lines
        // end the block so loose lists never false-positive.
        let listish = is_list_line(line);
        let continuation = in_list && !trimmed.is_empty() && line.starts_with(' ');
        if listish {
            if !in_list {
                in_list = true;
                if i > 0 && !lines[i - 1].trim().is_empty() {
                    issues.push(issue(
                        n,
                        indent + 1,
                        "MD032",
                        "Lists should be surrounded by blank lines",
                    ));
                }
            }
            list_end = i;
        } else if continuation {
            list_end = i;
        } else if in_list {
            if !trimmed.is_empty() {
                issues.push(issue(
                    list_end + 1,
                    1,
                    "MD032",
                    "Lists should be surrounded by blank lines",
                ));
            }
            in_list = false;
        }
    }

    // MD047: file must end with a single newline.
    if !body.is_empty() {
        let trailing_nl = body.len() - body.trim_end_matches('\n').len();
        if !body.ends_with('\n') || trailing_nl > 1 {
            let last = lines.len().max(1);
            issues.push(issue(
                last,
                1,
                "MD047",
                "Files should end with a single newline",
            ));
        }
    }

    issues.sort_by_key(|i| (i.line, i.column, i.rule));
    issues.dedup();
    issues
}

fn issue(line: usize, column: usize, rule: &'static str, message: &str) -> LintIssue {
    LintIssue {
        line,
        column: column.max(1),
        rule,
        message: message.to_string(),
    }
}

/// MD009: trailing spaces — more than two (two is a hard break).
fn check_line_rules(line: &str, n: usize, issues: &mut Vec<LintIssue>) {
    let trailing = line.len() - line.trim_end_matches([' ', '\t']).len();
    if trailing > 2 {
        let first = line.trim_end_matches([' ', '\t']).chars().count() + 1;
        issues.push(issue(
            n,
            first,
            "MD009",
            "Trailing spaces (use two for a hard break, none otherwise)",
        ));
    }
}

/// ATX heading checks: MD018/MD019 spacing, MD022 blank surroundings,
/// MD026 trailing punctuation.
fn check_atx(line: &str, idx: usize, n: usize, lines: &[&str], issues: &mut Vec<LintIssue>) {
    let Some((hashes, indent)) = atx_marker(line) else {
        return;
    };
    let rest = &line[indent + hashes..];
    if rest.is_empty() {
        return;
    }
    if !rest.starts_with(' ') && !rest.starts_with('\t') {
        // `#tag` — not a heading to the parser, but still a spacing error.
        let col = line[..indent + hashes].chars().count() + 1;
        issues.push(issue(
            n,
            col,
            "MD018",
            "Atx-style heading is missing a space after the opening #",
        ));
        return;
    }
    let spaces = rest.len() - rest.trim_start_matches(' ').len();
    if spaces > 1 {
        let col = line[..indent + hashes].chars().count() + 2;
        issues.push(issue(
            n,
            col,
            "MD019",
            "Multiple spaces after atx-style heading marker",
        ));
    }
    if indent == 0 {
        check_surroundings(lines, idx, n, "MD022", "headings", issues);
        let text = heading_text(line);
        if text.ends_with([',', '.', ';', ':', '!', '?']) {
            issues.push(issue(
                n,
                line.chars().count(),
                "MD026",
                "Trailing punctuation in heading",
            ));
        }
    }
}

/// Detects `#`…`######` after up to 3 leading spaces. Returns
/// (hash_count, byte indent of first `#`). `#######` is not a heading.
fn atx_marker(line: &str) -> Option<(usize, usize)> {
    let indent = line.len() - line.trim_start_matches(' ').len();
    if indent > 3 {
        return None;
    }
    let t = &line[indent..];
    let hashes = t.bytes().take_while(|b| *b == b'#').count();
    (1..=6).contains(&hashes).then_some((hashes, indent))
}

/// Heading text with leading marker, trailing `#` closing sequence and
/// surrounding whitespace stripped (for MD026).
fn heading_text(line: &str) -> String {
    let t = line.trim().trim_start_matches('#').trim();
    let end = t.trim_end();
    if let Some(pos) = end.rfind('#') {
        let (before, hashes) = end.split_at(pos);
        if before.ends_with(' ') && hashes.chars().all(|c| c == '#') {
            return before.trim_end().to_string();
        }
    }
    end.to_string()
}

/// A fence line is ``` or ~~~ (3+ chars) with up to 3 leading spaces.
/// Returns (marker char, run length, info string) — info is the text after
/// the opening run (language etc.), empty for bare/closing fences.
fn fence_run(line: &str) -> Option<(char, usize, String)> {
    let t = line.trim_start_matches(' ');
    if line.len() - t.len() > 3 {
        return None;
    }
    let marker = t.chars().next()?;
    if marker != '`' && marker != '~' {
        return None;
    }
    let len = t.chars().take_while(|c| *c == marker).count();
    if len < 3 {
        return None;
    }
    let info = t[len..].trim().to_string();
    Some((marker, len, info))
}

/// MD022/MD031 boundary check: the line at `idx` must be preceded and
/// followed by a blank line or document edge.
fn check_surroundings(
    lines: &[&str],
    idx: usize,
    n: usize,
    rule: &'static str,
    what: &str,
    issues: &mut Vec<LintIssue>,
) {
    let msg = format!("{what} should be surrounded by blank lines");
    if idx > 0 && !lines[idx - 1].trim().is_empty() {
        issues.push(issue(n, 1, rule, &msg));
    }
    if idx + 1 < lines.len() && !lines[idx + 1].trim().is_empty() {
        issues.push(issue(n, 1, rule, &msg));
    }
}

/// Bullet (`-`, `*`, `+`), ordered (`1.`/`1)`), or task (`- [ ]`) marker
/// after any indentation.
fn is_list_line(line: &str) -> bool {
    let t = line.trim_start();
    let bytes = t.as_bytes();
    match bytes.first() {
        Some(b'-' | b'*' | b'+') => matches!(bytes.get(1), Some(b' ' | b'[')),
        Some(b'0'..=b'9') => {
            let digits = bytes.iter().take_while(|b| b.is_ascii_digit()).count();
            matches!(bytes.get(digits), Some(b'.' | b')')) && bytes.get(digits + 1) == Some(&b' ')
        }
        _ => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn rules(body: &str) -> Vec<&'static str> {
        lint(body).into_iter().map(|i| i.rule).collect()
    }

    #[test]
    fn clean_document_has_no_issues() {
        let doc = "# Title\n\nSome text.\n\n- item one\n- item two\n\n```rust\nfn main() {}\n```\n";
        assert!(lint(doc).is_empty(), "{:?}", lint(doc));
    }

    #[test]
    fn flags_trailing_spaces_beyond_hard_break() {
        assert!(rules("text   \n").contains(&"MD009"));
        assert!(!rules("text  \n").contains(&"MD009")); // hard break allowed
    }

    #[test]
    fn flags_hard_tabs_outside_code() {
        assert!(rules("\tindented\n").contains(&"MD010"));
        assert!(!rules("```\n\ttab inside code\n```\n").contains(&"MD010"));
    }

    #[test]
    fn flags_multiple_blank_lines() {
        assert!(rules("a\n\n\nb\n").contains(&"MD012"));
        assert!(!rules("```\n\n\n```\n").contains(&"MD012")); // blanks in code are content
    }

    #[test]
    fn flags_heading_spacing() {
        assert!(rules("#NoSpace\n\n").contains(&"MD018"));
        assert!(rules("#  Two spaces\n\n").contains(&"MD019"));
        assert!(!rules("# One space\n\n").contains(&"MD018"));
        assert!(!rules("# One space\n\n").contains(&"MD019"));
        assert!(!rules("####### not a heading\n\n").contains(&"MD018"));
    }

    #[test]
    fn flags_heading_without_blank_lines() {
        assert!(rules("text\n## Head\nmore\n").contains(&"MD022"));
        assert!(!rules("text\n\n## Head\n\nmore\n").contains(&"MD022"));
    }

    #[test]
    fn flags_trailing_punctuation_in_heading() {
        assert!(rules("## Heading.\n\n").contains(&"MD026"));
        assert!(!rules("## Heading\n\n").contains(&"MD026"));
        assert!(!rules("## C#\n\n").contains(&"MD026")); // '#' is content, not closing seq
    }

    #[test]
    fn flags_fence_without_language() {
        assert!(rules("```\ncode\n```\n").contains(&"MD040"));
        assert!(!rules("```rust\ncode\n```\n").contains(&"MD040"));
        assert!(rules("text\n```rust\ncode\n```\n").contains(&"MD031"));
    }

    #[test]
    fn flags_list_without_surrounding_blanks() {
        assert!(rules("text\n- item\n").contains(&"MD032"));
        assert!(rules("- item\ntext\n").contains(&"MD032"));
        assert!(!rules("text\n\n- item\n\nmore\n").contains(&"MD032"));
        assert!(!rules("- a\n\n- b\n").contains(&"MD032")); // loose list: blanks are fine
    }

    #[test]
    fn flags_missing_final_newline() {
        assert!(rules("no newline").contains(&"MD047"));
        assert!(!rules("newline\n").contains(&"MD047"));
        assert!(rules("trailing blanks\n\n\n").contains(&"MD047"));
    }

    #[test]
    fn issue_positions_are_one_based() {
        let issues = lint("bad   \n");
        let md009 = issues.iter().find(|i| i.rule == "MD009").unwrap();
        assert_eq!(md009.line, 1);
        assert!(md009.column >= 1);
    }
}
