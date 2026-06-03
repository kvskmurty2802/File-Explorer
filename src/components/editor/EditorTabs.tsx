import { memo, type MouseEvent } from 'react'
import { X } from 'lucide-react'
import { useEditorStore } from '@/store/editorStore'
import { useFileStore } from '@/store/fileStore'
import { findNodeById } from '@/utils/treeHelpers'
import { isFolder } from '@/types/file'
import { getFileIcon } from '@/utils/fileIcons'
import { isFileDirty } from '@/utils/dirtyHelpers'

export const EditorTabs = memo(function EditorTabs() {
  const openTabIds = useEditorStore((s) => s.openTabIds)
  const activeTabId = useEditorStore((s) => s.activeTabId)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const closeTab = useEditorStore((s) => s.closeTab)
  const tree = useFileStore((s) => s.tree)

  if (openTabIds.length === 0) return null

  return (
    <header className="flex h-[35px] shrink-0 items-stretch overflow-x-auto border-b border-vsc-border bg-vsc-sidebar vsc-scrollbar">
      {openTabIds.map((tabId) => {
        const node = findNodeById(tree, tabId)
        if (!node || isFolder(node)) return null

        const isActive = activeTabId === tabId
        const dirty = isFileDirty(node)
        const { Icon, className } = getFileIcon(node.name)

        const handleClose = (e: MouseEvent) => {
          e.stopPropagation()
          closeTab(tabId)
        }

        const handleMouseDown = (e: MouseEvent) => {
          if (e.button === 1) {
            e.preventDefault()
            closeTab(tabId)
          }
        }

        return (
          <button
            key={tabId}
            type="button"
            onClick={() => setActiveTab(tabId)}
            onMouseDown={handleMouseDown}
            className={`group flex max-w-[200px] shrink-0 items-center gap-1.5 border-r border-vsc-border px-3 text-[13px] transition-colors ${
              isActive
                ? 'border-t-2 border-t-vsc-accent bg-vsc-bg text-vsc-text'
                : 'border-t-2 border-t-transparent bg-vsc-sidebar text-vsc-muted hover:bg-vsc-hover hover:text-vsc-text'
            }`}
            title={node.name}
          >
            <Icon className={`h-3.5 w-3.5 shrink-0 ${className}`} strokeWidth={1.5} />
            <span className="truncate">{node.name}</span>
            {dirty && (
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-vsc-text opacity-80"
                aria-label="Unsaved changes"
              />
            )}
            <span
              role="button"
              tabIndex={-1}
              aria-label={`Close ${node.name}`}
              className="ml-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm opacity-0 transition hover:bg-white/10 group-hover:opacity-100"
              onClick={handleClose}
            >
              <X className="h-3 w-3" strokeWidth={1.5} />
            </span>
          </button>
        )
      })}
    </header>
  )
})
