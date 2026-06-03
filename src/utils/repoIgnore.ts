const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  'coverage',
  '.cache',
  'out',
  '.turbo',
  'vendor',
])

const BINARY_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  'ico',
  'svg',
  'woff',
  'woff2',
  'ttf',
  'eot',
  'pdf',
  'zip',
  'gz',
  'tar',
  'exe',
  'dll',
  'so',
  'dylib',
  'wasm',
  'mp3',
  'mp4',
  'avi',
  'mov',
])

export const MAX_FILE_BYTES = 512 * 1024
export const MAX_FILE_COUNT = 500

export const shouldIgnorePath = (path: string): boolean => {
  const normalized = path.replace(/\\/g, '/').replace(/^\/+/, '')
  const segments = normalized.split('/')
  return segments.some(
    (seg) => IGNORED_DIRS.has(seg) || seg === '.git' || seg === '.DS_Store',
  )
}

export const isBinaryPath = (path: string): boolean => {
  const ext = path.split('.').pop()?.toLowerCase() ?? ''
  return BINARY_EXTENSIONS.has(ext)
}

export const isTextFileAllowed = (
  path: string,
  byteLength: number,
): boolean => {
  if (shouldIgnorePath(path)) return false
  if (isBinaryPath(path)) return false
  if (byteLength > MAX_FILE_BYTES) return false
  return true
}
