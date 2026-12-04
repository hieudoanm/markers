// Format: registers a DocumentFormattingEditProvider so "Format Document"
// works, and auto-formats Markdown on save via onWillSaveTextDocument —
// gated by the markers.formatOnSave setting (default on).

import * as vscode from 'vscode';
import { formatMarkdown } from './wasm';

const isMarkdown = (doc: vscode.TextDocument): boolean =>
  doc.languageId === 'markdown';

const formatOnSave = (): boolean =>
  vscode.workspace
    .getConfiguration('markers')
    .get<boolean>('formatOnSave', true);

/** Whole-document edit replacing the text with its formatted version. */
const formatEdit = (doc: vscode.TextDocument): vscode.TextEdit | undefined => {
  const formatted = formatMarkdown(doc.getText());
  if (formatted === doc.getText()) return undefined;
  const last = doc.lineAt(doc.lineCount - 1);
  const range = new vscode.Range(new vscode.Position(0, 0), last.range.end);
  return vscode.TextEdit.replace(range, formatted);
};

class MarkdownFormatter implements vscode.DocumentFormattingEditProvider {
  provideDocumentFormattingEdits(doc: vscode.TextDocument): vscode.TextEdit[] {
    const edit = formatEdit(doc);
    return edit ? [edit] : [];
  }
}

export const registerFormat = (context: vscode.ExtensionContext): void => {
  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider(
      { language: 'markdown', scheme: 'file' },
      new MarkdownFormatter()
    ),
    vscode.languages.registerDocumentFormattingEditProvider(
      { language: 'markdown', scheme: 'untitled' },
      new MarkdownFormatter()
    ),
    vscode.workspace.onWillSaveTextDocument((e) => {
      if (!formatOnSave() || !isMarkdown(e.document)) return;
      try {
        const edit = formatEdit(e.document);
        if (edit) e.waitUntil(Promise.resolve([edit]));
      } catch {
        // A formatter failure must never block saving.
      }
    })
  );
};
