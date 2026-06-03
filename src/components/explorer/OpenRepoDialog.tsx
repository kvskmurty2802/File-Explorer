import { memo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useProjectStore } from '@/store/projectStore'

interface OpenRepoDialogProps {
  open: boolean
  onClose: () => void
}

export const OpenRepoDialog = memo(function OpenRepoDialog({
  open,
  onClose,
}: OpenRepoDialogProps) {
  const [url, setUrl] = useState('https://github.com/')
  const importStatus = useProjectStore((s) => s.importStatus)
  const importError = useProjectStore((s) => s.importError)
  const importFromGitHub = useProjectStore((s) => s.importFromGitHub)

  if (!open) return null

  const loading = importStatus === 'loading'

  const handleImport = async () => {
    try {
      await importFromGitHub(url)
      onClose()
      setUrl('https://github.com/')
    } catch {
      // error stored in projectStore
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="presentation"
      onClick={loading ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="open-repo-title"
        className="w-full max-w-md rounded-lg border border-vsc-border bg-vsc-sidebar p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="open-repo-title" className="text-[14px] font-semibold text-vsc-text">
          Clone GitHub Repository
        </h2>
        <p className="mt-2 text-[12px] leading-relaxed text-vsc-muted">
          Public repositories only. Imports up to 500 text files (512KB each).
          Skips node_modules, .git, and binaries.
        </p>
        <label className="mt-4 block text-[12px] text-vsc-label">
          Repository URL
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://github.com/owner/repo"
            disabled={loading}
            className="mt-1 w-full rounded-sm border border-vsc-border bg-vsc-bg px-2 py-1.5 text-[13px] text-vsc-text outline-none focus:border-vsc-accent disabled:opacity-60"
          />
        </label>
        {importError && (
          <p className="mt-2 text-[12px] text-[#f14c4c]" role="alert">
            {importError}
          </p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            disabled={loading}
            className="rounded px-3 py-1.5 text-[13px] text-vsc-text hover:bg-vsc-hover disabled:opacity-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading || !url.trim()}
            className="flex items-center gap-2 rounded bg-vsc-accent px-3 py-1.5 text-[13px] text-white hover:opacity-90 disabled:opacity-50"
            onClick={handleImport}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Import
          </button>
        </div>
      </div>
    </div>
  )
})
