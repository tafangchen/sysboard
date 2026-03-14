# Sysboard

A fast, minimalist diagramming tool built for system design interviews. Draw architecture diagrams in seconds — no sign-up, no clutter, auto-saved locally.

![Sysboard](public/favicon.svg)

## Features

- **Shapes** — Rectangle (double-click), Circle (`C`), Note (`T`)
- **Arrows** — drag from any node anchor; hold `Shift` for bidirectional
- **Sketchy style** — hand-drawn look powered by rough.js, or switch to clean mode
- **Multi-select** — drag a selection rect, then move/delete/recolor as a group
- **Notes panel** — floating scratchpad for requirements, NFRs, estimates (`N`)
- **Auto-save** — layout persists in localStorage across refreshes
- **Export / Import** — download layout as JSON, reload it later
- **Undo / Redo** — full history (`⌘Z` / `⌘⇧Z`)

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `double-click` canvas | New rectangle |
| `C` | New circle |
| `T` | New note |
| `Shift` + drag anchor | Bidirectional arrow |
| `⌘⇧D` | Duplicate selected |
| `⌫` | Delete selected |
| `Space` + drag | Pan canvas |
| `Arrow keys` | Nudge selected (2px) |
| `Shift` + Arrow keys | Nudge selected (10px) |
| `⌘Z` / `⌘⇧Z` | Undo / Redo |
| `N` | Toggle notes panel |
| `Escape` | Cancel / deselect |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Tech Stack

- [React 18](https://react.dev) + [Vite 5](https://vitejs.dev)
- SVG renderer — no canvas library
- [Rough.js](https://roughjs.com) for the hand-drawn style
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) for tests

## Running Tests

```bash
npm test
```

## Deployment

Deployed on [Vercel](https://vercel.com). Connect the repo and it auto-deploys on every push to `master` — no config needed.
