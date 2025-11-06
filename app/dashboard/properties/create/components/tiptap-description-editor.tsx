'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Strike from '@tiptap/extension-strike';
import Code from '@tiptap/extension-code';
import Blockquote from '@tiptap/extension-blockquote';
import HorizontalRule from '@tiptap/extension-horizontal-rule';
import React from 'react';

interface TiptapDescriptionEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function TiptapDescriptionEditor({ value, onChange, placeholder }: TiptapDescriptionEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit, Underline, Strike, Code, Blockquote, HorizontalRule],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose min-h-[200px] p-4 border rounded-md focus:outline-none',
        placeholder: placeholder || 'Describe your property...'
      }
    },
    immediatelyRender: false
  });

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-md border">
      <div className="flex flex-wrap gap-2 border-b bg-background p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'rounded bg-muted px-2 py-1 font-bold' : 'rounded px-2 py-1'}
          title="Bold (Ctrl+B)"
        >
          <b>B</b>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'rounded bg-muted px-2 py-1 italic' : 'rounded px-2 py-1'}
          title="Italic (Ctrl+I)"
        >
          <i>I</i>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={editor.isActive('underline') ? 'rounded bg-muted px-2 py-1 underline' : 'rounded px-2 py-1'}
          title="Underline (Ctrl+U)"
        >
          <u>U</u>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={editor.isActive('strike') ? 'rounded bg-muted px-2 py-1 line-through' : 'rounded px-2 py-1'}
          title="Strike"
        >
          <s>S</s>
        </button>
        <button type="button" onClick={() => editor.chain().focus().toggleCode().run()} className={editor.isActive('code') ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'} title="Code">
          &lt;/&gt;
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive('blockquote') ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'}
          title="Blockquote"
        >
          &#8220; &#8221;
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive('bulletList') ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'}
          title="Bullet List"
        >
          • List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive('orderedList') ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'}
          title="Ordered List"
        >
          1. List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={editor.isActive('heading', { level: 1 }) ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'}
          title="Heading 1"
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={editor.isActive('heading', { level: 2 }) ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'}
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={editor.isActive('heading', { level: 3 }) ? 'rounded bg-muted px-2 py-1' : 'rounded px-2 py-1'}
          title="Heading 3"
        >
          H3
        </button>
        <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()} className="rounded px-2 py-1" title="Horizontal Rule">
          ―
        </button>
        <button type="button" onClick={() => editor.chain().focus().undo().run()} className="rounded px-2 py-1" title="Undo">
          ⟲
        </button>
        <button type="button" onClick={() => editor.chain().focus().redo().run()} className="rounded px-2 py-1" title="Redo">
          ⟳
        </button>
      </div>
      <EditorContent
        editor={editor}
        className="[&_.tiptap]:min-h-[200px] [&_.tiptap]:p-4 [&_.tiptap]:focus:outline-none [&_.tiptap_blockquote]:border-l-4 [&_.tiptap_blockquote]:border-gray-300 [&_.tiptap_blockquote]:pl-4 [&_.tiptap_blockquote]:italic [&_.tiptap_code]:rounded [&_.tiptap_code]:bg-gray-100 [&_.tiptap_code]:px-2 [&_.tiptap_code]:py-1 [&_.tiptap_code]:font-mono [&_.tiptap_em]:italic [&_.tiptap_h1]:mb-4 [&_.tiptap_h1]:text-3xl [&_.tiptap_h1]:font-bold [&_.tiptap_h2]:mb-3 [&_.tiptap_h2]:text-2xl [&_.tiptap_h2]:font-bold [&_.tiptap_h3]:mb-2 [&_.tiptap_h3]:text-xl [&_.tiptap_h3]:font-bold [&_.tiptap_hr]:my-4 [&_.tiptap_hr]:border-t [&_.tiptap_hr]:border-gray-300 [&_.tiptap_li]:mb-1 [&_.tiptap_ol]:ml-6 [&_.tiptap_ol]:list-decimal [&_.tiptap_p]:mb-2 [&_.tiptap_s]:line-through [&_.tiptap_strong]:font-bold [&_.tiptap_u]:underline [&_.tiptap_ul]:ml-6 [&_.tiptap_ul]:list-disc"
      />
    </div>
  );
}
