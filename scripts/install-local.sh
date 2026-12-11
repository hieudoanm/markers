#!/usr/bin/env bash
# Install markers from a local clone.
#
#   git clone https://github.com/hieudoanm/markers
#   cd markers && ./scripts/install-local.sh            # CLI (default)
#   ./scripts/install-local.sh --vscode                # VS Code extension
#   ./scripts/install-local.sh --zed                   # Zed extension
#   ./scripts/install-local.sh --jetbrains             # JetBrains plugin
#
# Requires a Rust toolchain (https://rustup.rs); editor modes also need
# pnpm, make, or a JDK respectively. Override the CLI install prefix with
# PREFIX=/usr/local ./scripts/install-local.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VSCODE_DIR="$ROOT/packages/extensions/editors/vscode"
ZED_DIR="$ROOT/packages/extensions/editors/zed"
JETBRAINS_DIR="$ROOT/packages/extensions/editors/jetbrains"

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31merror:\033[0m %s\n' "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
Usage: install-local.sh [--cli|--vscode|--zed|--jetbrains] [DEST]

  --cli        Build markers + markers-mcp and install into $PREFIX/bin
               (default; PREFIX defaults to ~/.local)
  --vscode     Build the VS Code extension and install
               extension-vscode-markers.vsix via the 'code' CLI
  --zed        Build the Zed extension (wasm32-wasip2) and point you at
               the source dir (Install Dev Extension — markers-* are
               path dependencies)
  --jetbrains  Build the JetBrains plugin zip (./gradlew buildPlugin)

DEST is the download directory for --vscode and --jetbrains
(default ~/Downloads); ignored for --cli and --zed.
EOF
  exit "${1:-0}"
}

MODE=cli
DEST=""
for arg in "$@"; do
  case "$arg" in
    --cli)        MODE=cli ;;
    --vscode)     MODE=vscode ;;
    --zed)        MODE=zed ;;
    --jetbrains)  MODE=jetbrains ;;
    -h|--help)    usage 0 ;;
    --*)          die "Unknown flag: $arg" ;;
    *)            [ -z "$DEST" ] && DEST="$arg" || die "Unexpected argument: $arg" ;;
  esac
done

# --- CLI -------------------------------------------------------------------
install_cli() {
  local prefix="${PREFIX:-$HOME/.local}"
  local bin_dir="$prefix/bin"

  command -v cargo >/dev/null 2>&1 ||
    die "cargo not found. Install Rust first: https://rustup.rs"

  mkdir -p "$bin_dir"

  log "Building markers (release)"
  cargo build --release --manifest-path "$ROOT/Cargo.toml" -p markers-cli -p markers-mcp

  for bin in markers markers-mcp; do
    local src="$ROOT/target/release/$bin"
    [ -x "$src" ] || die "expected binary $src not found"
    install -m 0755 "$src" "$bin_dir/$bin"
    log "installed $bin_dir/$bin"
  done

  case ":$PATH:" in
    *":$bin_dir:"*) ;;
    *) log "note: $bin_dir is not on your PATH — add: export PATH=\"$bin_dir:\$PATH\"" ;;
  esac

  log "done: $("$bin_dir/markers" --version 2>/dev/null || echo markers)"
}

# --- VS Code (.vsix) --------------------------------------------------------
install_vscode() {
  command -v pnpm >/dev/null 2>&1 || die "pnpm not found; install pnpm 12+"
  log "Building VS Code extension (wasm + vsix)"
  rm -rf "$VSCODE_DIR/dist" "$VSCODE_DIR/build"
  (cd "$VSCODE_DIR" && pnpm build:wasm && pnpm package)
  local vsix="$VSCODE_DIR/build/extension-vscode-markers.vsix"
  [ -f "$vsix" ] || die "Expected $vsix after pnpm package"

  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir"

  if command -v code >/dev/null 2>&1; then
    log "Installing extension: code --install-extension $vsix"
    if code --install-extension "$vsix"; then
      log "Installed markers-vscode"
    else
      log "code --install-extension failed; copied $dir/extension-vscode-markers.vsix"
      cp "$vsix" "$dir/extension-vscode-markers.vsix"
    fi
  else
    cp "$vsix" "$dir/extension-vscode-markers.vsix"
    log "Copied $dir/extension-vscode-markers.vsix"
    cat <<EOF

Next steps (VS Code):
  The 'code' CLI was not found. Install the extension manually:
  1. Open VS Code → Extensions view (Cmd+Shift+X)
  2. Click "…" → "Install from VSIX…"
  3. Pick: $dir/extension-vscode-markers.vsix
EOF
  fi
}

# --- Zed (source dir — markers-* are path dependencies) ----------------------
install_zed() {
  command -v cargo >/dev/null 2>&1 || die "cargo not found; install Rust from https://rustup.rs"
  command -v make >/dev/null 2>&1 || die "make not found"
  rustup target list --installed | grep -q wasm32-wasip2 \
    || die "wasm32-wasip2 target missing; run: rustup target add wasm32-wasip2"
  log "Building Zed extension (wasm32-wasip2)"
  rm -rf "$ZED_DIR/target"
  (cd "$ZED_DIR" && make build)
  [ -f "$ZED_DIR/extension.toml" ] || die "Expected $ZED_DIR/extension.toml"
  cat <<EOF

Next steps (Zed):
  1. Open the command palette → "zed: install extension"
  2. Choose "Install Dev Extension"
  3. Select: $ZED_DIR
  The extension links markers-markdown/markers-site by path, so it must
  build from this checkout. Then use /toc, /lint, /render or /format in
  the assistant panel.
EOF
}

# --- JetBrains (plugin zip) ---------------------------------------------------
install_jetbrains() {
  command -v java >/dev/null 2>&1 || die "java not found; install JDK 21+"
  log "Building JetBrains plugin (./gradlew buildPlugin)"
  rm -rf "$JETBRAINS_DIR/build"
  (cd "$JETBRAINS_DIR" && ./gradlew buildPlugin --console=plain)
  local zip
  zip="$(find "$JETBRAINS_DIR/build/distributions" -name '*.zip' | head -1)"
  [ -f "$zip" ] || die "Expected a plugin zip under $JETBRAINS_DIR/build/distributions"

  local dir="$DEST"
  [ -z "$dir" ] && dir="$HOME/Downloads"
  mkdir -p "$dir"
  cp "$zip" "$dir/extension-jetbrains-markers.zip"
  log "Copied $dir/extension-jetbrains-markers.zip"
  cat <<EOF

Next steps (JetBrains):
  1. Open Settings → Plugins → ⚙ → "Install Plugin from Disk…"
  2. Pick: $dir/extension-jetbrains-markers.zip
  The plugin shells out to the 'markers' CLI — install it too
  (./scripts/install-local.sh) or set the path in Settings → Tools → markers.
EOF
}

case "$MODE" in
  cli)        install_cli ;;
  vscode)     install_vscode ;;
  zed)        install_zed ;;
  jetbrains)  install_jetbrains ;;
esac
