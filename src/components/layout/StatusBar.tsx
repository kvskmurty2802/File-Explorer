import { memo } from 'react'
import { useEditorStore } from '@/store/editorStore'
import { useFileStore } from '@/store/fileStore'
import { findNodeById } from '@/utils/treeHelpers'
import { isFolder } from '@/types/file'
import { isFileDirty } from '@/utils/dirtyHelpers'
import { languageFromFileName } from '@/utils/languageFromFileName'
import { useProjectStore } from '@/store/projectStore'

export const StatusBar = memo(function StatusBar() {
  const activeTabId = useEditorStore((s) => s.activeTabId)
  const tree = useFileStore((s) => s.tree)
  const project = useProjectStore((s) => s.getActiveProject())

  const node = activeTabId ? findNodeById(tree, activeTabId) : null
  const file = node && !isFolder(node) ? node : null

  const dirty = file ? isFileDirty(file) : false
  const language = file ? languageFromFileName(file.name) : ''

  return (
    <footer className="flex h-[22px] shrink-0 items-center justify-between border-t border-vsc-border bg-vsc-accent px-3 text-[12px] text-white">
      <span className="truncate">
        {project && (
          <span className="opacity-80">{project.name} — </span>
        )}
        {file ? file.name : 'No file open'}
        {dirty && ' ●'}
      </span>
      <span className="shrink-0 pl-4 opacity-90">
        {file ? (dirty ? 'Unsaved' : 'Saved') : ''}
        {language && ` · ${language}`}
      </span>
    </footer>
  )
})
