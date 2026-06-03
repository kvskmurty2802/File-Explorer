import { unzipSync } from 'fflate'
import type { FileNode } from '@/types/file'
import { buildArchiveUrl, parseGitHubUrl } from '@/utils/githubUrl'
import {
  isTextFileAllowed,
  MAX_FILE_COUNT,
} from '@/utils/repoIgnore'
import { buildTreeFromPaths } from '@/utils/buildTreeFromPaths'

export interface ImportResult {
  tree: FileNode[]
  name: string
  repoUrl: string
  branch: string
}

const decodeText = (bytes: Uint8Array): string => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return ''
  }
}

const stripArchiveRoot = (
  files: Record<string, Uint8Array>,
): Record<string, Uint8Array> => {
  const paths = Object.keys(files).filter((p) => !p.endsWith('/'))
  if (paths.length === 0) return files

  const first = paths[0]!
  const slash = first.indexOf('/')
  if (slash === -1) return files

  const prefix = first.slice(0, slash + 1)
  const allSharePrefix = paths.every((p) => p.startsWith(prefix))
  if (!allSharePrefix) return files

  const stripped: Record<string, Uint8Array> = {}
  for (const [path, data] of Object.entries(files)) {
    if (path.startsWith(prefix)) {
      const next = path.slice(prefix.length)
      if (next) stripped[next] = data
    }
  }
  return stripped
}

export const importGitHubRepo = async (urlInput: string): Promise<ImportResult> => {
  const parsed = parseGitHubUrl(urlInput)
  if (!parsed) {
    throw new Error('Invalid GitHub URL. Use https://github.com/owner/repo')
  }

  const { owner, repo } = parsed
  let branch = parsed.branch
  let archiveUrl = buildArchiveUrl(owner, repo, branch)

  let response = await fetch(archiveUrl)
  if (!response.ok && branch === 'main') {
    archiveUrl = buildArchiveUrl(owner, repo, 'master')
    response = await fetch(archiveUrl)
    if (response.ok) branch = 'master'
  }

  if (!response.ok) {
    throw new Error(
      `Could not download repository (HTTP ${response.status}). Check the URL and branch.`,
    )
  }

  const buffer = await response.arrayBuffer()
  const unzipped = unzipSync(new Uint8Array(buffer))
  const stripped = stripArchiveRoot(unzipped)

  const entries: { path: string; content: string }[] = []

  for (const [path, bytes] of Object.entries(stripped)) {
    if (path.endsWith('/')) continue
    if (!isTextFileAllowed(path, bytes.byteLength)) continue

    const content = decodeText(bytes)
    if (!content && bytes.byteLength > 0) continue

    entries.push({ path, content })
    if (entries.length > MAX_FILE_COUNT) {
      throw new Error(
        `Repository has too many text files (limit ${MAX_FILE_COUNT}). Try a smaller repo.`,
      )
    }
  }

  if (entries.length === 0) {
    throw new Error('No readable text files found in this repository.')
  }

  const tree = buildTreeFromPaths(entries)
  const repoUrl = `https://github.com/${owner}/${repo}`

  return {
    tree,
    name: repo,
    repoUrl,
    branch,
  }
}
