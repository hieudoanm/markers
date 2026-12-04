import type { Metadata } from 'next';
import type { FC } from 'react';
import { MarkdownApp } from '@/components/editors/md/organisms/MarkdownApp';

export const metadata: Metadata = {
  title: 'Full Markdown editor',
  description:
    'A full Markdown workspace — notes, outline, wikilink graph, import/export — running entirely in the browser.',
  alternates: { canonical: '/editors/full/' },
};

const FullEditorPage: FC = () => (
  <div className="bg-base-100 fixed inset-0 z-50 flex flex-col">
    <MarkdownApp />
  </div>
);

export default FullEditorPage;
