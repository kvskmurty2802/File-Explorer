import { memo } from 'react'
import { Code2 } from 'lucide-react'
import { useEditorStore } from '@/store/editorStore'
import { useFileStore } from '@/store/fileStore'
import { findNodeById } from '@/utils/treeHelpers'
import { isFolder } from '@/types/file'
import { EditorTabs } from './EditorTabs'
import { MonacoEditor } from './MonacoEditor'

export const EditorPane = memo(function EditorPane() {
  const activeTabId = useEditorStore((s) => s.activeTabId)
  const openTabIds = useEditorStore((s) => s.openTabIds)
  const tree = useFileStore((s) => s.tree)

  const found = activeTabId ? findNodeById(tree, activeTabId) : null
  const file = found && !isFolder(found) ? found : null

  if (!file) {
    return (
      <section className="flex h-full min-h-0 flex-1 flex-col bg-vsc-bg">
        {openTabIds.length > 0 && <EditorTabs />}
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-vsc-muted">
          <Code2 className="h-14 w-14 opacity-20" strokeWidth={1} />
          <p className="text-[13px]">Open a file from the explorer to start editing</p>
          <p className="text-[12px] opacity-60">
            Ctrl+S save · Ctrl+W close tab · F2 rename
          </p>
          <p className="text-[12px] opacity-60">
            Clone a public GitHub repo from the Explorer toolbar
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col bg-vsc-bg">
      <EditorTabs />
      <div className="min-h-0 flex-1">
        <MonacoEditor
          key={file.id}
          fileId={file.id}
          fileName={file.name}
          content={file.content ?? ''}
        />
      </div>
    </section>
  )
})
