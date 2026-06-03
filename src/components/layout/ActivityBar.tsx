import { memo } from 'react'
import { Files } from 'lucide-react'

export const ActivityBar = memo(function ActivityBar() {
  return (
    <nav
      className="flex w-12 shrink-0 flex-col items-center border-r border-vsc-border bg-vsc-activity py-1"
      aria-label="Activity Bar"
    >
      <button
        type="button"
        className="relative flex h-12 w-12 items-center justify-center text-vsc-text"
        aria-label="Explorer"
        aria-current="page"
        title="Explorer"
      >
        <span
          className="absolute left-0 h-full w-0.5 bg-vsc-text"
          aria-hidden
        />
        <Files className="h-6 w-6" strokeWidth={1.25} />
      </button>
    </nav>
  )
})
