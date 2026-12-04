// Site commands: thin wrappers over the `markers` CLI (build, graph,
// serve). The binary path is configurable; commands run at the workspace
// root with the configured content/output dirs.

import * as vscode from 'vscode';
import { spawn } from 'node:child_process';

const config = (key: string): string =>
  vscode.workspace.getConfiguration('markers').get<string>(key, '');

const cliPath = (): string => config('cliPath') || 'markers';

const workspaceRoot = (): string | undefined =>
  vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;

/** Runs `markers <args>` in the workspace root; reports output. */
const runMarkers = (args: string[]): Promise<number> =>
  new Promise((resolve) => {
    const root = workspaceRoot();
    if (!root) {
      vscode.window.showWarningMessage('markers: no workspace folder open');
      resolve(1);
      return;
    }
    const proc = spawn(cliPath(), args, { cwd: root });
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.stderr.on('data', (d) => (out += d));
    proc.on('error', (e) => {
      vscode.window.showErrorMessage(
        `markers: failed to run "${cliPath()}": ${e.message} — install it or set markers.cliPath`
      );
      resolve(1);
    });
    proc.on('close', (code) => {
      const tail = out.trim().split('\n').slice(-3).join('\n');
      if (code === 0) {
        vscode.window.showInformationMessage(
          `markers ${args[0]}: ${tail || 'done'}`
        );
      } else {
        vscode.window.showErrorMessage(`markers ${args[0]} failed:\n${tail}`);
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
    vscode.commands.registerCommand('markers.buildSite', () =>
      runMarkers(buildArgs())
    ),
    vscode.commands.registerCommand('markers.buildGraph', () => {
      const content = config('contentDir') || 'docs';
      return runMarkers(['graph', content]);
    }),
    vscode.commands.registerCommand('markers.serveSite', () => {
      const port = vscode.workspace
        .getConfiguration('markers')
        .get<number>('servePort', 8080);
      const content = config('contentDir') || 'docs';
      const output = config('outputDir') || 'dist';
      const root = workspaceRoot();
      if (!root) {
        vscode.window.showWarningMessage('markers: no workspace folder open');
        return;
      }
      // `markers serve <content> -o <output> -p <port>` — long-running.
      const proc = spawn(
        cliPath(),
        ['serve', content, '-o', output, '-p', String(port)],
        { cwd: root }
      );
      proc.on('error', (e) =>
        vscode.window.showErrorMessage(
          `markers: failed to run "${cliPath()}": ${e.message}`
        )
      );
      vscode.window.showInformationMessage(
        `markers: serving on http://localhost:${port}`
      );
      void vscode.env.openExternal(
        vscode.Uri.parse(`http://localhost:${port}`)
      );
      context.subscriptions.push({ dispose: () => proc.kill() });
    })
  );
};
