# MdSheep

> **Deprecated / moving:** this web repository is being superseded by [mdsheep-tauri-app](https://github.com/warunsinx/mdsheep-tauri-app), the native version I am preparing to support multiple devices and operating systems. Please follow the new repository for ongoing development. This hosted web version remains available temporarily during the transition.

A small Markdown reader and editor I built for myself.

## Try it

- [md.0xwa.run](https://md.0xwa.run/)
- [mdsheep-app.vercel.app](https://mdsheep-app.vercel.app/)

![MdSheep running on desktop and mobile](assets/github/mdsheep-dark-responsive-features.png)

## Why I made this

I wanted a simple place to open a Markdown file and read it without dealing with a large editor, an account, cloud sync, or a workspace full of features I never use.

But I also wanted to fix a typo without opening another app. And I use Mermaid often enough that diagrams needed to work too.

So MdSheep is both a reader and an editor:

- Write Markdown on the left
- Read the rendered version on the right
- Open an existing `.md` file
- Export it again when you are done

That is mostly it. I am trying to keep it that way.

## Features

- Live GitHub Flavored Markdown preview
- Mermaid diagrams rendered as you type
- Open local `.md` and `.markdown` files
- Export the current document as Markdown
- Local autosave in the browser
- Light and dark themes
- Adjustable editor and preview text
- Word wrap, spellcheck, line spacing, and document statistics
- Smooth resizable desktop panes
- Snap positions at 0%, 25%, 50%, 75%, and 100%
- Collapsible editor and preview focus modes
- Separate Edit and Preview views on mobile
- Keyboard-accessible controls

## Local by default

MdSheep does not upload your document to a server.

Your draft, theme, pane position, and editor settings are stored in your browser using local storage. Opening and exporting files happens on your device.

Raw HTML from Markdown is not inserted into the page. The preview uses a restrictive sanitization schema, and Mermaid diagrams run in strict security mode before their generated SVG is sanitized again.

## Run it locally

You will need Node.js 20.9 or later and npm.

```bash
git clone https://github.com/warunsinx/mdsheep-app.git
cd mdsheep-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Desktop controls

Drag the divider to resize the editor and preview. When released, it snaps to the nearest position:

```text
0% · 25% · 50% · 75% · 100%
```

At 0% or 100%, the closed pane becomes a small vertical rail. Click the rail to bring it back.

The divider also supports:

- `Arrow Left` and `Arrow Right` to move between snap points
- `Home` to collapse the editor
- `End` to collapse the preview
- Double-click to return to 50/50

## Mobile

On smaller screens, MdSheep shows one pane at a time.

Use the Edit and Preview controls to switch views. Your text stays in place when you switch.

## Settings

The settings panel lets you change:

- Editor font size
- Preview font size
- Line spacing
- Word wrapping
- Spellcheck
- Word and line statistics

These choices are saved in your browser.

## Tech

MdSheep is built with:

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- React Markdown
- remark-gfm
- Mermaid
- DOMPurify
- Vitest
- Playwright

## Commands

```bash
npm run dev        # Start the development server
npm run build      # Create a production build
npm start          # Serve the production build
npm run lint       # Run ESLint
npm run typecheck  # Check TypeScript
npm test           # Run unit and component tests
npm run test:e2e   # Run browser tests
```

Playwright may need its browsers installed before the end-to-end tests can run:

```bash
npx playwright install
```

## Keeping it small

This is mainly a personal tool. I want it to stay quick, understandable, and useful without turning into a full document platform.

If something can be added without making the editor feel heavier, I am open to it. Otherwise, simple wins.
