# Markflow

A polished, private Markdown and Mermaid editor built with Next.js App Router, TypeScript, and Tailwind CSS. It can open local Markdown files, provides a live GFM preview, sanitized Mermaid SVG rendering, local autosave, persisted writing and preview settings, an OS-initialized light/dark toggle with persisted choices, and exact Markdown export.

## Requirements

- Node.js 20.9 or later
- npm

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Drafts, theme preferences, and settings are stored only in your browser's local storage. The Settings cog controls editor and preview font sizes, line spacing, word wrap, spellcheck, and word/line statistics; Reset defaults restores the original writing experience.

On desktop, the divider follows the pointer smoothly, with a progressive frosted fade as either pane nears collapse; release it to snap to the nearest 0/25/50/75/100% point. The endpoint layouts collapse Markdown or Preview into a slim vertical rail while keeping the active pane independently scrollable; click the rail to reopen that pane. The divider also supports Arrow keys, Home/End, and double-click, and the snapped layout is restored on reload. Mobile keeps its native Edit/Preview one-pane switcher.

## Commands

```bash
npm run dev        # Start the development server
npm run lint       # Run ESLint
npm run typecheck  # Check TypeScript
npm test           # Run unit and component tests
npm run test:e2e   # Run Playwright browser tests
npm run build      # Create a production build
npm start          # Serve the production build
```

Playwright browsers may need to be installed once with `npx playwright install chromium` before running the end-to-end suite.

## Safety and privacy

Raw HTML in Markdown is never passed through to the page. Markdown uses a restrictive sanitization schema, while Mermaid runs in strict security mode and its generated SVG is sanitized again before display. No document content is sent to a server.
