import type { Metadata } from 'next';
import type { FC } from 'react';
import { LiteMarkdownApp } from '@/components/editors/md/organisms/LiteMarkdownApp';

export const metadata: Metadata = {
  title: 'Lite Markdown editor',
  description:
    'A lightweight Markdown editor with live preview, running entirely in the browser.',
  alternates: { canonical: '/editors/lite/' },
};

const LiteEditorPage: FC = () => (
  <div className="bg-base-100 fixed inset-0 z-50 flex flex-col">
    <LiteMarkdownApp />
  </div>
);

export default LiteEditorPage;
