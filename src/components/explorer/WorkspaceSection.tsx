import { memo, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { useProjectStore } from '@/store/projectStore'

interface WorkspaceSectionProps {
  open: boolean
  onToggle: () => void
  children: ReactNode
}

export const WorkspaceSection = memo(function WorkspaceSection({
  open,
  onToggle,
  children,
}: WorkspaceSectionProps) {
  const active = useProjectStore((s) => s.getActiveProject())
  const label = active?.source === 'github' ? 'Repository' : 'Workspace'

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <button
        type="button"
        className="flex h-[22px] shrink-0 items-center gap-1 px-3 text-left text-[11px] font-semibold uppercase tracking-wider text-vsc-label hover:bg-vsc-hover"
        onClick={onToggle}
        aria-expanded={open}
      >
        <ChevronRight
          className={`h-4 w-4 shrink-0 text-vsc-muted transition-transform duration-150 ${
            open ? 'rotate-90' : ''
          }`}
          strokeWidth={1.5}
        />
        {label}
      </button>
      <div className="tree-collapse min-h-0 flex-1" data-open={open}>
        <div className="tree-collapse-inner flex min-h-0 flex-col">
          {children}
        </div>
      </div>
    </div>
  )
})
