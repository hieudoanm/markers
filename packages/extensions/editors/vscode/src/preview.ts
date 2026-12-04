// Markdown preview: renders the active document through markers-wasm and
// shows it in a webview styled by the markers theme's md.css. The preview
// refreshes on edit (debounced) and follows the VS Code color theme.

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { render } from './wasm';

const DEBOUNCE_MS = 150;

interface PreviewEntry {
  panel: vscode.WebviewPanel;
  doc: vscode.TextDocument;
}

const previews = new Map<string, PreviewEntry>();
const timers = new Map<string, NodeJS.Timeout>();

const mdCss = (): string =>
  fs.readFileSync(path.join(__dirname, 'md.css'), 'utf8');

const isDark = (): boolean =>
  vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.Dark ||
  vscode.window.activeColorTheme.kind === vscode.ColorThemeKind.HighContrast;

const pageHtml = (doc: vscode.TextDocument): string => {
  const source = vscode.workspace.asRelativePath(doc.uri);
  const r = render(source, doc.getText());
  const title = r.fm_title ?? r.title;
  const heading = title
    ? `<h1 class="md-title" style="font-size:1.6em;margin:0 0 .5em">${escapeHtml(title)}</h1>`
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
<style>${mdCss()}</style>
<style>
  body { margin: 0; padding: 24px 32px; }
  .md { max-width: 72ch; margin: 0 auto; }
  a { cursor: pointer; }
</style>
</head>
<body>
<div class="md${isDark() ? ' md-dark' : ''}">
${heading}
${r.html}
</div>
<script>
  const vscode = acquireVsCodeApi();
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('#')) {
      e.preventDefault();
      const el = document.getElementById(decodeURIComponent(href.slice(1)));
      if (el) el.scrollIntoView();
    } else if (/\\.md(#.*)?$/i.test(href) || href.startsWith('./') || href.startsWith('../')) {
      e.preventDefault();
      vscode.postMessage({ type: 'open-link', href });
    }
  });
</script>
</body>
</html>`;
};

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const refresh = (entry: PreviewEntry): void => {
  const name = path.basename(entry.doc.uri.fsPath);
  entry.panel.title = `Preview: ${name}`;
  entry.panel.webview.html = pageHtml(entry.doc);
};

/** Opens (or focuses) the markers preview for the given document. */
export const showPreview = (doc: vscode.TextDocument): void => {
  const key = doc.uri.toString();
  const existing = previews.get(key);
  if (existing) {
    existing.panel.reveal();
    refresh(existing);
    return;
  }
  const panel = vscode.window.createWebviewPanel(
    'markers.preview',
    `Preview: ${path.basename(doc.uri.fsPath)}`,
    vscode.ViewColumn.Beside,
    { enableScripts: true }
  );
  const entry: PreviewEntry = { panel, doc };
  previews.set(key, entry);
  refresh(entry);
  panel.onDidDispose(() => previews.delete(key));
  panel.webview.onDidReceiveMessage((msg: { type?: string; href?: string }) => {
    if (msg.type === 'open-link' && msg.href) {
      openLinkedDoc(doc, msg.href);
    }
  });
};

/** Debounced re-render when the previewed document is edited. */
export const scheduleRefresh = (doc: vscode.TextDocument): void => {
  if (!previews.has(doc.uri.toString())) return;
  const key = doc.uri.toString();
  const prev = timers.get(key);
  if (prev) clearTimeout(prev);
  timers.set(
    key,
    setTimeout(() => {
      timers.delete(key);
      const entry = previews.get(key);
      if (entry) refresh(entry);
    }, DEBOUNCE_MS)
  );
};

/** Re-renders all open previews (theme flips, manual refresh). */
export const refreshAll = (): void => {
  for (const entry of previews.values()) refresh(entry);
};

/** Resolves a relative .md href against the previewed document. */
const openLinkedDoc = (from: vscode.TextDocument, href: string): void => {
  const target = href.split('#')[0];
  const resolved = vscode.Uri.joinPath(
    vscode.Uri.file(path.dirname(from.uri.fsPath)),
    target
  );
  vscode.workspace.openTextDocument(resolved).then(
    (d) => vscode.window.showTextDocument(d),
    () => vscode.window.showWarningMessage(`markers: cannot open ${target}`)
  );
};
