import type { FileNode } from '@/types/file'
import { isFileType } from '@/types/file'
import type { Project, ProjectSource } from '@/types/project'
import { sortExplorerTree } from '@/utils/treeHelpers'

export const STORAGE_KEY = 'file-explorer-tree'
export const PROJECTS_STORAGE_KEY = 'file-explorer-projects'

const parseNode = (value: unknown): FileNode | null => {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>

  if (
    typeof record.id !== 'string' ||
    typeof record.name !== 'string' ||
    !isFileType(record.type) ||
    (record.parentId !== null && typeof record.parentId !== 'string') ||
    typeof record.createdAt !== 'number'
  ) {
    return null
  }

  const base: FileNode = {
    id: record.id,
    name: record.name,
    type: record.type,
    parentId: record.parentId as string | null,
    createdAt: record.createdAt,
    ...(typeof record.path === 'string' ? { path: record.path } : {}),
    ...(record.gitStatus === 'modified' || record.gitStatus === 'added'
      ? { gitStatus: record.gitStatus }
      : {}),
  }

  if (record.type === 'folder') {
    return {
      ...base,
      expanded: Boolean(record.expanded),
      children: Array.isArray(record.children)
        ? record.children
            .map(parseNode)
            .filter((n): n is FileNode => n !== null)
        : [],
    }
  }

  return {
    ...base,
    content: typeof record.content === 'string' ? record.content : '',
    baselineContent:
      typeof record.baselineContent === 'string'
        ? record.baselineContent
        : undefined,
  }
}

export const parseTree = (value: unknown): FileNode[] => {
  if (!Array.isArray(value)) return []
  const nodes = value.map(parseNode).filter((n): n is FileNode => n !== null)
  return sortExplorerTree(nodes)
}

const isProjectSource = (value: unknown): value is ProjectSource =>
  value === 'local' || value === 'github'

export const parseProject = (value: unknown): Project | null => {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (
    typeof record.id !== 'string' ||
    typeof record.name !== 'string' ||
    !isProjectSource(record.source) ||
    typeof record.lastOpened !== 'number'
  ) {
    return null
  }
  return {
    id: record.id,
    name: record.name,
    source: record.source,
    repoUrl: typeof record.repoUrl === 'string' ? record.repoUrl : undefined,
    branch: typeof record.branch === 'string' ? record.branch : undefined,
    tree: parseTree(record.tree),
    lastOpened: record.lastOpened,
  }
}

export const parseProjects = (value: unknown): Project[] => {
  if (!Array.isArray(value)) return []
  return value.map(parseProject).filter((p): p is Project => p !== null)
}

export const safeStorage = {
  getItem: (name: string): string | null => {
    try {
      const raw = localStorage.getItem(name)
      if (!raw) return null
      JSON.parse(raw)
      return raw
    } catch {
      return null
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      localStorage.setItem(name, value)
    } catch {
      return
    }
  },
  removeItem: (name: string): void => {
    try {
      localStorage.removeItem(name)
    } catch {
      return
    }
  },
}
