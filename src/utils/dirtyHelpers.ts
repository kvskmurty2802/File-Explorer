import type { FileNode } from '@/types/file'
import { isFolder } from '@/types/file'
import { findNodeById, setBaselineContentById } from '@/utils/treeHelpers'

export const getFileBaseline = (node: FileNode): string =>
  node.baselineContent ?? ''

export const isFileDirty = (node: FileNode): boolean => {
  if (isFolder(node)) return false
  return (node.content ?? '') !== getFileBaseline(node)
}

export const markFileSaved = (tree: FileNode[], id: string): FileNode[] => {
  const node = findNodeById(tree, id)
  if (!node || isFolder(node)) return tree
  return setBaselineContentById(tree, id, node.content ?? '')
}

export const collectFileIds = (node: FileNode): string[] => {
  if (!isFolder(node)) return [node.id]
  return (node.children ?? []).flatMap(collectFileIds)
}
