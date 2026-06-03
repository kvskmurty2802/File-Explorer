import type { FileNode } from '@/types/file'

export type ProjectSource = 'local' | 'github'

export interface Project {
  id: string
  name: string
  source: ProjectSource
  repoUrl?: string
  branch?: string
  tree: FileNode[]
  lastOpened: number
}
