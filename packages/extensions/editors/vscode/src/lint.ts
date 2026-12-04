// Lint: runs markers-wasm lint_markdown on open/change and publishes the
// results as VS Code diagnostics — the markdownlint replacement.

import * as vscode from 'vscode';
import { lint } from './wasm';

const COLLECTION = 'markers';
let collection: vscode.DiagnosticCollection | undefined;

const severity = (s: string): vscode.DiagnosticSeverity =>
  s === 'error'
    ? vscode.DiagnosticSeverity.Error
    : s === 'information'
      ? vscode.DiagnosticSeverity.Information
      : vscode.DiagnosticSeverity.Warning;

const lintDocument = (doc: vscode.TextDocument): void => {
  if (!collection || doc.languageId !== 'markdown') return;
  const diagnostics = lint(doc.getText()).map((issue) => {
    const line = Math.min(issue.line, doc.lineCount) - 1;
    const pos = doc.lineAt(Math.max(0, line)).range.start;
    const d = new vscode.Diagnostic(
      new vscode.Range(
        pos,
        pos.translate(0, doc.lineAt(Math.max(0, line)).text.length)
      ),
      `${issue.rule}: ${issue.message}`,
      severity(issue.severity)
    );
    d.code = issue.rule;
    d.source = 'markers';
    return d;
  });
  collection.set(doc.uri, diagnostics);
};

export const registerLint = (context: vscode.ExtensionContext): void => {
  collection = vscode.languages.createDiagnosticCollection(COLLECTION);
  context.subscriptions.push(collection);

  const enabled = (): boolean =>
    vscode.workspace
      .getConfiguration('markers')
      .get<boolean>('lint.enabled', true);

  const refresh = (doc: vscode.TextDocument): void => {
    if (!enabled() || doc.languageId !== 'markdown') {
      collection?.delete(doc.uri);
      return;
    }
    lintDocument(doc);
  };

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(refresh),
    vscode.workspace.onDidChangeTextDocument((e) => refresh(e.document)),
    vscode.workspace.onDidCloseTextDocument((d) => collection?.delete(d.uri)),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('markers.lint')) {
        vscode.workspace.textDocuments.forEach(refresh);
      }
    })
  );
};
