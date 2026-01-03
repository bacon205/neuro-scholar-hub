'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import { getExtensions } from './extensions'
import TiptapToolbar from './TiptapToolbar'
import { useEffect } from 'react'
import 'katex/dist/katex.min.css'

interface TiptapEditorProps {
  content: string
  onChange: (html: string) => void
  placeholder?: string
  editable?: boolean
  className?: string
}

export default function TiptapEditor({
  content,
  onChange,
  placeholder = 'Start writing...',
  editable = true,
  className = '',
}: TiptapEditorProps) {
  const editor = useEditor({
    extensions: getExtensions(),
    content,
    editable,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg max-w-none focus:outline-none min-h-[400px] p-4',
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  // Update editor content when prop changes (for external updates)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  if (!editor) {
    return (
      <div className="border rounded-lg bg-gray-50 p-4 min-h-[400px] flex items-center justify-center">
        <p className="text-gray-500">Loading editor...</p>
      </div>
    )
  }

  return (
    <div className={`border rounded-lg bg-white overflow-hidden ${className}`}>
      {editable && <TiptapToolbar editor={editor} />}
      <div className="min-h-[400px]">
        <EditorContent editor={editor} placeholder={placeholder} />
      </div>
    </div>
  )
}
