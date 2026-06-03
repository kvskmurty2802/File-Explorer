export interface ParsedGitHubUrl {
  owner: string
  repo: string
  branch: string
}

export const parseGitHubUrl = (input: string): ParsedGitHubUrl | null => {
  const trimmed = input.trim().replace(/\/$/, '')

  let owner: string | undefined
  let repo: string | undefined
  let branch = 'main'

  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed)
      if (!url.hostname.replace(/^www\./, '').endsWith('github.com')) {
        return null
      }
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts.length < 2) return null
      owner = parts[0]
      repo = parts[1]!.replace(/\.git$/, '')
      if (parts[2] === 'tree' && parts[3]) {
        branch = parts[3]
      }
    } else if (trimmed.includes('/')) {
      const parts = trimmed.split('/').filter(Boolean)
      if (parts.length < 2) return null
      owner = parts[0]
      repo = parts[1]!.replace(/\.git$/, '')
      if (parts[2] === 'tree' && parts[3]) {
        branch = parts[3]
      }
    } else {
      return null
    }
  } catch {
    return null
  }

  if (!owner || !repo) return null
  return { owner, repo, branch }
}

export const buildArchiveUrl = (
  owner: string,
  repo: string,
  branch: string,
): string =>
  `https://github.com/${owner}/${repo}/archive/refs/heads/${branch}.zip`
