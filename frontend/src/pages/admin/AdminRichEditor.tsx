import { useEffect } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import Underline from '@tiptap/extension-underline'

export function AdminRichEditor({ value, onChange }: {
  value: string
  onChange: (value: string) => void
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value,
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
  })

  useEffect(() => {
    if (!editor || editor.getHTML() === value) return
    editor.commands.setContent(value || '', { emitUpdate: false })
  }, [editor, value])

  if (!editor) return <div className="h-48 animate-pulse rounded-xl bg-[var(--glass-bg)]" />

  const setLink = () => {
    const url = window.prompt('URL ссылки')
    if (url) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  const addImage = () => {
    const url = window.prompt('URL изображения')
    if (url) editor.chain().focus().setImage({ src: url }).run()
  }

  const buttonClass = 'rounded-lg px-2 py-1 text-sm hover:bg-[var(--accent-soft)]'

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--glass-border)]">
      <div className="flex flex-wrap gap-1 border-b border-[var(--glass-border)] p-2">
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBold().run()}><b>Ж</b></button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleItalic().run()}><i>К</i></button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleUnderline().run()}><u>П</u></button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBulletList().run()}>Список</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().toggleBlockquote().run()}>Цитата</button>
        <button type="button" className={buttonClass} onClick={setLink}>Ссылка</button>
        <button type="button" className={buttonClass} onClick={addImage}>Изображение</button>
        <button type="button" className={buttonClass} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>Таблица</button>
      </div>
      <EditorContent editor={editor} className="article-content min-h-48 px-4 py-3 [&_.tiptap]:min-h-40 [&_.tiptap]:outline-none [&_.tiptap_table]:w-full [&_.tiptap_td]:border [&_.tiptap_th]:border" />
    </div>
  )
}
