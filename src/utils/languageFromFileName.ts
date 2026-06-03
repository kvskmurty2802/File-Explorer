export const languageFromFileName = (name: string): string => {
  const lower = name.toLowerCase()
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : ''

  switch (ext) {
    case 'ts':
    case 'tsx':
      return 'typescript'
    case 'js':
    case 'jsx':
    case 'mjs':
    case 'cjs':
      return 'javascript'
    case 'json':
      return 'json'
    case 'css':
    case 'scss':
    case 'less':
      return 'css'
    case 'html':
    case 'htm':
      return 'html'
    case 'md':
    case 'mdx':
      return 'markdown'
    case 'yaml':
    case 'yml':
      return 'yaml'
    case 'xml':
    case 'svg':
      return 'xml'
    case 'sql':
      return 'sql'
    case 'sh':
    case 'bash':
      return 'shell'
    case 'py':
      return 'python'
    case 'rs':
      return 'rust'
    case 'go':
      return 'go'
    case 'vue':
      return 'html'
    default:
      if (lower === 'dockerfile') return 'dockerfile'
      if (lower.endsWith('.env') || lower === '.env') return 'ini'
      return 'plaintext'
  }
}
