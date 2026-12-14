# Little Color World — Technical Decisions

## 1. Why SVG Is Used as the Source of Truth
- **Independent Region Coloring**: Each enclosed part of a cartoon (e.g., elephant body, left ear, right ear, trunk, legs, grass) is an explicit SVG shape with a unique `data-region-id`. Tapping a region updates only that element's `fill` attribute without leaking into neighbors.
- **Crisp Scaling**: All illustrations use a uniform `viewBox="0 0 800 800"`, scaling sharply from small Android phones to large tablets and desktop screens without pixelation.
- **Outline Preservation**: Fillable shapes carry thick dark outlines (`#222222`, `stroke-width="8"`, `stroke-linejoin="round"`), and non-fillable facial/decorative line details sit in a top `<g id="details" pointer-events="none">` group so outlines always stay visible above color fills and never block taps.
- **Lightweight Offline Caching**: 100 clean vector SVGs total only ~300–500 KB, enabling Workbox to precache the entire 100-illustration library for genuine 100% offline coloring.

## 2. Safe SVG Rendering & Region Coloring Architecture
- **No `dangerouslySetInnerHTML`**: Raw SVG text loaded from local `/illustrations/...svg` assets is parsed using `DOMParser`, strictly validated/sanitized (`src/services/illustrationService/svgParser.ts`), and converted into a safe, typed React SVG node tree.
- **Security Validation**: Rejects `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, external `<use>` links, `javascript:` URIs, and all `on*` inline event attributes.
- **Forgiving Touch & Pointer Handling**: Each fillable region responds to touch, mouse, and stylus taps (`onPointerUp` / `onClick` with pointer-drag threshold so pinch/scroll doesn't misfire), plus keyboard `Enter`/`Space` for accessibility. Small regions use generous hit areas and rounded outlines (`paint-order: fill stroke`) so preschool fingers can tap accurately.
- **Performance**: Regions are memoized (`React.memo`) and receive only their own fill color, so tapping a single region never forces heavy re-renders of the entire app or color palette.

## 3. Undo, Redo, Eraser, and Clear-All History Model
- **Action-Based History Stack**: Supports both single-region actions (`{ type: 'region', regionId, previousColor, nextColor }`) and atomic bulk actions (`{ type: 'clear', previousColors }`) so Clear All is undoable in a single tap!
- **Max History Depth**: Capped at 100 actions to prevent unbounded memory growth.
- **Redundancy Guard**: Tapping a region with the color it already has is a no-op and does not push a history entry.
- **Branch Clearing**: Performing any new coloring, erase, or clear action after an Undo clears the Redo stack.
- **Eraser Mode**: Implemented as an explicit tool mode (`'paint' | 'eraser'`). Tapping any region in eraser mode sets it back to its default `#FFFFFF` fill and pushes a normal undoable action. Tapping any color swatch immediately switches back to `'paint'` mode.

## 4. Local-First Persistence (IndexedDB via `idb`)
- **Database**: `little-color-world-db` (version 1) with an `artworks` object store keyed by `id` and indexed by `updatedAt`.
- **Schema**: Matches specification (`id`, `illustrationId`, `title`, `regionColors`, `createdAt`, `updatedAt`, `previewBlob`, `schemaVersion: 1`).
- **Draft Auto-Preservation**: Unsaved in-progress coloring state is safely preserved during navigation (Previous/Next/Back) via session/local draft cache so children never lose work accidentally, while explicit **Save** writes/updates a persistent `ArtworkRecord` in IndexedDB with a crisp PNG thumbnail `Blob`.
- **Graceful Degradation**: Storage failures (e.g., quota exceeded or private mode IndexedDB restrictions) are caught and presented as friendly, parent-readable messages without crashing.
- **Privacy**: Zero backend, zero accounts, zero analytics/trackers, zero external links in child views.

## 5. High-Resolution PNG Export
- Serializes the colored SVG with a clean `#FFFFFF` background rectangle and all active region fills applied.
- Renders onto an offscreen HTML5 `<canvas>` at `1600×1600` (2× crisp resolution) with preserved aspect ratio.
- Converts via `canvas.toBlob('image/png')` (with `toDataURL` fallback), downloads as `little-color-world-<slug>-<date>.png`, and revokes temporary object URLs immediately after trigger.

## 6. Offline PWA Caching Strategy
- Uses `vite-plugin-pwa` with `registerType: 'autoUpdate'` and `devOptions: { enabled: true }`.
- Workbox `globPatterns` precaches the full application shell (`js`, `css`, `html`, `png`, `ico`, `woff2`) plus all 100 local `.svg` illustrations under `/illustrations/**/*.svg`.
- Because all 100 SVGs are lightweight and precached, every single page, palette color, editor tool, IndexedDB save, and PNG export works 100% offline after initial load.
- Includes in-app `PWAInstallButton` (handling `beforeinstallprompt` on Android/Chrome/Desktop and guided Add-to-Home-Screen modal on iOS Safari) and a subtle `OfflineIndicator` when disconnected.

## 7. Automated Illustration Validation
- `scripts/validate-illustrations.ts` inspects all entries in `src/data/illustrations.ts` and every SVG file in `public/illustrations/`:
  - Confirms ≥ 100 illustrations and all 10 categories represented.
  - Detects duplicate illustration IDs, duplicate titles, and duplicate SVG geometry (via SHA-256 hash).
  - Verifies every SVG exists, parses cleanly, contains zero unsafe elements/handlers, has a square `viewBox`, has ≥ 4 unique fillable `data-region-id` elements, and matches declared `regionIds`.
