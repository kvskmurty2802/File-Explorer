import type { FileNode } from '@/types/file'
import { isFolder } from '@/types/file'
import { findNodeById } from '@/utils/treeHelpers'

export const resolveCreateParentId = (
  tree: FileNode[],
  selectedId: string | null,
): string | null => {
  if (!selectedId) return null
  const node = findNodeById(tree, selectedId)
  if (!node) return null
  return isFolder(node) ? node.id : node.parentId
}
