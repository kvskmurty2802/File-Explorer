import {
  File,
  FileCode2,
  FileJson2,
  FileText,
  FileImage,
  Settings,
  Database,
  Braces,
  Terminal,
  Lock,
  BookOpen,
  Container,
  Folder,
  FolderOpen,
  FolderCode,
  FolderGit2,
  Package,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type IconSpec = { Icon: LucideIcon; className: string }

export const getFileIcon = (name: string): IconSpec => {
  const lower = name.toLowerCase()
  const ext = lower.includes('.') ? lower.split('.').pop() ?? '' : ''

  if (lower === 'readme.md' || lower === 'readme') {
    return { Icon: BookOpen, className: 'text-[#519aba]' }
  }
  if (lower === 'dockerfile') {
    return { Icon: Container, className: 'text-[#0db7ed]' }
  }
  if (lower === '.env' || lower.endsWith('.env')) {
    return { Icon: Lock, className: 'text-[#ecd247]' }
  }
  if (lower === 'package.json' || lower === 'package-lock.json') {
    return { Icon: Settings, className: 'text-[#e37933]' }
  }

  switch (ext) {
    case 'tsx':
    case 'ts':
      return { Icon: FileCode2, className: 'text-[#519aba]' }
    case 'jsx':
    case 'js':
    case 'mjs':
    case 'cjs':
      return { Icon: FileCode2, className: 'text-[#f1e05a]' }
    case 'json':
      return { Icon: FileJson2, className: 'text-[#cbcb41]' }
    case 'md':
    case 'mdx':
      return { Icon: FileText, className: 'text-[#519aba]' }
    case 'css':
    case 'scss':
    case 'less':
      return { Icon: FileCode2, className: 'text-[#563d7c]' }
    case 'html':
    case 'htm':
      return { Icon: FileCode2, className: 'text-[#e34c26]' }
    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'svg':
    case 'gif':
    case 'webp':
      return { Icon: FileImage, className: 'text-[#a074c4]' }
    case 'py':
      return { Icon: FileCode2, className: 'text-[#3572A5]' }
    case 'yaml':
    case 'yml':
      return { Icon: FileText, className: 'text-[#cb171e]' }
    case 'xml':
      return { Icon: FileCode2, className: 'text-[#e37933]' }
    case 'sql':
      return { Icon: Database, className: 'text-[#e38c00]' }
    case 'sh':
    case 'bash':
      return { Icon: Terminal, className: 'text-[#89e051]' }
    case 'rs':
      return { Icon: Braces, className: 'text-[#dea584]' }
    case 'go':
      return { Icon: FileCode2, className: 'text-[#00ADD8]' }
    case 'vue':
      return { Icon: FileCode2, className: 'text-[#41b883]' }
    case 'lock':
      return { Icon: Lock, className: 'text-[#6d8086]' }
    default:
      if (lower === '.gitignore' || lower.endsWith('gitignore')) {
        return { Icon: Settings, className: 'text-[#f14c4c]' }
      }
      return { Icon: File, className: 'text-vsc-icon-file' }
  }
}

export const getFolderIcon = (name: string, expanded: boolean): IconSpec => {
  const lower = name.toLowerCase()

  if (lower === 'src' || lower === 'lib' || lower === 'app') {
    return {
      Icon: expanded ? FolderCode : FolderCode,
      className: 'text-[#519aba]',
    }
  }
  if (lower === 'components' || lower === 'hooks' || lower === 'utils') {
    return {
      Icon: expanded ? FolderOpen : Folder,
      className: 'text-[#c5c5c5]',
    }
  }
  if (lower === 'node_modules' || lower === 'dist' || lower === 'build') {
    return {
      Icon: expanded ? Package : Package,
      className: 'text-[#6d8086]',
    }
  }
  if (lower === '.github' || lower === '.git') {
    return {
      Icon: expanded ? FolderGit2 : FolderGit2,
      className: 'text-[#f14c4c]',
    }
  }

  return {
    Icon: expanded ? FolderOpen : Folder,
    className: 'text-vsc-icon-folder',
  }
}
