//! Integration tests for the `markers` binary.
//!
//! Uses `CARGO_BIN_EXE_markers` so cargo builds the binary once and hands
//! tests its path — no extra dev-dependencies needed.

use std::path::{Path, PathBuf};
use std::process::{Command, Output};

fn markers() -> Command {
    Command::new(env!("CARGO_BIN_EXE_markers"))
}

fn run(args: &[&str]) -> Output {
    markers()
        .args(args)
        .output()
        .expect("failed to run markers binary")
}

fn stdout(output: &Output) -> String {
    String::from_utf8_lossy(&output.stdout).into_owned()
}

fn stderr(output: &Output) -> String {
    String::from_utf8_lossy(&output.stderr).into_owned()
}

/// Unique scratch dir per test; removed on drop.
struct TempDir(PathBuf);

impl TempDir {
    fn new(name: &str) -> Self {
        let path = std::env::temp_dir().join(format!("markers-cli-{name}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&path);
        std::fs::create_dir_all(&path).expect("create temp dir");
        Self(path)
    }

    fn path(&self) -> &Path {
        &self.0
    }
}

impl Drop for TempDir {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

#[test]
fn help_lists_subcommands() {
    let output = run(&["--help"]);
    assert!(output.status.success(), "{}", stderr(&output));
    let out = stdout(&output);
    for cmd in ["build", "init", "graph", "serve"] {
        assert!(out.contains(cmd), "--help missing {cmd}:\n{out}");
    }
}

#[test]
fn version_prints_version() {
    let output = run(&["--version"]);
    assert!(output.status.success(), "{}", stderr(&output));
    assert!(stdout(&output).starts_with("markers "));
}

#[test]
fn init_then_build_produces_site() {
    let tmp = TempDir::new("init-build");
    let dir = tmp.path().to_str().unwrap().to_string();

    let output = run(&["init", &dir]);
    assert!(output.status.success(), "{}", stderr(&output));
    assert!(tmp.path().join("docs/index.md").exists());

    let docs = tmp.path().join("docs");
    let dist = tmp.path().join("dist");
    let output = run(&[
        "build",
        docs.to_str().unwrap(),
        "-o",
        dist.to_str().unwrap(),
    ]);
    assert!(output.status.success(), "{}", stderr(&output));
    assert!(
        dist.join("index.html").exists(),
        "expected dist/index.html after build"
    );
}
