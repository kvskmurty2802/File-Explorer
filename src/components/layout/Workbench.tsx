import { ExplorerView } from '@/components/explorer/ExplorerView'
import { EditorPane } from '@/components/editor/EditorPane'
import { ActivityBar } from './ActivityBar'
import { StatusBar } from './StatusBar'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'

export default function Workbench() {
  useKeyboardShortcuts()

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-vsc-bg text-vsc-text antialiased">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityBar />
        <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-vsc-border bg-vsc-sidebar">
          <ExplorerView />
        </aside>
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <EditorPane />
        </main>
      </div>
      <StatusBar />
    </div>
  )
}
