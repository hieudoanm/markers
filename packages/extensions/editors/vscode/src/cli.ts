// Site commands: thin wrappers over the `open-md` CLI (build, graph,
// serve). The binary path is configurable; commands run at the workspace
// root with the configured content/output dirs.

import * as vscode from 'vscode';
import { spawn } from 'node:child_process';

const config = (key: string): string =>
  vscode.workspace.getConfiguration('open-md').get<string>(key, '');

const cliPath = (): string => config('cliPath') || 'open-md';

const workspaceRoot = (): string | undefined =>
  vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

/** Runs `open-md <args>` in the workspace root; reports output. */
const runOpenMD = (args: string[]): Promise<number> =>
  new Promise((resolve) => {
    const root = workspaceRoot();
    if (!root) {
      vscode.window.showWarningMessage('open-md: no workspace folder open');
      resolve(1);
      return;
    }
    const proc = spawn(cliPath(), args, { cwd: root });
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.stderr.on('data', (d) => (out += d));
    proc.on('error', (e) => {
      vscode.window.showErrorMessage(
        `open-md: failed to run "${cliPath()}": ${e.message} — install it or set openmd.cliPath`
      );
      resolve(1);
    });
    proc.on('close', (code) => {
      const tail = out.trim().split('\n').slice(-3).join('\n');
      if (code === 0) {
        vscode.window.showInformationMessage(
          `open-md ${args[0]}: ${tail || 'done'}`
        );
      } else {
        vscode.window.showErrorMessage(`open-md ${args[0]} failed:\n${tail}`);
      }
      resolve(code ?? 1);
    });
  });

const buildArgs = (): string[] => {
  const content = config('contentDir') || 'docs';
  const output = config('outputDir') || 'dist';
  return ['build', content, '-o', output];
};

export const registerSiteCommands = (
  context: vscode.ExtensionContext
): void => {
  context.subscriptions.push(
    vscode.commands.registerCommand('openmd.buildSite', () =>
      runOpenMD(buildArgs())
    ),
    vscode.commands.registerCommand('openmd.buildGraph', () => {
      const content = config('contentDir') || 'docs';
      return runOpenMD(['graph', content]);
    }),
    vscode.commands.registerCommand('openmd.serveSite', () => {
      const port = vscode.workspace
        .getConfiguration('open-md')
        .get<number>('servePort', 8080);
      const content = config('contentDir') || 'docs';
      const output = config('outputDir') || 'dist';
      const root = workspaceRoot();
      if (!root) {
        vscode.window.showWarningMessage('open-md: no workspace folder open');
        return;
      }
      // `open-md serve <content> -o <output> -p <port>` — long-running.
      const proc = spawn(
        cliPath(),
        ['serve', content, '-o', output, '-p', String(port)],
        { cwd: root }
      );
      proc.on('error', (e) =>
        vscode.window.showErrorMessage(
          `open-md: failed to run "${cliPath()}": ${e.message}`
        )
      );
      vscode.window.showInformationMessage(
        `open-md: serving on http://localhost:${port}`
      );
      void vscode.env.openExternal(
        vscode.Uri.parse(`http://localhost:${port}`)
      );
      context.subscriptions.push({ dispose: () => proc.kill() });
    })
  );
};
