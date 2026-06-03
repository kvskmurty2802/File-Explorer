import { memo } from 'react'
import { useEditorStore } from '@/store/editorStore'

interface ExplorerFilterProps {
  onClearFilter?: () => void
}

export const ExplorerFilter = memo(function ExplorerFilter({
  onClearFilter,
}: ExplorerFilterProps) {
  const searchQuery = useEditorStore((s) => s.searchQuery)
  const setSearchQuery = useEditorStore((s) => s.setSearchQuery)

  return (
    <div className="shrink-0 px-3 pb-2">
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Filter files…"
        aria-label="Filter files"
        className="w-full rounded-sm border border-transparent bg-vsc-bg/60 px-2 py-1 text-[12px] text-vsc-text outline-none placeholder:text-vsc-muted focus:border-vsc-accent/50"
      />
      {searchQuery && onClearFilter && (
        <button
          type="button"
          className="sr-only"
          onClick={onClearFilter}
        >
          Clear filter
        </button>
      )}
    </div>
  )
})
