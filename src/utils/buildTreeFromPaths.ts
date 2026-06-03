import { v4 as uuid } from 'uuid'
import type { FileNode } from '@/types/file'
import { sortExplorerTree } from '@/utils/treeHelpers'

export interface PathEntry {
  path: string
  content: string
}

export const buildTreeFromPaths = (entries: PathEntry[]): FileNode[] => {
  const root: FileNode[] = []
  const folders = new Map<string, FileNode>()

  const sorted = [...entries].sort((a, b) =>
    a.path.localeCompare(b.path, undefined, { sensitivity: 'base' }),
  )

  for (const { path, content } of sorted) {
    const normalized = path.replace(/\\/g, '/').replace(/^\/+/, '')
    const segments = normalized.split('/')
    const fileName = segments.pop()
    if (!fileName) continue

    let parentChildren = root
    let parentId: string | null = null
    let acc = ''

    for (const segment of segments) {
      acc = acc ? `${acc}/${segment}` : segment
      let folder = folders.get(acc)
      if (!folder) {
        folder = {
          id: uuid(),
          name: segment,
          type: 'folder',
          parentId,
          path: acc,
          createdAt: Date.now(),
          expanded: true,
          children: [],
        }
        folders.set(acc, folder)
        parentChildren.push(folder)
      }
      parentId = folder.id
      parentChildren = folder.children!
    }

    parentChildren.push({
      id: uuid(),
      name: fileName,
      type: 'file',
      parentId,
      path: normalized,
      createdAt: Date.now(),
      content,
      baselineContent: content,
    })
  }

  return sortExplorerTree(root)
}
