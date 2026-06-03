import { useEffect } from 'react'
import { useFileStore } from '@/store/fileStore'
import { useEditorStore } from '@/store/editorStore'
import { findNodeById } from '@/utils/treeHelpers'
import { isFolder } from '@/types/file'

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return true
  if (target.isContentEditable) return true
  return false
}

export const useKeyboardShortcuts = () => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useFileStore.getState()
      const editor = useEditorStore.getState()

      if (store.renamingId) {
        if (e.key === 'Escape') {
          e.preventDefault()
          store.cancelRename()
        }
        return
      }

      const inMonaco =
        e.target instanceof HTMLElement &&
        Boolean(e.target.closest('.monaco-editor'))

      if (inMonaco && !e.ctrlKey && !e.metaKey) return

      if (isEditableTarget(e.target) && !e.ctrlKey && !e.metaKey) {
        return
      }

      const mod = e.ctrlKey || e.metaKey
      const selectedId = store.selectedId

      if (mod && e.key === 's') {
        e.preventDefault()
        if (editor.activeTabId) store.saveFile(editor.activeTabId)
        return
      }

      if (mod && e.key === 'w') {
        e.preventDefault()
        if (editor.activeTabId) editor.closeTab(editor.activeTabId)
        return
      }

      if (e.key === 'F2' && selectedId) {
        e.preventDefault()
        store.startRename(selectedId)
        return
      }

      if (e.key === 'Delete' && selectedId) {
        const node = findNodeById(store.tree, selectedId)
        if (!node) return
        e.preventDefault()
        if (isFolder(node)) store.requestDelete(node)
        else store.deleteNode(selectedId)
        return
      }

      if (e.key === 'Enter' && selectedId) {
        const node = findNodeById(store.tree, selectedId)
        if (!node || isFolder(node)) return
        e.preventDefault()
        editor.openTab(selectedId)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
