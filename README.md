# Storebox File Explorer

Browser-based workspace with a VS Code–style workbench: activity bar, explorer, Monaco editor, multi-project support, and GitHub repository import.

## Live demo

Replace before submit:

`https://your-deployment-url.vercel.app`

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Features

### Workbench

- Activity bar, sidebar explorer, editor tabs, status bar
- Multiple projects with switching (local workspace + imported repos)
- **Clone GitHub Repository** — import public repos via ZIP archive (browser-only)

### Explorer

- **New File / Folder** — creates in the **selected** folder (or parent of selected file); root if nothing selected
- Filter files by name
- Drag-and-drop, rename, delete, collapse all
- Git status badges: **M** modified, **A** added

### Editor

- Monaco syntax highlighting, tabs, dirty tracking, Ctrl+S save

### Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| F2 | Rename |
| Delete | Delete |
| Enter | Open file |
| Ctrl+S / Cmd+S | Save |
| Ctrl+W / Cmd+W | Close tab |
| Escape | Cancel rename |

## GitHub import

1. Click the GitHub icon in the Explorer header (or Project switcher → Clone…)
2. Paste a public URL: `https://github.com/owner/repo`
3. Optional branch via `/tree/branch-name`

Limits: up to 500 text files, 512KB each; skips `node_modules`, `.git`, binaries.

## Project structure

```
src/
  components/layout/    Workbench, ActivityBar, StatusBar
  components/explorer/  Explorer, tree, import dialog
  components/editor/    Monaco, tabs
  store/                fileStore, editorStore, projectStore
  utils/                tree, GitHub import, search
```

## Tech stack

React · TypeScript · Vite · Tailwind · Zustand · Monaco · fflate · Lucide

## Notes

- Phase 2: read-only GitHub import + project switching
- Phase 3 (planned): backend clone, commit, push
