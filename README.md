# Little Color World

A cheerful, child-safe, offline-ready digital coloring book Progressive Web App (PWA) designed for children aged 3–6.

Little Color World brings the joy of a physical coloring book and crayon box to phones, tablets, and desktop browsers. Children can pick from **100 original SVG illustrations** across **10 playful categories**, choose from **64 distinct colors**, and tap any enclosed region to fill only that section while preserving crisp black outlines.

---

## Features

- **Kid-Friendly Home Screen:** Mascot logo, large **Start Coloring** button, **My Artwork** shortcut, 10 category cards, and a Recently Colored section.
- **100 Original SVG Coloring Pages:** 10 illustrations in each of the 10 categories:
  - `Animals` · `Dinosaurs` · `Vehicles` · `Underwater World` · `Farm` · `Fantasy & Fairy Tales` · `Space` · `Food & Fruits` · `Nature & Flowers` · `Everyday Objects`
- **Safe SVG Region-Based Coloring Engine:** `DOMParser`-based SVG renderer (no `dangerouslySetInnerHTML`) with independent tap-to-fill regions, outline preservation, and touch/mouse/stylus/keyboard support.
- **64-Color Palette:** 64 distinct HEX colors organized into `All 64`, `Basic`, `Bright`, `Pastel`, `Rainbow`, `Nature`, `Dark`, and `Special` tabs.
- **Complete Editor Tools:** Undo/Redo (up to 100 actions), Eraser mode, Clear Page confirmation (undoable), Previous/Next picture navigation with automatic draft preservation, Save, and PNG Download.
- **Local-First Artwork Storage:** Persistent IndexedDB storage (`little-color-world-db`) with PNG preview thumbnails, reopen & continue editing, and delete confirmation. Unsaved in-progress drafts are cached in `localStorage`.
- **High-Resolution PNG Export:** Renders the colored SVG onto a `1600×1600` white-backed canvas and downloads `little-color-world-<title>-<YYYY-MM-DD>.png`.
- **PWA & Offline Support:** Web App Manifest, PNG & maskable icons, Workbox service worker precaching the app shell and all 100 SVG illustrations, in-app install prompt, and offline status indicator.
- **Child-Safe by Default:** No ads, no accounts, no trackers, no chat, no external child links, and a gated Parents area.

---

## Tech Stack

- **UI:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion
- **Routing:** React Router v7 (`react-router-dom`)
- **Build & PWA:** Vite 8 + `vite-plugin-pwa` (Workbox)
- **Storage:** IndexedDB via `idb`
- **Testing:** Vitest, React Testing Library, jsdom, `fake-indexeddb`

---

## Project Structure

```text
little-color-world-builder/
├── public/
│   ├── illustrations/          # 100 SVG coloring pages across 10 category folders
│   ├── _redirects              # SPA fallback rule for Netlify
│   ├── icon.svg                # App icon (SVG)
│   ├── apple-touch-icon.png    # iOS home screen icon
│   ├── pwa-192x192.png         # PWA icon (192x192)
│   ├── pwa-512x512.png         # PWA icon (512x512)
│   └── pwa-maskable-512x512.png
├── scripts/
│   ├── illustrations/          # Batch illustration specs & SVG builder
│   ├── generate-illustrations.ts
│   ├── generate-pwa-icons.ts
│   └── validate-illustrations.ts
├── src/
│   ├── components/             # AppHeader, ColoringCanvas, ColorPalette, DrawingToolbar, PWA, UI
│   ├── data/                   # categories.ts, colors.ts (64 colors), illustrations.ts (100 entries)
│   ├── pages/                  # Home, Gallery, Editor, MyArtwork, Parents
│   ├── services/               # artworkStorage (IndexedDB), exportService (PNG), illustrationService (SVG)
│   ├── state/                  # coloringReducer.ts
│   ├── types/                  # Shared TypeScript definitions
│   ├── App.tsx                 # Route definitions
│   └── main.tsx
├── tests/
│   ├── components/             # Integration & UI flow tests
│   └── unit/                   # Storage, coloring engine, and illustration library tests
├── index.html
├── package.json
├── vite.config.ts
└── vitest.config.ts
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (or **Bun**)
- **npm** 10+

### Installation

```bash
# Using npm (use --legacy-peer-deps due to an optional esbuild peer dependency in Vite 8)
npm install --legacy-peer-deps

