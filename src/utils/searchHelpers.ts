import type { FileNode } from '@/types/file'
import { isFolder } from '@/types/file'

const normalizeQuery = (query: string): string => query.trim().toLowerCase()

const nameMatches = (name: string, query: string): boolean =>
  name.toLowerCase().includes(query)

const filterNodes = (nodes: FileNode[], query: string): FileNode[] => {
  const result: FileNode[] = []

  for (const node of nodes) {
    if (isFolder(node)) {
      const filteredChildren = filterNodes(node.children ?? [], query)
      const folderNameMatch = nameMatches(node.name, query)
      if (folderNameMatch || filteredChildren.length > 0) {
        result.push({
          ...node,
          expanded: true,
          children: filteredChildren,
        })
      }
      continue
    }

    if (nameMatches(node.name, query)) result.push(node)
  }

  return result
}

export const filterTreeByName = (tree: FileNode[], query: string): FileNode[] => {
  const q = normalizeQuery(query)
  if (!q) return tree
  return filterNodes(tree, q)
}

export const nameMatchesQuery = (name: string, query: string): boolean => {
  const q = normalizeQuery(query)
  if (!q) return false
  return nameMatches(name, q)
}
