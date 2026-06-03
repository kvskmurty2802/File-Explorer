import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { safeStorage } from '@/utils/localStorage'

export const SESSION_STORAGE_KEY = 'file-explorer-session'

interface EditorStore {
  openTabIds: string[]
  activeTabId: string | null
  searchQuery: string
  openTab: (id: string) => void
  closeTab: (id: string) => void
  closeOtherTabs: (keepId: string) => void
  closeAllTabs: () => void
  setActiveTab: (id: string) => void
  setSearchQuery: (query: string) => void
  closeTabsForIds: (ids: string[]) => void
}

const pruneTabs = (
  openTabIds: string[],
  activeTabId: string | null,
  removeIds: Set<string>,
): { openTabIds: string[]; activeTabId: string | null } => {
  const nextTabs = openTabIds.filter((id) => !removeIds.has(id))
  let nextActive = activeTabId
  if (activeTabId && removeIds.has(activeTabId)) {
    const closedIndex = openTabIds.indexOf(activeTabId)
    const neighbor =
      nextTabs[closedIndex] ?? nextTabs[closedIndex - 1] ?? null
    nextActive = neighbor
  }
  return { openTabIds: nextTabs, activeTabId: nextActive }
}

export const useEditorStore = create<EditorStore>()(
  persist(
    (set, get) => ({
      openTabIds: [],
      activeTabId: null,
      searchQuery: '',

      openTab: (id) =>
        set((state) => {
          const exists = state.openTabIds.includes(id)
          return {
            openTabIds: exists ? state.openTabIds : [...state.openTabIds, id],
            activeTabId: id,
          }
        }),

      closeTab: (id) =>
        set((state) =>
          pruneTabs(state.openTabIds, state.activeTabId, new Set([id])),
        ),

      closeOtherTabs: (keepId) =>
        set((state) => ({
          openTabIds: state.openTabIds.filter((tabId) => tabId === keepId),
          activeTabId: keepId,
        })),

      closeAllTabs: () => set({ openTabIds: [], activeTabId: null }),

      setActiveTab: (id) => {
        if (!get().openTabIds.includes(id)) return
        set({ activeTabId: id })
      },

      setSearchQuery: (query) => set({ searchQuery: query }),

      closeTabsForIds: (ids) =>
        set((state) =>
          pruneTabs(state.openTabIds, state.activeTabId, new Set(ids)),
        ),
    }),
    {
      name: SESSION_STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        openTabIds: state.openTabIds,
        activeTabId: state.activeTabId,
      }),
    },
  ),
)

export type { EditorStore }
