// Bundle the extension to a single CJS file and copy the wasm binary plus
// the open-md md.css stylesheet next to it — the extension host has no
// bundler at runtime.

import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.resolve(root, '../../../..');
const wasm = path.join(repo, 'crates/open-md-wasm/pkg/open_md_wasm_bg.wasm');
const mdCss = path.join(repo, 'crates/open-md-theme/assets/md.css');

// open_md_wasm.js (wasm-bindgen glue) references import.meta.url, which does
// not exist in the CJS bundle. Point it at the bundle file itself so the
// default init() resolves open_md_wasm_bg.wasm sitting next to
// dist/extension.js.
const shimImportMeta = {
  name: 'shim-import-meta',
  setup(b) {
    b.onLoad(
      { filter: /open-md-wasm[/\\]pkg[/\\]open_md_wasm\.js$/ },
      async (args) => {
        const contents = await readFileSync(args.path, 'utf8');
        return {
          contents: contents.replaceAll(
            'import.meta.url',
            'require("node:url").pathToFileURL(__filename).href'
          ),
          loader: 'js',
        };
      }
    );
  },
};

mkdirSync(path.join(root, 'dist'), { recursive: true });

await build({
  entryPoints: [path.join(root, 'src/extension.ts')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  external: ['vscode'],
  plugins: [shimImportMeta],
  outfile: path.join(root, 'dist/extension.js'),
  sourcemap: true,
  logLevel: 'warning',
});

copyFileSync(wasm, path.join(root, 'dist/open_md_wasm_bg.wasm'));
copyFileSync(mdCss, path.join(root, 'dist/md.css'));
console.log('built dist/extension.js + open_md_wasm_bg.wasm + md.css');
