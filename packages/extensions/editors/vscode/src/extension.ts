// open-md — VS Code extension entry point. Wires the markdown features
// (preview, TOC, edit toggles, lint, word count) and the site commands
// that shell out to the `open-md` CLI.

import * as vscode from 'vscode';
import { registerEditCommands } from './edit';
import { registerFormat } from './format';
import { registerLint } from './lint';
import { registerSiteCommands } from './cli';
import { refreshAll, scheduleRefresh, showPreview } from './preview';
import { insertToc } from './toc';
import { registerWordCount } from './words';

const isMarkdown = (doc: vscode.TextDocument): boolean =>
  doc.languageId === 'markdown';

export const activate = (context: vscode.ExtensionContext): void => {
  registerEditCommands(context);
  registerFormat(context);
  registerLint(context);
  registerSiteCommands(context);
  registerWordCount(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('openmd.preview', () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor || !isMarkdown(editor.document)) {
        vscode.window.showWarningMessage('open-md: open a Markdown file first');
        return;
      }
      showPreview(editor.document);
    }),
    vscode.commands.registerCommand('openmd.insertToc', insertToc),
    vscode.commands.registerCommand('openmd.refreshPreview', refreshAll),
    vscode.workspace.onDidChangeTextDocument((e) => {
      if (isMarkdown(e.document)) scheduleRefresh(e.document);
    }),
    vscode.workspace.onDidSaveTextDocument((doc) => {
      if (isMarkdown(doc)) scheduleRefresh(doc);
    }),
    vscode.window.onDidChangeActiveColorTheme(refreshAll)
  );
};

export const deactivate = (): void => {};
