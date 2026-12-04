'use client';

import { MarkdownPreviewer } from '@/components/editors/md/organisms/MarkdownPreviewer';
import { CHEAT_SHEET } from '@/data/editors/md/cheat-sheet';
import { useCodeMirror } from '@/hooks/editors/md/useCodeMirror';
import { useMarkdownRender } from '@/hooks/editors/md/useMarkdownRender';
import type { Note } from '@/lib/editors/md/types';
import { FC, useCallback, useRef, useState } from 'react';

export const LiteMarkdownApp: FC = () => {
  const [note, setNote] = useState<Note>({
    id: 'lite',
    title: 'Lite',
    content: CHEAT_SHEET,
    createdAt: 0,
    updatedAt: 0,
  });

  const editorRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  const handleDocChange = useCallback((content: string): void => {
    setNote((prev) => ({ ...prev, content, updatedAt: Date.now() }));
  }, []);

  useCodeMirror({
    containerRef: editorRef,
    initialDoc: note.content,
    onChange: handleDocChange,
  });

  const { html, isRendering } = useMarkdownRender(note.content);

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-full min-h-0 flex-1">
        <section className="min-w-0 flex-1">
          <div
            ref={editorRef}
            className="h-full overflow-hidden"
            data-testid="editor"
          />
        </section>
        <section className="min-w-0 flex-1">
          <MarkdownPreviewer
            html={html}
            isRendering={isRendering}
            previewRef={previewRef}
            visible
          />
        </section>
      </div>
    </div>
  );
};

LiteMarkdownApp.displayName = 'LiteMarkdownApp';
