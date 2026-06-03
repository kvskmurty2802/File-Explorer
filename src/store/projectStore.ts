import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { v4 as uuid } from 'uuid'
import type { Project } from '@/types/project'
import {
  safeStorage,
  PROJECTS_STORAGE_KEY,
  STORAGE_KEY,
  parseTree,
  parseProjects,
} from '@/utils/localStorage'
import { importGitHubRepo } from '@/utils/importGitHubRepo'
import { useFileStore } from '@/store/fileStore'
import { useEditorStore } from '@/store/editorStore'

export type ImportStatus = 'idle' | 'loading' | 'error'

interface ProjectStore {
  projects: Project[]
  activeProjectId: string | null
  importStatus: ImportStatus
  importError: string | null
  initialized: boolean
  ensureLocalProject: () => void
  syncActiveTree: (tree: import('@/types/file').FileNode[]) => void
  importFromGitHub: (url: string) => Promise<void>
  switchProject: (id: string) => void
  getActiveProject: () => Project | null
}

const createLocalProject = (tree: import('@/types/file').FileNode[] = []): Project => ({
  id: uuid(),
  name: 'Local Workspace',
  source: 'local',
  tree,
  lastOpened: Date.now(),
})

const resetEditor = () => {
  useEditorStore.getState().closeAllTabs()
  useEditorStore.setState({ searchQuery: '' })
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: [],
      activeProjectId: null,
      importStatus: 'idle',
      importError: null,
      initialized: false,

      getActiveProject: () => {
        const { projects, activeProjectId } = get()
        if (!activeProjectId) return null
        return projects.find((p) => p.id === activeProjectId) ?? null
      },

      syncActiveTree: (tree) => {
        const { activeProjectId, projects } = get()
        if (!activeProjectId) return
        set({
          projects: projects.map((p) =>
            p.id === activeProjectId ? { ...p, tree } : p,
          ),
        })
      },

      ensureLocalProject: () => {
        const { projects, activeProjectId, initialized } = get()
        if (initialized && projects.length > 0) {
          const active =
            projects.find((p) => p.id === activeProjectId) ?? projects[0]!
          if (useFileStore.getState().tree.length === 0 && active.tree.length > 0) {
            useFileStore.getState().loadWorkspace(active.tree)
          }
          return
        }

        if (projects.length === 0) {
          const legacyRaw = safeStorage.getItem(STORAGE_KEY)
          let legacyTree: import('@/types/file').FileNode[] = []
          if (legacyRaw) {
            try {
              const parsed = JSON.parse(legacyRaw) as { state?: { tree?: unknown } }
              legacyTree = parseTree(parsed.state?.tree)
            } catch {
              legacyTree = []
            }
          }

          const local = createLocalProject(legacyTree)
          set({
            projects: [local],
            activeProjectId: local.id,
            initialized: true,
          })
          useFileStore.getState().loadWorkspace(local.tree)
          return
        }

        const active =
          projects.find((p) => p.id === activeProjectId) ?? projects[0]!
        set({
          activeProjectId: active.id,
          initialized: true,
        })
        useFileStore.getState().loadWorkspace(active.tree)
      },

      switchProject: (id) => {
        const { projects, activeProjectId } = get()
        if (id === activeProjectId) return

        const currentTree = useFileStore.getState().tree
        get().syncActiveTree(currentTree)

        const target = projects.find((p) => p.id === id)
        if (!target) return

        set({
          activeProjectId: id,
          projects: projects.map((p) =>
            p.id === id ? { ...p, lastOpened: Date.now() } : p,
          ),
        })

        resetEditor()
        useFileStore.getState().loadWorkspace(target.tree)
      },

      importFromGitHub: async (url) => {
        set({ importStatus: 'loading', importError: null })
        try {
          const currentTree = useFileStore.getState().tree
          get().syncActiveTree(currentTree)

          const result = await importGitHubRepo(url)
          const project: Project = {
            id: uuid(),
            name: result.name,
            source: 'github',
            repoUrl: result.repoUrl,
            branch: result.branch,
            tree: result.tree,
            lastOpened: Date.now(),
          }

          set((state) => ({
            projects: [project, ...state.projects],
            activeProjectId: project.id,
            importStatus: 'idle',
            importError: null,
          }))

          resetEditor()
          useFileStore.getState().loadWorkspace(project.tree)
        } catch (err) {
          const message =
            err instanceof Error ? err.message : 'Failed to import repository'
          set({ importStatus: 'error', importError: message })
          throw err
        }
      },
    }),
    {
      name: PROJECTS_STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        projects: state.projects,
        activeProjectId: state.activeProjectId,
      }),
      merge: (persisted, current) => {
        const data = persisted as {
          projects?: unknown
          activeProjectId?: string | null
        }
        return {
          ...current,
          projects: parseProjects(data.projects),
          activeProjectId:
            typeof data.activeProjectId === 'string'
              ? data.activeProjectId
              : null,
        }
      },
    },
  ),
)

export type { ProjectStore }