# Or using Bun
bun install
```

### Run Development Server

```bash
npm run dev
```

Starts Vite at `http://localhost:3000`.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm test` | Run the Vitest test suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run validate:illustrations` | Validate all 100 SVG illustrations for structure, IDs, and safety |
| `npm run clean` | Remove `dist` and `server.js` |

---

## Architecture Notes

### Artwork Storage (`src/services/artworkStorage/artworkDb.ts`)
Saved artwork is stored locally in IndexedDB (`little-color-world-db`, object store `artworks`) with `id`, `illustrationId`, `title`, `regionColors`, `createdAt`, `updatedAt`, optional `previewBlob`, and `schemaVersion: 1`. In-progress drafts are persisted to `localStorage` so navigating between pages never loses work.

### PNG Export (`src/services/exportService/pngExport.ts`)
Serializes the sanitized SVG with active `regionColors` over a `#FFFFFF` background, draws it onto an offscreen `1600×1600` `<canvas>`, exports a PNG `Blob`, triggers a download, and revokes temporary object URLs immediately.

---

## Extending the App

### Adding a New Coloring Illustration
1. Create a valid SVG file in `public/illustrations/<category>/<id>.svg` using `viewBox="0 0 800 800"`.
2. Place all fillable closed shapes (`path`, `circle`, `ellipse`, `rect`, `polygon`) inside `<g id="color-regions">`, each with a unique `id`, matching `data-region-id` (kebab-case, e.g. `elephant-left-ear`), `class="color-region"`, `fill="#FFFFFF"`, and `stroke="#222222"`.
3. Place decorative line details (eyes, smiles, whiskers) inside `<g id="details" pointer-events="none">`.
4. Never include `<script>`, `<foreignObject>`, external `<use>`, or `on*` event attributes.
5. Register the illustration in `src/data/illustrations.ts` (or add a spec in `scripts/illustrations/batch*.ts` and run `npx tsx scripts/generate-illustrations.ts`).
6. Verify with:
   ```bash
   npm run validate:illustrations
   npm test
   ```

### Adding a New Color
Add a `ColorSwatch` entry (`id`, `name`, 6-digit `hex`, and `categories`) to `COLOR_PALETTE` in `src/data/colors.ts`.

---

## Deployment & PWA Installation

Little Color World is a 100% static client-side PWA with no backend required. Deploy the `dist/` folder to **Vercel**, **Netlify**, or **Cloudflare Pages**:

1. Run `npm run build`.
2. Ensure SPA rewrites route all paths (`/gallery/*`, `/color/*`, `/artwork/*`, `/parents`) to `/index.html` (`public/_redirects` is already included for Netlify).
3. Serve over **HTTPS** so the Workbox service worker and install prompt activate.

### Installing as an App
- **Android (Chrome / Edge):** Open the HTTPS URL and tap **Install App** in the top bar (or Chrome menu `⋮` → **Install app**).
- **iPhone / iPad (Safari):** Open the URL in Safari, tap **Share**, and select **Add to Home Screen**.

---

## Troubleshooting

- **Saved artwork missing in Private/Incognito mode:** Some browsers restrict IndexedDB in private windows; use a standard browser window for persistent saves.
- **PWA Install button not visible:** Confirm the app is served over HTTPS (or `localhost`) and not already installed.
- **Offline cache updates:** Reload once while online; `registerType: 'autoUpdate'` refreshes precached assets automatically.
