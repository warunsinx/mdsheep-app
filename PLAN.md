```markdown
# Markdown + Mermaid Editor — Implementation Plan

## 1. Overview
A single-page Next.js (App Router) + TypeScript + Tailwind app: a Markdown editor with a live, XSS-safe preview supporting Mermaid diagrams. Responsive: side-by-side on desktop, tab-switched full-screen on mobile. Persisted theme (light/dark/system) and autosaved draft. Export to `.md`. Restrained, Vercel-inspired UI (neutral grays, single accent, generous whitespace, subtle borders, no shadows-heavy chrome).

## 2. Tech Stack & Packages
- **Framework**: `next` (App Router), `react`, `react-dom`, `typescript`
- **Styling**: `tailwindcss`, `postcss`, `autoprefixer`, `tailwindcss-typography` (`@tailwindcss/typography` for prose preview styling)
- **Markdown pipeline**: `remark`, `remark-parse`, `remark-gfm`, `remark-rehype`, `rehype-sanitize` (XSS safety), `rehype-stringify`, `rehype-raw` (only if needed pre-sanitize), `unified`
  - Alternative simpler path: `react-markdown` + `remark-gfm` + `rehype-sanitize` (custom schema extending `hast-util-sanitize` defaults to allow Mermaid code fences). **Chosen**: `react-markdown` for simplicity + direct React tree (avoids `dangerouslySetInnerHTML` except inside the Mermaid renderer itself, which sanitizes SVG output).
- **Mermaid**: `mermaid` (client-only render to SVG string, injected via a controlled component after sanitizing SVG output with `dompurify`)
- **Sanitization**: `dompurify` (used specifically to sanitize Mermaid's generated SVG before injection); `rehype-sanitize` covers the rest of the Markdown HTML.
- **Icons**: `lucide-react` (small, tree-shakable, matches restrained aesthetic)
- **Utilities**: `clsx` for conditional classes
- **Dev/test**: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `@playwright/test` (E2E + basic a11y/visual smoke), `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`

No state library needed — local component state + `localStorage` + React Context for theme is sufficient.

## 3. File Structure
```
markdown-mermaid-editor/
├─ app/
│  ├─ layout.tsx                 # Root layout, ThemeProvider, font, html data-theme attr
│  ├─ page.tsx                   # Renders <EditorLayout />
│  └─ globals.css                # Tailwind directives + CSS vars for theme tokens
├─ components/
│  ├─ EditorLayout.tsx            # Orchestrates state, desktop split / mobile tabs
│  ├─ EditorPane.tsx               # <textarea> based editor, line-count/word-count
│  ├─ PreviewPane.tsx              # ReactMarkdown renderer, XSS-safe pipeline
│  ├─ MermaidBlock.tsx             # Client component: renders one mermaid code block to SVG
│  ├─ Toolbar.tsx                  # App bar: title, mobile Edit/Preview toggle, theme switch, export
│  ├─ ThemeToggle.tsx              # Light/Dark/System cycle button (+ icon per state)
│  ├─ ExportButton.tsx             # Triggers .md Blob download
│  └─ SaveStatusIndicator.tsx      # "Saved" / "Saving…" / "Unsaved" pill
├─ lib/
│  ├─ markdown.ts                  # unified/react-markdown config, sanitize schema
│  ├─ storage.ts                   # localStorage get/set/debounce helpers, keys, versioning
│  ├─ theme.ts                     # theme resolution (system media query + persisted pref)
│  └─ constants.ts                 # storage keys, default doc, debounce ms
├─ context/
│  └─ ThemeContext.tsx             # Provider + useTheme() hook
├─ hooks/
│  ├─ useAutosave.ts                # debounced localStorage persistence + status
│  ├─ useMediaQuery.ts              # generic matchMedia hook (used for system theme + mobile breakpoint)
│  └─ useViewMode.ts                # desktop vs mobile edit/preview mode state
├─ tests/
│  ├─ unit/
│  │  ├─ markdown.test.ts           # sanitize strips <script>, keeps GFM tables/task lists
│  │  ├─ storage.test.ts            # autosave debounce, load/save round-trip, corrupt data fallback
│  │  └─ theme.test.ts              # system/light/dark resolution logic
│  ├─ component/
│  │  ├─ EditorLayout.test.tsx      # typing updates preview; mobile tab switch shows correct pane
│  │  ├─ ThemeToggle.test.tsx       # cycles + persists + applies data-theme attr
│  │  ├─ ExportButton.test.tsx      # Blob/download invoked with correct filename & content
│  │  └─ MermaidBlock.test.tsx      # valid diagram renders svg; invalid shows readable error, no crash
│  └─ e2e/
│     ├─ desktop.spec.ts            # split view visible, live sync, keyboard shortcuts, a11y tree
│     ├─ mobile.spec.ts             # viewport emulation, Edit/Preview toggle behavior
│     └─ persistence.spec.ts        # reload retains content + theme
├─ public/
├─ tailwind.config.ts
├─ postcss.config.js
├─ next.config.ts
├─ tsconfig.json
├─ vitest.config.ts
├─ playwright.config.ts
├─ package.json
└─ README.md
```

## 4. Layout & Responsive Behavior
- Breakpoint: Tailwind `md` (768px) as the desktop/mobile split point, driven by `useMediaQuery('(min-width: 768px)')` (not pure CSS) so JS state (`viewMode`) and DOM stay in sync for the mobile tab logic.
- **Desktop (`≥ md`)**: `grid grid-cols-2` — `EditorPane` left, `PreviewPane` right, both independently scrollable, divided by a 1px `border-neutral-200 dark:border-neutral-800`. Toolbar spans full width above.
- **Mobile (`< md`)**: single pane fills viewport under toolbar; `Toolbar` shows an **Edit/Preview** segmented control. `viewMode: 'edit' | 'preview'` (mobile-only state, ignored/hidden on desktop where both are always shown). Switching is instant (no unmount of the inactive pane's state — keep both mounted, toggle via `hidden`/`block` classes so caret position and scroll aren't lost).
- Toolbar (all breakpoints): app name, save status indicator, theme toggle, export button; mobile adds the Edit/Preview segmented control, desktop omits it (both visible already).

## 5. State Flow
```
EditorLayout (top-level state owner)
 ├─ markdown: string                 — source of truth for content
 │    ├─ initialized from storage.load() on mount (fallback: DEFAULT_DOC)
 │    └─ onChange from EditorPane → setMarkdown → triggers useAutosave debounce
 ├─ viewMode: 'edit' | 'preview'      — mobile-only, default 'edit'
 ├─ saveStatus: 'saved' | 'saving' | 'unsaved' | 'error' — from useAutosave
 └─ theme (via ThemeContext, app-wide)
      ├─ preference: 'light' | 'dark' | 'system'  (persisted)
      ├─ resolved: 'light' | 'dark'                 (derived: system → matchMedia)
      └─ effect: sets `document.documentElement.dataset.theme` / class for Tailwind `dark:` variants

