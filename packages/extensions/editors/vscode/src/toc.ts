// Table of contents: builds a nested link list from the rendered outline
// and inserts (or replaces) a marked block in the document.

import * as vscode from 'vscode';
import { render } from './wasm';

const OPEN = '<!-- markers:toc -->';
const CLOSE = '<!-- /markers:toc -->';
const HEADING = '## Contents';

interface TocEntry {
  level: number;
  text: string;
  id: string;
}

/** Nested markdown list for the outline, indented two spaces per level. */
const tocMarkdown = (entries: TocEntry[]): string => {
  if (entries.length === 0) return '';
  const base = Math.min(...entries.map((e) => e.level));
  return entries
    .map(
      (e) =>
        `${'  '.repeat(Math.max(0, e.level - base))}- [${e.text}](#${e.id})`
    )
    .join('\n');
};

/** Byte offset just past a leading frontmatter block, or 0. */
const afterFrontmatter = (text: string): number => {
  if (!text.startsWith('---')) return 0;
  const close = text.indexOf('\n---', 3);
  if (close === -1) return 0;
  const eol = text.indexOf('\n', close + 4);
  return eol === -1 ? text.length : eol + 1;
};

/** Inserts or refreshes the markers TOC block in the active document. */
export const insertToc = async (): Promise<void> => {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('markers: open a Markdown file first');
    return;
  }
  const doc = editor.document;
  const source = vscode.workspace.asRelativePath(doc.uri);
  const { outline } = render(source, doc.getText());
  const list = tocMarkdown(outline);
  if (!list) {
    vscode.window.showInformationMessage(
      'markers: no headings found for a TOC'
    );
    return;
  }
  const block = `${OPEN}\n${HEADING}\n\n${list}\n${CLOSE}`;

  const text = doc.getText();
  const openIdx = text.indexOf(OPEN);
  const closeIdx = text.indexOf(CLOSE);
  await editor.edit((b) => {
    if (openIdx !== -1 && closeIdx !== -1 && closeIdx > openIdx) {
      const start = doc.positionAt(openIdx);
      const end = doc.positionAt(closeIdx + CLOSE.length);
      b.replace(new vscode.Range(start, end), block);
      return;
    }
    const at = doc.positionAt(afterFrontmatter(text));
    b.insert(at, `${block}\n\n`);
  });
};
