import { memo, useState, type DragEvent } from 'react'
import {
  ChevronRight,
  FilePlus,
  FolderPlus,
  Pencil,
  Trash2,
} from 'lucide-react'
import type { FileNode } from '@/types/file'
import { isFolder } from '@/types/file'
import { useFileStore } from '@/store/fileStore'
import { getFileIcon, getFolderIcon } from '@/utils/fileIcons'
import { isFileDirty } from '@/utils/dirtyHelpers'
import { nameMatchesQuery } from '@/utils/searchHelpers'
import { RenameInput } from '@/components/shared/RenameInput'

interface TreeNodeProps {
  node: FileNode
  depth?: number
  siblingIndex?: number
  filterQuery?: string
  onContextMenu?: (e: React.MouseEvent, node: FileNode) => void
}

type DropPosition = 'before' | 'inside' | 'after'

export const TreeNode = memo(function TreeNode({
  node,
  depth = 0,
  siblingIndex = 0,
  filterQuery = '',
  onContextMenu,
}: TreeNodeProps) {
  const [dropHint, setDropHint] = useState<DropPosition | null>(null)

  const renamingId = useFileStore((s) => s.renamingId)
  const selectedId = useFileStore((s) => s.selectedId)
  const dragNodeId = useFileStore((s) => s.dragNodeId)

  const folder = isFolder(node)
  const expanded = folder ? Boolean(node.expanded) : false
  const isRenaming = renamingId === node.id
  const isSelected = selectedId === node.id
  const isDragging = dragNodeId === node.id

  const handleSelect = () => useFileStore.getState().selectNode(node.id)

  const handleDelete = () => {
    const store = useFileStore.getState()
    if (folder) store.requestDelete(node)
    else store.deleteNode(node.id)
  }

  const handleDragStart = (e: DragEvent) => {
    e.stopPropagation()
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', node.id)
    useFileStore.getState().setDragNodeId(node.id)
  }

  const handleDragEnd = () => {
    useFileStore.getState().setDragNodeId(null)
    setDropHint(null)
  }

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const draggedId = useFileStore.getState().dragNodeId
    if (!draggedId || draggedId === node.id) return

    if (folder) {
      e.dataTransfer.dropEffect = 'move'
      setDropHint('inside')
      return
    }

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const mid = rect.top + rect.height / 2
    setDropHint(e.clientY < mid ? 'before' : 'after')
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const draggedId = useFileStore.getState().dragNodeId
    if (!draggedId || draggedId === node.id) return

    const store = useFileStore.getState()

    if (folder && dropHint === 'inside') {
      store.moveNode(draggedId, node.id, 0)
    } else {
      const parentId = node.parentId
      const targetIndex =
        dropHint === 'before' ? siblingIndex : siblingIndex + 1
      store.moveNode(draggedId, parentId, targetIndex)
    }

    setDropHint(null)
    store.setDragNodeId(null)
  }

  const { Icon, className: iconClass } = folder
    ? getFolderIcon(node.name, expanded)
    : getFileIcon(node.name)

  const dirty = !folder && isFileDirty(node)
  const nameHighlight =
    !folder && filterQuery && nameMatchesQuery(node.name, filterQuery)

  return (
    <li
      role="treeitem"
      aria-expanded={folder ? expanded : undefined}
      aria-selected={isSelected}
      className="list-none"
    >
      <div
        draggable={!isRenaming}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={() => setDropHint(null)}
        onDrop={handleDrop}
        className={`explorer-row group relative flex cursor-pointer items-center gap-0 pr-1 text-[13px] transition-colors ${
          isSelected
            ? 'bg-vsc-active text-vsc-text'
            : 'text-vsc-text hover:bg-vsc-hover'
        } ${isDragging ? 'opacity-40' : ''} ${
          dropHint === 'inside' ? 'outline outline-1 -outline-offset-1 outline-vsc-accent' : ''
        }`}
        style={{ paddingLeft: `${8 + depth * 8}px` }}
        onClick={() => {
          if (isRenaming) return
          handleSelect()
          if (folder) useFileStore.getState().toggleFolder(node.id)
        }}
        onContextMenu={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onContextMenu?.(e, node)
        }}
      >
        <span className="flex h-[22px] w-4 shrink-0 items-center justify-center">
          {folder ? (
            <ChevronRight
              className={`h-4 w-4 text-vsc-muted transition-transform duration-150 ${
                expanded ? 'rotate-90' : ''
              }`}
              strokeWidth={1.5}
            />
          ) : (
            <span className="w-4" aria-hidden />
          )}
        </span>

        <Icon
          className={`h-4 w-4 shrink-0 ${iconClass}`}
          strokeWidth={1.5}
        />

        {isRenaming ? (
          <RenameInput
            value={node.name}
            onSubmit={(name) =>
              useFileStore.getState().renameNode(node.id, name)
            }
            onCancel={() => useFileStore.getState().cancelRename()}
          />
        ) : (
          <>
            <span
              className={`min-w-0 flex-1 truncate pl-1 ${
                nameHighlight ? 'text-vsc-accent' : ''
              }`}
            >
              {node.name}
            </span>
            {!folder && dirty && (
              <span
                className="mr-1 shrink-0 text-[10px] font-semibold text-[#e2c08d]"
                title="Modified"
              >
                M
              </span>
            )}
            {!folder && !dirty && node.gitStatus === 'added' && (
              <span
                className="mr-1 shrink-0 text-[10px] font-semibold text-[#73c991]"
                title="Added"
              >
                A
              </span>
            )}
            <span className="flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100">
              {folder && (
                <>
                  <button
                    type="button"
                    title="New File"
                    aria-label={`New file in ${node.name}`}
                    className="flex h-[18px] w-[18px] items-center justify-center rounded-sm hover:bg-white/10"
                    onClick={(e) => {
                      e.stopPropagation()
                      useFileStore.getState().addNode(node.id, 'file')
                    }}
                  >
                    <FilePlus className="h-3 w-3 text-vsc-muted" />
                  </button>
                  <button
                    type="button"
                    title="New Folder"
                    aria-label={`New folder in ${node.name}`}
                    className="flex h-[18px] w-[18px] items-center justify-center rounded-sm hover:bg-white/10"
                    onClick={(e) => {
                      e.stopPropagation()
                      useFileStore.getState().addNode(node.id, 'folder')
                    }}
                  >
                    <FolderPlus className="h-3 w-3 text-vsc-muted" />
                  </button>
                </>
              )}
              <button
                type="button"
                title="Rename (F2)"
                aria-label={`Rename ${node.name}`}
                className="flex h-[18px] w-[18px] items-center justify-center rounded-sm hover:bg-white/10"
                onClick={(e) => {
                  e.stopPropagation()
                  useFileStore.getState().startRename(node.id)
                }}
              >
                <Pencil className="h-3 w-3 text-vsc-muted" />
              </button>
              <button
                type="button"
                title="Delete (Del)"
                aria-label={`Delete ${node.name}`}
                className="flex h-[18px] w-[18px] items-center justify-center rounded-sm hover:bg-white/10 hover:text-[#f14c4c]"
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete()
                }}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </span>
          </>
        )}
      </div>

      {folder && expanded && (
        <ul role="group" className="m-0 list-none p-0">
          {node.children && node.children.length > 0 ? (
            node.children.map((child, index) => (
              <TreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
                siblingIndex={index}
                filterQuery={filterQuery}
                onContextMenu={onContextMenu}
              />
            ))
          ) : (
            <li className="list-none py-1 pl-8 text-[12px] italic text-vsc-muted">
              Empty folder
            </li>
          )}
        </ul>
      )}
    </li>
  )
})
