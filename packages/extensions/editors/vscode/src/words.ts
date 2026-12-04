// Word count: a status-bar item for Markdown documents, replacing
// ms-vscode.wordcount. Counts words in the rendered text — fenced code,
// inline code and HTML comments are excluded.

import * as vscode from 'vscode';

const countWords = (text: string): number => {
  const stripped = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const words = stripped.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return words ? words.length : 0;
};

export const registerWordCount = (context: vscode.ExtensionContext): void => {
  const item = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  item.command = 'markers.wordCountDetails';
  context.subscriptions.push(item);

  const update = (doc?: vscode.TextDocument): void => {
    const d = doc ?? vscode.window.activeTextEditor?.document;
    if (!d || d.languageId !== 'markdown') {
      item.hide();
      return;
    }
    const words = countWords(d.getText());
    const chars = d.getText().length;
    item.text = `$(book) ${words.toLocaleString()} words`;
    item.tooltip = `${words.toLocaleString()} words · ${chars.toLocaleString()} characters · ${d.lineCount} lines`;
    item.show();
  };

  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor((e) => update(e?.document)),
    vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document === vscode.window.activeTextEditor?.document)
        update(e.document);
    }),
    vscode.commands.registerCommand('markers.wordCountDetails', () => {
      const d = vscode.window.activeTextEditor?.document;
      if (!d) return;
      const text = d.getText();
      const words = countWords(text);
      void vscode.window.showInformationMessage(
        `markers: ${words.toLocaleString()} words, ${text.length.toLocaleString()} characters, ${d.lineCount} lines`
      );
    })
  );
  update();
};
