import { memo } from 'react'
import {
  FilePlus,
  FolderPlus,
  ChevronsDownUp,
  FilterX,
  FolderGit2,
} from 'lucide-react'
import { useEditorStore } from '@/store/editorStore'

interface ExplorerHeaderProps {
  onNewFile: () => void
  onNewFolder: () => void
  onCollapseAll: () => void
  onOpenRepo: () => void
}

export const ExplorerHeader = memo(function ExplorerHeader({
  onNewFile,
  onNewFolder,
  onCollapseAll,
  onOpenRepo,
}: ExplorerHeaderProps) {
  const searchQuery = useEditorStore((s) => s.searchQuery)
  const setSearchQuery = useEditorStore((s) => s.setSearchQuery)

  return (
    <header className="flex h-[35px] shrink-0 items-center justify-between px-3">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-vsc-label">
        Explorer
      </span>
      <div
        className="flex items-center gap-0.5"
        role="toolbar"
        aria-label="Explorer actions"
      >
        <button
          type="button"
          title="Clone GitHub Repository"
          aria-label="Clone GitHub Repository"
          className="flex h-[22px] w-[22px] items-center justify-center rounded-sm text-vsc-muted transition hover:bg-white/10 hover:text-vsc-text"
          onClick={onOpenRepo}
        >
          <FolderGit2 className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          title="New File in selected folder"
          aria-label="New File"
          className="flex h-[22px] w-[22px] items-center justify-center rounded-sm text-vsc-muted transition hover:bg-white/10 hover:text-vsc-text"
          onClick={onNewFile}
        >
          <FilePlus className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          title="New Folder in selected folder"
          aria-label="New Folder"
          className="flex h-[22px] w-[22px] items-center justify-center rounded-sm text-vsc-muted transition hover:bg-white/10 hover:text-vsc-text"
          onClick={onNewFolder}
        >
          <FolderPlus className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          title="Collapse Folders in Explorer"
          aria-label="Collapse All"
          className="flex h-[22px] w-[22px] items-center justify-center rounded-sm text-vsc-muted transition hover:bg-white/10 hover:text-vsc-text"
          onClick={onCollapseAll}
        >
          <ChevronsDownUp className="h-[15px] w-[15px]" strokeWidth={1.5} />
        </button>
        {searchQuery && (
          <button
            type="button"
            title="Clear Filter"
            aria-label="Clear Filter"
            className="flex h-[22px] w-[22px] items-center justify-center rounded-sm text-vsc-muted transition hover:bg-white/10 hover:text-vsc-text"
            onClick={() => setSearchQuery('')}
          >
            <FilterX className="h-[15px] w-[15px]" strokeWidth={1.5} />
          </button>
        )}
      </div>
    </header>
  )
})
