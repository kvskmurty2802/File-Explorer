import { memo } from 'react'
import type { FileNode } from '@/types/file'
import { TreeNode } from './TreeNode'
import { useFileStore } from '@/store/fileStore'

interface FileTreeProps {
  tree: FileNode[]
  hydrated: boolean
  filterQuery: string
  onRootContextMenu: (e: React.MouseEvent) => void
  onNodeContextMenu: (e: React.MouseEvent, node: FileNode) => void
}

export const FileTree = memo(function FileTree({
  tree,
  hydrated,
  filterQuery,
  onRootContextMenu,
  onNodeContextMenu,
}: FileTreeProps) {
  return (
    <ul
      role="tree"
      aria-label="Files"
      className="monaco-tree vsc-scrollbar m-0 min-h-0 flex-1 list-none overflow-y-auto py-1"
      onContextMenu={onRootContextMenu}
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
      }}
      onDrop={(e) => {
        e.preventDefault()
        const draggedId = useFileStore.getState().dragNodeId
        if (!draggedId) return
        useFileStore.getState().moveNode(draggedId, null, 0)
        useFileStore.getState().setDragNodeId(null)
      }}
    >
      {!hydrated ? (
        <li className="list-none px-3 py-8 text-center text-[12px] text-vsc-muted">
          Loading workspace…
        </li>
      ) : tree.length === 0 ? (
        <li className="list-none px-3 py-8 text-center text-[12px] leading-relaxed text-vsc-muted">
          No files yet.
          <br />
          Use New File or New Folder above.
        </li>
      ) : (
        tree.map((node, index) => (
          <TreeNode
            key={node.id}
            node={node}
            depth={0}
            siblingIndex={index}
            filterQuery={filterQuery}
            onContextMenu={onNodeContextMenu}
          />
        ))
      )}
    </ul>
  )
})
