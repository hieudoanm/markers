import type { Metadata } from 'next';
import Link from 'next/link';
import type { FC } from 'react';
import type { IconType } from 'react-icons';
import { PiFileMd, PiMarkdownLogo, PiNotePencil } from 'react-icons/pi';

export const metadata: Metadata = {
  title: 'Editors',
  description:
    'Markdown editors that run entirely in the browser — a lightweight live-preview editor and a full note-taking workspace.',
  alternates: { canonical: '/editors/' },
};

interface EditorCard {
  href: string;
  title: string;
  tagline: string;
  description: string;
  points: string[];
  icon: IconType;
  cta: string;
}

const EDITORS: EditorCard[] = [
  {
    href: '/editors/lite/',
    title: 'Lite editor',
    tagline: 'Write, preview, done',
    description:
      'A single-file Markdown editor with a live rendered preview. Everything stays in this tab — no account, no upload.',
    points: [
      'CodeMirror editor with Markdown syntax highlighting',
      'Live preview rendered by the same engine as markers sites',
      'Works offline once loaded',
    ],
    icon: PiFileMd,
    cta: 'Open lite editor',
  },
  {
    href: '/editors/full/',
    title: 'Full editor',
    tagline: 'A Markdown workspace',
    description:
      'A multi-note Markdown workspace with a file sidebar, outline, wikilink graph, import/export and word counter — all stored locally in your browser.',
    points: [
      'Multiple notes with full-text search, stored in localStorage',
      'Wikilinks [[like this]] with a notes graph view',
      'Export to Markdown, HTML or PDF; convert between text formats',
    ],
    icon: PiNotePencil,
    cta: 'Open full editor',
  },
];

const EditorsIndex: FC = () => (
  <main>
    <section className="py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="bg-primary/10 text-primary mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
            <PiMarkdownLogo className="h-6 w-6" />
          </div>
          <h1 className="m-0 text-4xl leading-tight tracking-normal text-balance">
            Markdown editors
          </h1>
          <p className="text-base-content/60 mt-3 text-lg">
            Two editors that run entirely in your browser — pick the one that
            fits the job.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {EDITORS.map((editor) => (
            <div
              key={editor.href}
              className="card border-base-300 bg-base-100 flex flex-col border p-6">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 text-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-lg">
                  <editor.icon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base-content m-0 text-lg leading-tight">
                    {editor.title}
                  </h2>
                  <p className="text-primary text-sm font-semibold">
                    {editor.tagline}
                  </p>
                </div>
              </div>
              <p className="text-base-content/60 mt-3 text-sm">
                {editor.description}
              </p>
              <ul className="text-base-content/70 mt-3 flex-1 list-disc space-y-1 pl-5 text-sm">
                {editor.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link
                href={editor.href}
                className="btn btn-primary btn-sm mt-5 self-start">
                {editor.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  </main>
);

export default EditorsIndex;
