import { useState, useCallback, useMemo, useEffect } from 'react'
import type { FileNode } from '@/types/file'
import { isFolder } from '@/types/file'
import { useFileTree } from '@/hooks/useFileTree'
import { useStoreHydration } from '@/hooks/useStoreHydration'
import { ExplorerHeader } from './ExplorerHeader'
import { ExplorerFilter } from './ExplorerFilter'
import { WorkspaceSection } from './WorkspaceSection'
import { FileTree } from './FileTree'
import { ProjectSwitcher } from './ProjectSwitcher'
import { OpenRepoDialog } from './OpenRepoDialog'
import {
  ContextMenu,
  type ContextMenuItem,
} from '@/components/shared/ContextMenu'
import { useFileStore } from '@/store/fileStore'
import { useEditorStore } from '@/store/editorStore'
import { useProjectStore } from '@/store/projectStore'
import { filterTreeByName } from '@/utils/searchHelpers'
import { findNodeById } from '@/utils/treeHelpers'
import { resolveCreateParentId } from '@/utils/createParent'

type ContextTarget = { x: number; y: number; node: FileNode | null }

export function ExplorerView() {
  const [workspaceOpen, setWorkspaceOpen] = useState(true)
  const [menu, setMenu] = useState<ContextTarget | null>(null)
  const [repoDialogOpen, setRepoDialogOpen] = useState(false)

  const {
    tree,
    pendingDelete,
    confirmDelete,
    cancelDelete,
    addNode,
    requestDelete,
    startRename,
    collapseAll,
  } = useFileTree()

  const selectedId = useFileStore((s) => s.selectedId)
  const createParentId = useMemo(
    () => resolveCreateParentId(tree, selectedId),
    [tree, selectedId],
  )

  const searchQuery = useEditorStore((s) => s.searchQuery)
  const displayTree = useMemo(
    () => filterTreeByName(tree, searchQuery),
    [tree, searchQuery],
  )

  const hydrated = useStoreHydration()

  useEffect(() => {
    if (!hydrated) return
    const { openTabIds, closeTabsForIds } = useEditorStore.getState()
    const invalid = openTabIds.filter((id: string) => {
      const node = findNodeById(tree, id)
      return !node || isFolder(node)
    })
    if (invalid.length > 0) closeTabsForIds(invalid)
  }, [hydrated, tree])

  const openContextMenu = useCallback((e: React.MouseEvent, node: FileNode) => {
    e.preventDefault()
    e.stopPropagation()
    useFileStore.getState().selectNode(node.id)
    setMenu({ x: e.clientX, y: e.clientY, node })
  }, [])

  const openRootContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setMenu({ x: e.clientX, y: e.clientY, node: null })
  }, [])

  const buildMenuItems = (node: FileNode | null): ContextMenuItem[] => {
    const parentId = node
      ? resolveCreateParentId(tree, node.id)
      : createParentId

    const items: ContextMenuItem[] = [
      {
        label: 'New File',
        title: 'New File',
        onClick: () => addNode(parentId, 'file'),
      },
      {
        label: 'New Folder',
        title: 'New Folder',
        onClick: () => addNode(parentId, 'folder'),
      },
    ]

    if (node) {
      items.push(
        {
          label: 'Rename',
          title: 'Rename (F2)',
          onClick: () => startRename(node.id),
        },
        {
          label: 'Delete',
          title: 'Delete (Del)',
          danger: true,
          onClick: () => {
            if (isFolder(node)) requestDelete(node)
            else useFileStore.getState().deleteNode(node.id)
          },
        },
      )
    }

    return items
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      <ExplorerHeader
        onNewFile={() => addNode(createParentId, 'file')}
        onNewFolder={() => addNode(createParentId, 'folder')}
        onCollapseAll={collapseAll}
        onOpenRepo={() => setRepoDialogOpen(true)}
      />
      <ProjectSwitcher onOpenRepo={() => setRepoDialogOpen(true)} />
      <ExplorerFilter />
      <WorkspaceSection
        open={workspaceOpen}
        onToggle={() => setWorkspaceOpen((v) => !v)}
      >
        {searchQuery && displayTree.length === 0 && tree.length > 0 ? (
          <p className="px-3 py-4 text-center text-[12px] text-vsc-muted">
            No matches for &ldquo;{searchQuery}&rdquo;
          </p>
        ) : (
          <FileTree
            tree={displayTree}
            hydrated={hydrated}
            filterQuery={searchQuery}
            onRootContextMenu={openRootContextMenu}
            onNodeContextMenu={openContextMenu}
          />
        )}
      </WorkspaceSection>

      <OpenRepoDialog
        open={repoDialogOpen}
        onClose={() => {
          setRepoDialogOpen(false)
          useProjectStore.setState({ importError: null, importStatus: 'idle' })
        }}
      />

      {menu && (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          items={buildMenuItems(menu.node)}
          onClose={() => setMenu(null)}
        />
      )}

      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onClick={cancelDelete}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-lg border border-vsc-border bg-vsc-sidebar p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[13px] font-semibold text-vsc-text">
              Delete folder?
            </h2>
            <p className="mt-2 text-[13px] text-vsc-muted">
              {pendingDelete.childCount > 0
                ? `Delete "${pendingDelete.name}" and ${pendingDelete.childCount} item(s) inside?`
                : `Delete "${pendingDelete.name}"?`}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                className="rounded px-3 py-1.5 text-[13px] hover:bg-vsc-hover"
                onClick={cancelDelete}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded bg-[#c72e2e] px-3 py-1.5 text-[13px] text-white hover:bg-[#a82626]"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
