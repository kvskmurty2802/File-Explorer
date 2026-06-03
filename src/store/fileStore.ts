import { create } from 'zustand'
import { v4 as uuid } from 'uuid'
import type { FileNode, FileType } from '@/types/file'
import { isFolder } from '@/types/file'
import {
  countDescendants,
  deleteNodeById,
  findNodeById,
  insertNode,
  moveNodeById,
  renameNodeById,
  reorderTree,
  toggleExpandedById,
  collapseAllFolders,
  updateContentById,
} from '@/utils/treeHelpers'
import {
  generateDefaultName,
  isGeneratedDefaultName,
  sanitizeNodeName,
} from '@/utils/nodeNames'
import { collectFileIds, markFileSaved } from '@/utils/dirtyHelpers'
import { useEditorStore } from '@/store/editorStore'
import { useProjectStore } from '@/store/projectStore'

interface PendingDelete {
  id: string
  name: string
  type: FileType
  childCount: number
}

interface FileStore {
  tree: FileNode[]
  selectedId: string | null
  renamingId: string | null
  pendingDelete: PendingDelete | null
  dragNodeId: string | null
  loadWorkspace: (tree: FileNode[]) => void
  addNode: (parentId: string | null, type: FileType) => void
  renameNode: (id: string, name: string) => void
  deleteNode: (id: string) => void
  requestDelete: (node: FileNode) => void
  confirmDelete: () => void
  cancelDelete: () => void
  moveNode: (
    nodeId: string,
    targetParentId: string | null,
    targetIndex?: number,
  ) => void
  toggleFolder: (id: string) => void
  collapseAll: () => void
  reorderNodes: (
    parentId: string | null,
    fromIndex: number,
    toIndex: number,
  ) => void
  selectNode: (id: string | null) => void
  updateFileContent: (id: string, content: string) => void
  saveFile: (id: string) => void
  setDragNodeId: (id: string | null) => void
  startRename: (id: string) => void
  cancelRename: () => void
}

const getSiblings = (
  tree: FileNode[],
  parentId: string | null,
): FileNode[] => {
  if (parentId === null) return tree
  const parent = findNodeById(tree, parentId)
  return parent && isFolder(parent) ? (parent.children ?? []) : []
}

const createNode = (
  type: FileType,
  parentId: string | null,
  siblings: FileNode[],
): FileNode => {
  const base = {
    id: uuid(),
    name: generateDefaultName(siblings, type),
    type,
    parentId,
    createdAt: Date.now(),
  }
  if (type === 'folder') {
    return { ...base, type: 'folder', children: [], expanded: true }
  }
  return {
    ...base,
    type: 'file',
    content: '',
    baselineContent: '',
    gitStatus: 'added',
  }
}

const closeTabsForNode = (tree: FileNode[], id: string) => {
  const node = findNodeById(tree, id)
  if (!node) return
  const fileIds = collectFileIds(node)
  useEditorStore.getState().closeTabsForIds(fileIds)
}

const syncToProject = (tree: FileNode[]) => {
  useProjectStore.getState().syncActiveTree(tree)
}

export const useFileStore = create<FileStore>()((set, get) => ({
  tree: [],
  selectedId: null,
  renamingId: null,
  pendingDelete: null,
  dragNodeId: null,

  loadWorkspace: (tree) => {
    set({
      tree,
      selectedId: null,
      renamingId: null,
      pendingDelete: null,
      dragNodeId: null,
    })
  },

  addNode: (parentId, type) => {
    const { tree } = get()
    const newNode = createNode(type, parentId, getSiblings(tree, parentId))
    const nextTree = insertNode(tree, parentId, newNode)
    set({
      tree: nextTree,
      selectedId: newNode.id,
      renamingId: newNode.id,
    })
    syncToProject(nextTree)
    if (type === 'file') {
      useEditorStore.getState().openTab(newNode.id)
    }
  },

  renameNode: (id, name) => {
    const { tree } = get()
    const node = findNodeById(tree, id)
    const sanitized = sanitizeNodeName(name)

    if (!sanitized) {
      if (node && isGeneratedDefaultName(node.name, node.type)) {
        get().deleteNode(id)
      }
      set({ renamingId: null })
      return
    }

    if (!node) {
      set({ renamingId: null })
      return
    }

    const shouldSort = !isGeneratedDefaultName(sanitized, node.type)
    const nextTree = renameNodeById(tree, id, sanitized, shouldSort)
    set({ tree: nextTree, renamingId: null })
    syncToProject(nextTree)
  },

  deleteNode: (id) => {
    const { tree, selectedId, renamingId } = get()
    closeTabsForNode(tree, id)
    const nextTree = deleteNodeById(tree, id)
    set({
      tree: nextTree,
      selectedId: selectedId === id ? null : selectedId,
      renamingId: renamingId === id ? null : renamingId,
    })
    syncToProject(nextTree)
  },

  requestDelete: (node) => {
    if (!isFolder(node)) {
      get().deleteNode(node.id)
      return
    }
    set({
      pendingDelete: {
        id: node.id,
        name: node.name,
        type: node.type,
        childCount: countDescendants(node),
      },
    })
  },

  confirmDelete: () => {
    const { pendingDelete } = get()
    if (!pendingDelete) return
    get().deleteNode(pendingDelete.id)
    set({ pendingDelete: null })
  },

  cancelDelete: () => set({ pendingDelete: null }),

  moveNode: (nodeId, targetParentId, targetIndex) => {
    const nextTree = moveNodeById(
      get().tree,
      nodeId,
      targetParentId,
      targetIndex,
    )
    set({ tree: nextTree })
    syncToProject(nextTree)
  },

  toggleFolder: (id) => {
    const nextTree = toggleExpandedById(get().tree, id)
    set({ tree: nextTree })
    syncToProject(nextTree)
  },

  collapseAll: () => {
    const nextTree = collapseAllFolders(get().tree)
    set({ tree: nextTree })
    syncToProject(nextTree)
  },

  reorderNodes: (parentId, fromIndex, toIndex) => {
    const nextTree = reorderTree(get().tree, parentId, fromIndex, toIndex)
    set({ tree: nextTree })
    syncToProject(nextTree)
  },

  selectNode: (id) => {
    const node = id ? findNodeById(get().tree, id) : null
    set({ selectedId: id })
    if (node && !isFolder(node)) {
      useEditorStore.getState().openTab(node.id)
    }
  },

  updateFileContent: (id, content) => {
    const nextTree = updateContentById(get().tree, id, content)
    set({ tree: nextTree })
    syncToProject(nextTree)
  },

  saveFile: (id) => {
    const nextTree = markFileSaved(get().tree, id)
    set({ tree: nextTree })
    syncToProject(nextTree)
  },

  setDragNodeId: (id) => set({ dragNodeId: id }),

  startRename: (id) => set({ renamingId: id, selectedId: id }),

  cancelRename: () => {
    const { renamingId, tree } = get()
    if (renamingId) {
      const node = findNodeById(tree, renamingId)
      if (node && isGeneratedDefaultName(node.name, node.type)) {
        get().deleteNode(renamingId)
        return
      }
    }
    set({ renamingId: null })
  },
}))

export type { FileStore, PendingDelete }