Data flow:
EditorPane (textarea onChange) → EditorLayout.setMarkdown
   → PreviewPane receives `markdown` prop → parses via lib/markdown.ts → sanitized React tree
   → MermaidBlock (one per ```mermaid fence) renders async on content change (debounced own render, keyed by code hash to avoid re-render thrash)
   → useAutosave(markdown) debounces 500ms → storage.save() → updates saveStatus
ExportButton reads current `markdown` state directly (prop), builds Blob, triggers download — no round trip through storage.
ThemeToggle → ThemeContext.setPreference → storage.saveTheme() + DOM attribute update.
```
- **Unidirectional**: all mutation goes through `EditorLayout`/`ThemeContext`; child components are controlled (props + callbacks), no cross-sibling refs.
- **Debounce**: single shared debounce util (`lib/storage.ts`) used both for autosave persistence and Mermaid re-render (separate instances) to avoid re-parsing/re-rendering diagrams on every keystroke.

## 6. Markdown Rendering & XSS Safety
- Pipeline: `remark-parse` → `remark-gfm` (tables, strikethrough, task lists) → `remark-rehype` → `rehype-sanitize` with a schema extending the default (`defaultSchema` from `hast-util-sanitize`) to allow: `className` on `code`/`pre` (for language classes), and nothing else beyond the safe default (no `on*` attrs, no `<script>`/`<style>`/`<iframe>`, `href`/`src` protocol allowlist `http/https/mailto` only).
- Code fences: language-tagged blocks rendered normally (styled `<pre><code>`); fences tagged ```mermaid``` are intercepted at the `react-markdown` `code` component override and routed to `<MermaidBlock code={...} />` instead of a literal code block.
- `MermaidBlock`: client component (`'use client'`), calls `mermaid.render(id, code)` inside `useEffect`, catches parse errors → shows an inline "Unable to render diagram" message with the error text (never throws to the tree). The returned SVG string is passed through `DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } })` before being set via `dangerouslySetInnerHTML` — this is the **only** sanitized-HTML injection point in the app, isolated and tested.
- No raw HTML passthrough from user Markdown is ever rendered (`rehype-raw` is *not* used) — eliminates the primary Markdown XSS vector by construction.

## 7. Theme Persistence
- `ThemeContext` holds `preference` (`'light'|'dark'|'system'`) initialized from `localStorage['theme-preference']`, default `'system'`.
- Resolved theme = preference if not `'system'`, else `window.matchMedia('(prefers-color-scheme: dark)')` result; subscribes to `change` event while `preference === 'system'`.
- Applies `dark` class (Tailwind `darkMode: 'class'`) to `<html>`; inline script in `layout.tsx` `<head>` (blocking, pre-hydration) reads localStorage + matchMedia to set the class before paint — prevents flash-of-wrong-theme (FOUC).
- `ThemeToggle` cycles Light → Dark → System, showing Sun/Moon/Monitor icon (`lucide-react`) + `aria-label` announcing current + next state.

## 8. Autosave & Local Persistence
- `storage.ts` keys: `md-editor:content:v1`, `md-editor:theme:v1`.
- `useAutosave(markdown)`: debounce 500ms → `localStorage.setItem`; wraps writes in try/catch (quota exceeded / private-mode failures) → sets `saveStatus: 'error'` with a toolbar tooltip, never throws/crashes the app.
- On load: `JSON.parse` guarded with try/catch; corrupt/missing data falls back to `DEFAULT_DOC` (a short welcome Markdown sample that includes a demo Mermaid diagram) rather than blank/crash.
- Versioned keys (`:v1`) allow future migration without clobbering incompatible old data.

## 9. Export to `.md`
- `ExportButton` builds `new Blob([markdown], { type: 'text/markdown;charset=utf-8' })`, creates an object URL, synthesizes an `<a download>` click, revokes the URL after. Filename: `document-YYYY-MM-DD.md` (derived from current date at click time, not stored).

## 10. Accessibility
- Semantic landmarks: `<header>` (toolbar), `<main>` with two `<section aria-label="Markdown source">` / `<section aria-label="Rendered preview">`.
- `EditorPane` textarea: explicit `<label>` (visually hidden via `sr-only`), `aria-describedby` pointing to word/char count.
- Mobile Edit/Preview control: implemented as `role="tablist"`/`role="tab"` with `aria-selected`, arrow-key navigation between the two tabs; the inactive pane uses `hidden` (removes from a11y tree, not just visually).
- Theme toggle & export button: icon-only buttons get `aria-label`; save status region uses `aria-live="polite"` so status changes are announced without focus theft.
- Mermaid render errors are exposed as text (not just visual styling) so screen readers get the failure reason.
- Color contrast: all text/background pairs meet WCAG AA (verified against the restrained gray+accent palette below) in both themes.
- Full keyboard operability: no mouse-only interactions; visible `:focus-visible` rings (Tailwind `focus-visible:ring-2`) on all interactive elements, no `outline-none` without replacement.
- Respect `prefers-reduced-motion` for any transition (theme toggle icon swap, tab switch).

## 11. Visual Design (Vercel-inspired, restrained)
- Palette: neutral grayscale (`neutral-50…950`) for surfaces/text/borders; a single accent (e.g. `blue-600`/`blue-400` dark) reserved for focus rings, links, and the active tab indicator only — no gradients, no drop shadows beyond a hairline border.
- Typography: system UI stack or `Inter`/`Geist`-style sans for UI, monospace (`ui-monospace, "SF Mono", ...`) for the editor textarea; `@tailwindcss/typography` `prose` classes (with `dark:prose-invert`) for the preview.
- Spacing: consistent 4/8px scale, generous padding in toolbar (`px-4 py-3`), no visual clutter — icons + minimal text labels.
- Borders over shadows: `border-neutral-200 dark:border-neutral-800`, `rounded-md` (not overly rounded), no card shadows.
- Motion: subtle, short (`transition-colors duration-150`) — no bouncy/springy effects.

## 12. Testing Strategy
- **Unit** (Vitest): sanitize behavior (script/style/iframe stripped; GFM features preserved), storage round-trip + corruption fallback, theme resolution matrix (preference × system media value).
- **Component** (RTL): typing in editor updates preview text; mobile tab switch shows/hides correct `hidden` section and preserves textarea value; theme toggle cycles and sets `documentElement` class + localStorage; export button triggers a mocked `Blob`/anchor-click flow; Mermaid block renders sanitized SVG for valid input and a visible error (not a crash) for invalid syntax.
- **E2E** (Playwright): desktop split-view sync typing → preview; resize to mobile viewport → toolbar shows Edit/Preview tabs, correct pane visible, content persists across the switch; reload retains markdown + theme (persistence); basic automated a11y scan (`@axe-core/playwright`) on both themes and both viewports; keyboard-only walkthrough (tab order reaches editor, toolbar controls, export).
- CI: `vitest run` + `playwright test` on PR; lint (`eslint`) + `tsc --noEmit` as fast pre-checks.

## 13. Acceptance Criteria
1. Desktop (`≥768px`): editor and preview render side-by-side simultaneously; edits reflect in preview within the debounce window without full reload.
2. Mobile (`<768px`): only one pane is visible at a time; a visible control switches to "Preview" and back to "Edit"; switching does not lose unsaved edits or scroll/caret state.
3. Markdown supports GFM (tables, task lists, strikethrough, autolinks) rendered correctly.
4. A ` ```mermaid ``` ` fenced block renders as an SVG diagram; invalid Mermaid syntax shows a clear inline error instead of crashing the page.
5. Pasting/typing `<script>`, `onerror=`, `javascript:` URLs, or other injection attempts in the Markdown source never executes script or alters the DOM outside the sanitized preview content — verified by a dedicated XSS test suite.
6. Theme preference (light/dark/system) persists across reloads; system preference changes are reflected live when "system" is selected; no flash-of-incorrect-theme on load.
7. Content is autosaved to `localStorage` without an explicit save action; reloading the page restores the last edited content; autosave failures (e.g. quota) degrade gracefully with a visible status, not a crash.
8. "Export" downloads a valid `.md` file whose contents exactly match the current editor text.
9. All interactive controls are reachable and operable via keyboard alone, have accessible names, and pass an automated axe scan with zero critical/serious violations in both themes.
10. UI matches the restrained aesthetic: neutral palette, single accent color, hairline borders (no heavy shadows/gradients), consistent spacing scale, in both light and dark themes.
11. `npm run build`, `npm run lint`, `npm run typecheck`, unit/component tests, and E2E suite all pass in CI.
```
