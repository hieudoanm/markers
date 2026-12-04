// Editing commands in the spirit of Markdown All in One: wrap toggles for
// inline markers and line transforms for headings and lists. All operate on
// the active selection (or its covered lines) in one undoable edit.

import * as vscode from 'vscode';

const requireEditor = (): vscode.TextEditor | undefined => {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('markers: open a Markdown file first');
    return undefined;
  }
  return editor;
};

/** Wraps the selection in `marker`, or unwraps when already wrapped. */
const toggleWrap = (marker: string): void => {
  const editor = requireEditor();
  if (!editor) return;
  const sel = editor.selection;
  const doc = editor.document;
  const text = doc.getText(sel);

  if (sel.isEmpty) {
    const pos = sel.active;
    void editor
      .edit((b) => {
        b.insert(pos, marker + marker);
      })
      .then(() => {
        const middle = pos.with(undefined, pos.character + marker.length);
        editor.selection = new vscode.Selection(middle, middle);
      });
    return;
  }

  const wrapped =
    text.length >= marker.length * 2 &&
    text.startsWith(marker) &&
    text.endsWith(marker);
  void editor.edit((b) => {
    b.replace(
      sel,
      wrapped
        ? text.slice(marker.length, -marker.length)
        : marker + text + marker
    );
  });
};

/** Applies `transform` to every line the selection touches. */
const transformLines = async (
  transform: (line: string) => string
): Promise<void> => {
  const editor = requireEditor();
  if (!editor) return;
  const doc = editor.document;
  const { start, end } = editor.selection;
  const edits: { range: vscode.Range; text: string }[] = [];
  for (let i = start.line; i <= end.line; i++) {
    const line = doc.lineAt(i);
    const next = transform(line.text);
    if (next !== line.text) edits.push({ range: line.range, text: next });
  }
  if (edits.length > 0) {
    await editor.edit((b) => edits.forEach((e) => b.replace(e.range, e.text)));
  }
};

const HEADING_RE = /^(#{1,6})(\s+|$)/;
const BULLET_RE = /^(\s*)[-*+]\s+/;
const ORDERED_RE = /^(\s*)\d+[.)]\s+/;
const TASK_RE = /^(\s*)[-*+]\s+\[[ xX]\]\s+/;

/** Cycles each selected line through h1→h6→paragraph. */
const toggleHeading = (): Promise<void> => {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return Promise.resolve();
  const doc = editor.document;
  const { start, end } = editor.selection;
  // Base level from the first non-empty selected line (0 = paragraph).
  let current = 0;
  for (let i = start.line; i <= end.line; i++) {
    const m = doc.lineAt(i).text.match(HEADING_RE);
    if (m) {
      current = m[1].length;
      break;
    }
    if (doc.lineAt(i).text.trim() !== '') break;
  }
  const next = current === 6 ? 0 : current + 1;
  const marker = next === 0 ? '' : '#'.repeat(next) + ' ';
  return transformLines((line) => {
    if (line.trim() === '') return line;
    const stripped = line.replace(/^\s*#{1,6}\s*/, '');
    const indent = line.match(/^\s*/)?.[0] ?? '';
    return marker ? `${indent}${marker}${stripped}` : stripped;
  });
};

/** Toggles `- ` bullets off list lines, adds them otherwise. */
const toggleBulletList = (): Promise<void> =>
  transformLines((line) => {
    if (line.trim() === '') return line;
    const bullet = line.match(BULLET_RE);
    if (bullet) return `${bullet[1]}${line.slice(bullet[0].length)}`;
    const indent = line.match(/^\s*/)?.[0] ?? '';
    return `${indent}- ${line.trimStart()}`;
  });

/** Toggles `1. ` ordered items (all items get `1.` — renderers renumber). */
const toggleOrderedList = (): Promise<void> =>
  transformLines((line) => {
    if (line.trim() === '') return line;
    const ordered = line.match(ORDERED_RE);
    if (ordered) return `${ordered[1]}${line.slice(ordered[0].length)}`;
    if (BULLET_RE.test(line) || TASK_RE.test(line)) return line;
    const indent = line.match(/^\s*/)?.[0] ?? '';
    return `${indent}1. ${line.trimStart()}`;
  });

/** Toggles `- [ ] ` task items; plain bullets become tasks. */
const toggleTaskList = (): Promise<void> =>
  transformLines((line) => {
    if (line.trim() === '') return line;
    const task = line.match(TASK_RE);
    if (task) return `${task[1]}- ${line.slice(task[0].length)}`;
    const bullet = line.match(BULLET_RE);
    if (bullet) {
      const rest = line.slice(bullet[0].length);
      return `${bullet[1]}- [ ] ${rest}`;
    }
    const indent = line.match(/^\s*/)?.[0] ?? '';
    return `${indent}- [ ] ${line.trimStart()}`;
  });

export const registerEditCommands = (
  context: vscode.ExtensionContext
): void => {
  const reg = (name: string, fn: () => unknown): void => {
    context.subscriptions.push(vscode.commands.registerCommand(name, fn));
  };
  reg('markers.toggleBold', () => toggleWrap('**'));
  reg('markers.toggleItalic', () => toggleWrap('*'));
  reg('markers.toggleStrikethrough', () => toggleWrap('~~'));
  reg('markers.toggleInlineCode', () => toggleWrap('`'));
  reg('markers.toggleHeading', toggleHeading);
  reg('markers.toggleBulletList', toggleBulletList);
  reg('markers.toggleOrderedList', toggleOrderedList);
  reg('markers.toggleTaskList', toggleTaskList);
};
