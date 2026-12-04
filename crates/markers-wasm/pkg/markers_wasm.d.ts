/* tslint:disable */
/* eslint-disable */

/**
 * Formats a Markdown document, returning the formatted text. Frontmatter
 * is preserved verbatim — unlike render/lint this does not strip it.
 */
export function format_markdown(text: string): string;

/**
 * Lints a Markdown document, returning a JSON array of issues. Frontmatter
 * is stripped first so `---` fences never trigger rules.
 */
export function lint_markdown(text: string): string;

/**
 * Renders a Markdown document to HTML plus its outline and link edges.
 * `source` is the page's content-root-relative path (used for link
 * resolution context and edge reporting); pass the file name when unknown.
 * Links are not rewritten — `resolver` is `None`, matching single-file
 * preview semantics.
 */
export function render_markdown(source: string, text: string): string;

export type InitInput =
  RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
  readonly memory: WebAssembly.Memory;
  readonly format_markdown: (a: number, b: number) => [number, number];
  readonly lint_markdown: (
    a: number,
    b: number
  ) => [number, number, number, number];
  readonly render_markdown: (
    a: number,
    b: number,
    c: number,
    d: number
  ) => [number, number, number, number];
  readonly __wbindgen_externrefs: WebAssembly.Table;
  readonly __wbindgen_malloc: (a: number, b: number) => number;
  readonly __wbindgen_realloc: (
    a: number,
    b: number,
    c: number,
    d: number
  ) => number;
  readonly __wbindgen_free: (a: number, b: number, c: number) => void;
  readonly __externref_table_dealloc: (a: number) => void;
  readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(
  module: { module: SyncInitInput } | SyncInitInput
): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init(
  module_or_path?:
    | { module_or_path: InitInput | Promise<InitInput> }
    | InitInput
    | Promise<InitInput>
): Promise<InitOutput>;
