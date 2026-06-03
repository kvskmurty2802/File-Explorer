import { memo, useCallback, useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import { useFileStore } from '@/store/fileStore'
import { languageFromFileName } from '@/utils/languageFromFileName'

interface MonacoEditorProps {
  fileId: string
  fileName: string
  content: string
}

const DEBOUNCE_MS = 300

export const MonacoEditor = memo(function MonacoEditor({
  fileId,
  fileName,
  content,
}: MonacoEditorProps) {
  const updateFileContent = useFileStore((s) => s.updateFileContent)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pendingRef = useRef<string | null>(null)
  const [editorValue, setEditorValue] = useState(content)

  useEffect(() => {
    setEditorValue(content)
  }, [fileId])

  const flush = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (pendingRef.current !== null) {
      updateFileContent(fileId, pendingRef.current)
      pendingRef.current = null
    }
  }, [fileId, updateFileContent])

  useEffect(() => {
    return () => flush()
  }, [fileId, flush])

  const handleChange = (value: string | undefined) => {
    const next = value ?? ''
    setEditorValue(next)
    pendingRef.current = next
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      updateFileContent(fileId, next)
      pendingRef.current = null
      timerRef.current = null
    }, DEBOUNCE_MS)
  }

  return (
    <Editor
      height="100%"
      language={languageFromFileName(fileName)}
      theme="vs-dark"
      value={editorValue}
      onChange={handleChange}
      options={{
        fontSize: 13,
        fontFamily: "'Cascadia Code', 'Fira Code', Consolas, monospace",
        minimap: { enabled: false },
        wordWrap: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        renderWhitespace: 'selection',
        padding: { top: 8 },
      }}
    />
  )
})
