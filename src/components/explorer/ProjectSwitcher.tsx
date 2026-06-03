import { memo, useState, useRef, useEffect } from 'react'
import { ChevronDown, FolderGit2, HardDrive } from 'lucide-react'
import { useProjectStore } from '@/store/projectStore'

interface ProjectSwitcherProps {
  onOpenRepo: () => void
}

export const ProjectSwitcher = memo(function ProjectSwitcher({
  onOpenRepo,
}: ProjectSwitcherProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const projects = useProjectStore((s) => s.projects)
  const activeProjectId = useProjectStore((s) => s.activeProjectId)
  const switchProject = useProjectStore((s) => s.switchProject)
  const active = useProjectStore((s) => s.getActiveProject())

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const title = active?.name ?? 'Local Workspace'

  return (
    <div ref={ref} className="relative shrink-0 border-b border-vsc-border px-2 py-1.5">
      <button
        type="button"
        className="flex w-full items-center gap-1.5 rounded-sm px-1 py-1 text-left text-[12px] text-vsc-text hover:bg-vsc-hover"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        {active?.source === 'github' ? (
          <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-vsc-muted" />
        ) : (
          <HardDrive className="h-3.5 w-3.5 shrink-0 text-vsc-muted" />
        )}
        <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-vsc-muted transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute left-2 right-2 top-full z-40 mt-0.5 max-h-48 overflow-y-auto rounded-md border border-vsc-border bg-vsc-sidebar py-1 shadow-lg vsc-scrollbar"
        >
          {projects.map((project) => (
            <li key={project.id} role="option" aria-selected={project.id === activeProjectId}>
              <button
                type="button"
                className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12px] hover:bg-vsc-hover ${
                  project.id === activeProjectId
                    ? 'bg-vsc-active text-vsc-text'
                    : 'text-vsc-text'
                }`}
                onClick={() => {
                  switchProject(project.id)
                  setOpen(false)
                }}
              >
                {project.source === 'github' ? (
                  <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-vsc-muted" />
                ) : (
                  <HardDrive className="h-3.5 w-3.5 shrink-0 text-vsc-muted" />
                )}
                <span className="truncate">{project.name}</span>
              </button>
            </li>
          ))}
          <li className="my-1 border-t border-vsc-border" role="separator" />
          <li>
            <button
              type="button"
              className="w-full px-3 py-1.5 text-left text-[12px] text-vsc-accent hover:bg-vsc-hover"
              onClick={() => {
                setOpen(false)
                onOpenRepo()
              }}
            >
              Clone GitHub Repository…
            </button>
          </li>
        </ul>
      )}
    </div>
  )
})
