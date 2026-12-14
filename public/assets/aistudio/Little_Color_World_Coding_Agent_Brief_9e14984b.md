# LITTLE COLOR WORLD

## Product Requirements, Technical Specification, UX Guidelines, and Master Build Prompt

**Document type:** Coding-agent implementation brief\
**Product:** Mobile-first children's coloring-book web application
(PWA)\
**Target age:** 3--6 years\
**Initial platform:** Responsive web application, optimized for Android
phones and tablets\
**Future platform:** Android application packaged from the PWA/web
codebase\
**Working name:** Little Color World\
**Document status:** Ready for implementation

------------------------------------------------------------------------

# 0. How to Use This Document

This document is the complete project brief. Give the entire Markdown
file to your coding agent (Cursor, Claude Code, Windsurf, Replit Agent,
or a comparable agent).

The coding agent must treat this as an implementation specification, not
merely as inspiration. It should inspect the repository, make a plan,
create the application, run it, test it, and fix defects. It must not
stop after generating a landing page or a static visual prototype.

## Instructions for the coding agent

1.  Read the entire document before making architectural decisions.
2.  Inspect the existing repository before changing files. Preserve
    useful existing work unless it conflicts with this specification.
3.  If the repository is empty, initialize the project using the
    recommended stack in this document.
4.  Create a concise implementation plan, then begin implementation
    without waiting for approval for ordinary technical decisions.
5.  Work in small, verifiable phases. Run the app and tests after
    meaningful changes.
6.  Do not claim a feature is complete unless it works and has been
    tested.
7.  Do not replace difficult functionality with a decorative mockup, a
    non-functional button, or a placeholder.
8.  If a requirement cannot be completed with the available environment,
    explain the limitation, implement the best safe alternative, and
    document the remaining work.
9.  Prefer simple, maintainable architecture over unnecessary
    abstractions.
10. At the end, provide setup, development, testing, build, and
    deployment instructions.

## Definition of a successful first release

A child can open the app, select a cartoon coloring page, choose one of
at least 60 colors, tap a particular enclosed part of the illustration,
and color that part without changing neighboring regions. The child can
undo, redo, erase, save, reopen, and export the artwork. The app works
on common mobile and tablet screen sizes and can be used offline after
its assets have been cached.

------------------------------------------------------------------------

# 1. Product Vision

Build a cheerful, safe, intuitive digital coloring playground for
children aged 3--6.

The experience should resemble a physical coloring book and a box of
crayons, translated into a touchscreen interface. Each page contains a
friendly black-and-white cartoon illustration. A child chooses a color
from a large palette and taps a region of the drawing to fill it.

The product should encourage:

-   Creative expression and experimentation.
-   Color recognition and discovery.
-   Hand-eye coordination.
-   Independent exploration.
-   Confidence and a sense of accomplishment.
-   Enjoyable parent-child creative time.

The app must not dictate which colors are correct. A child should be
free to color a purple elephant, a green sun, or a rainbow-colored
dinosaur. Creativity is more important than realism.

## Product principles

1.  **Child-first simplicity:** a young child should understand the main
    flow without reading instructions.
2.  **Large touch targets:** controls must be easy for small fingers to
    tap.
3.  **Instant feedback:** every tap should produce a clear and immediate
    result.
4.  **Creative freedom:** do not impose color rules or scoring.
5.  **Safe by default:** no ads, chat, public profiles, or open social
    sharing.
6.  **Reliable saving:** children's work should not disappear when the
    browser refreshes.
7.  **Offline-friendly:** core coloring features should not depend on a
    continuous connection.
8.  **Original content:** use original or appropriately licensed
    artwork, never unlicensed famous characters.

------------------------------------------------------------------------

# 2. Target Audience and Usage Context

## Primary users

Children aged 3--6, using a phone or tablet, often with a parent nearby.

## Secondary users

Parents or guardians who may: - Open or install the application. - Help
choose a coloring page. - View saved artwork. - Download a finished
picture. - Manage limited parent-facing settings.

## Expected device and environment

-   Android phones and tablets are a priority.
-   iPhone and iPad support is desirable.
-   Desktop browsers should remain usable.
-   Most coloring interactions will be touch-based.
-   Some sessions may happen with limited or no internet access.

## Age-appropriate design

For the youngest users: - Use recognizable icons and illustrations. -
Keep labels short. - Avoid instructions that require reading. - Avoid
hidden gestures and complex menus. - Avoid time limits, competitive
scores, or pressure to finish. - Use gentle sound and animation only
when appropriate. - Provide an easy way to return home without losing
work.

------------------------------------------------------------------------

# 3. Scope and Release Strategy

Build a complete first release with the core coloring loop working
end-to-end.

## Required first-release features

-   Home screen.
-   Category-based coloring gallery.
-   At least 100 distinct coloring pages.
-   At least 60 distinct color swatches.
-   SVG region-based coloring engine.
-   Selected-color state.
-   Undo and redo.
-   Eraser.
-   Reset/clear page with confirmation.
-   Save artwork locally.
-   Reopen saved artwork and continue editing.
-   Artwork gallery.
-   PNG export.
-   Responsive mobile, tablet, and desktop layouts.
-   PWA manifest and service worker.
-   Offline access to the application shell and cached content.
-   Basic automated tests for important coloring and persistence
    behavior.

## Explicitly out of scope for the first release

Do not add these unless they are genuinely needed: - User accounts or
sign-in. - Cloud synchronization. - Public sharing or social feeds. -
Chat or messaging. - Advertisements. - In-app purchases. - Subscription
systems. - Location tracking. - Analytics that profile children. - AI
image generation inside the child experience. - Complex parent
dashboards.

Keep the architecture extensible so some of these could be considered
later, but do not build them now.

------------------------------------------------------------------------

# 4. Recommended Technology Stack

Use the following stack unless the repository or coding environment
gives a compelling reason to choose an equivalent.

  -----------------------------------------------------------------------
  Area                    Recommended technology  Reason
  ----------------------- ----------------------- -----------------------
  UI                      React                   Component-based
                                                  interface

  Language                TypeScript              Safer data structures
                                                  and maintainability

  Build                   Vite                    Fast development and
                                                  production builds

  Styling                 Tailwind CSS or         Responsive, consistent
                          organized CSS modules   styling

  Animation               CSS transitions; Framer Gentle feedback without
                          Motion only where       excess weight
                          useful                  

  Illustration            SVG                     Crisp scaling and
                                                  independently fillable
                                                  regions

  State                   React state or Zustand  Predictable editor
                                                  state

  Persistence             IndexedDB, using a      Stores artwork and
                          small wrapper such as   thumbnails locally
                          `idb`                   

  Export                  SVG serialization and   PNG output
                          browser canvas          

  PWA                     Vite PWA plugin or      Installability and
                          equivalent              offline caching

  Testing                 Vitest and React        Unit and component
                          Testing Library         tests

  Browser testing         Playwright where        End-to-end flows
                          available               
  -----------------------------------------------------------------------

Avoid adding a backend for the first version. The app should work
without accounts or a server-side database.

## Technical decision: SVG as the source of truth

Each illustration must be an SVG document whose fillable regions are
represented by distinct, identifiable paths or shapes. Store each
region's color separately in application state and apply it to the
matching SVG element.

Do not use a flattened JPG or PNG as the primary coloring source. A flat
image cannot reliably provide independent fill regions.

Do not implement a naive pixel flood-fill as the main coloring system.
It can leak across imperfect boundaries, be slow on mobile devices, and
produce inconsistent results.

------------------------------------------------------------------------

# 5. Application Information Architecture

The main application should have a very small navigation structure.

``` text
Little Color World
|
|-- Home
|   |-- Start Coloring
|   |-- Browse Categories
|   |-- Recently Colored
|   |-- My Artwork
|
|-- Coloring Gallery
|   |-- Animals
|   |-- Dinosaurs
|   |-- Vehicles
|   |-- Underwater World
|   |-- Farm
|   |-- Fantasy
|   |-- Space
|   |-- Food and Fruits
|   |-- Nature
|   |-- Everyday Objects
|
|-- Coloring Editor
|   |-- Illustration
|   |-- Color Palette
|   |-- Undo / Redo
|   |-- Eraser
|   |-- Reset
|   |-- Save
|   |-- Previous / Next
|   |-- Home / Back
|
|-- My Artwork
|   |-- Saved artwork grid
|   |-- Open and continue
|   |-- Export PNG
|   |-- Delete
|
|-- Parent Area (optional, gated)
    |-- Basic app information
    |-- Clear local artwork
    |-- Privacy information
```

Do not expose complicated settings in the child's main navigation.

------------------------------------------------------------------------

# 6. Screen-by-Screen Requirements

## 6.1 Home screen

### Purpose

Immediately communicate that this is a fun, friendly coloring app.

### Required elements

-   Logo and product name.
-   One or more original friendly mascot illustrations.
-   A large primary button: **Start Coloring**.
-   A secondary button or card: **My Artwork**.
-   Category shortcuts.
-   A small row of recently colored pages, if artwork exists.
-   A friendly, non-intrusive welcome message.

### Interaction

-   Tapping Start Coloring opens the gallery or a simple page-selection
    experience.
-   Tapping My Artwork opens the saved artwork gallery.
-   Tapping a category opens the gallery filtered to that category.
-   If there is no saved artwork, show a friendly empty state with a
    clear action to start coloring.

### Visual direction

Use a light, cheerful background; rounded cards; friendly shapes;
generous spacing; and a clear hierarchy. Avoid making the home screen
look like an adult productivity dashboard.

## 6.2 Coloring gallery

### Purpose

Help children select a picture with minimal effort.

### Requirements

-   Show at least 100 distinct illustrations.
-   Organize them into 10 categories, approximately 10 pages per
    category.
-   Use large thumbnails with clear visual previews.
-   Keep category navigation obvious.
-   Allow the child to tap a thumbnail to open the editor.
-   Include a simple back/home route.

### Categories and suggested page subjects

The following is a content plan. The final illustrations must be
distinct and not merely recolors or duplicates.

  -----------------------------------------------------------------------
  Category                            Suggested illustrations
  ----------------------------------- -----------------------------------
  Animals                             Cat, dog, elephant, lion, rabbit,
                                      bear, giraffe, monkey, turtle,
                                      penguin

  Dinosaurs                           T-rex, triceratops, brontosaurus,
                                      stegosaurus, pterodactyl, baby
                                      dinosaur, dinosaur egg, dinosaur
                                      footprint, friendly dinosaur
                                      family, dinosaur in a garden

  Vehicles                            Car, bus, train, airplane,
                                      helicopter, boat, bicycle, tractor,
                                      fire truck, rocket

  Underwater World                    Fish, whale, dolphin, octopus,
                                      crab, starfish, seahorse,
                                      jellyfish, submarine, coral reef

  Farm                                Cow, sheep, horse, pig, chicken,
                                      duck, rooster, barn, tractor in a
                                      field, farmer's vegetable basket

  Fantasy and Fairy Tales             Castle, friendly dragon, unicorn,
                                      fairy, magic wand, friendly
                                      monster, treasure chest, mushroom
                                      house, rainbow bridge, storybook

  Space                               Astronaut, moon, sun, planet,
                                      Saturn, rocket ship, alien, stars,
                                      comet, space rover

  Food and Fruits                     Apple, banana, orange, strawberry,
                                      watermelon, pineapple, ice cream,
                                      cupcake, carrot, fruit basket

  Nature and Flowers                  Tree, flower, butterfly, bee,
                                      ladybug, mushroom, cloud, rainbow,
                                      sunflower, garden

  Everyday Objects                    Ball, teddy bear, kite, toy blocks,
                                      umbrella, balloon, backpack, toy
                                      boat, musical drum, smiling clock
  -----------------------------------------------------------------------

### Gallery quality rules

-   All 100 pages must have unique IDs.
-   All pages must have unique titles.
-   Each page must reference a valid SVG asset.
-   Each page must have a valid category.
-   Every SVG must contain fillable regions.
-   Do not silently reuse one image under multiple titles.
-   Provide a content validation script that detects missing assets,
    duplicate IDs, missing region IDs, and malformed metadata.

### Parent-facing search

A simple search box may be provided for parents, but it must not
dominate the child's experience. Category browsing is the primary
navigation method.

## 6.3 Coloring editor

This is the most important screen and must receive the most development
and testing effort.

### Main layout

-   A large central illustration area.
-   A visible color palette near the bottom on mobile.
-   A compact toolbar with large controls.
-   A clear indication of the currently selected color.
-   A back or home action that preserves the current unsaved session.

### Coloring behavior

1.  The child chooses a color.
2.  The selected swatch receives a strong visual selected state.
3.  The child taps a fillable SVG region.
4.  Only that region changes to the selected color.
5.  The black outline remains visible.
6.  Other regions retain their previous colors.
7.  The action is recorded for undo/redo.

### SVG requirements

Each illustration must use a consistent SVG structure. Example:

``` xml
<svg viewBox="0 0 800 800" role="img"
     aria-label="A friendly elephant coloring page">
  <g id="color-regions">
    <path id="elephant-body"
          data-region-id="elephant-body"
          class="color-region"
          d="..."
          fill="#FFFFFF"
          stroke="#222222"
          stroke-width="8"
          stroke-linejoin="round" />
    <path id="elephant-ear"
          data-region-id="elephant-ear"
          class="color-region"
          d="..."
          fill="#FFFFFF"
          stroke="#222222"
          stroke-width="8"
          stroke-linejoin="round" />
  </g>
  <g id="details" pointer-events="none">
    <!-- Eyes, mouth, and decorative line details -->
  </g>
</svg>
```

This is an illustrative structure, not a finished illustration. The
actual SVG path geometry must be supplied for each page.

### SVG region rules

-   Every fillable area must have a unique `data-region-id`.
-   Fillable paths should be closed shapes.
-   Region boundaries must be clear.
-   Lines and decorative details should not block taps on fillable
    regions.
-   The outline must remain visible above the fill.
-   Small details should not be so tiny that they are frustrating for
    preschool children.
-   Use a consistent viewBox, preferably square, for predictable
    scaling.
-   Do not use remote SVG files that cannot be cached for offline use.
-   Sanitize or validate SVG input before injecting it into the DOM.
-   Do not allow arbitrary script, event handlers, external references,
    or unsafe SVG content.

### Tap target and hit testing

A child may not tap the exact center of a region. Make regions forgiving
to touch where possible.

-   Use SVG pointer events deliberately.
-   Ensure decorative strokes do not steal all pointer events.
-   Consider invisible, slightly enlarged hit areas for very small
    regions.
-   Avoid overlapping hit areas that make the wrong region fill.
-   Ensure touch, mouse, and stylus interactions work.
-   Disable browser gestures only within the editor surface when
    necessary; do not disable normal browser behavior throughout the
    entire app.
-   Prevent accidental text selection while coloring.

### Selected color behavior

-   The current selected color is visually obvious.
-   Selecting a new color does not recolor existing regions.
-   The next tapped region uses the newly selected color.
-   White is a valid color, but the eraser should remain a separate tool
    for clarity.
-   If a child taps a region with the same color it already has, do not
    create a redundant history action.

## 6.4 Color palette

Provide at least 60 distinct, usable color values.

### Palette organization

Use tabs, chips, or a simple horizontal group selector:

-   Basic
-   Bright
-   Pastel
-   Rainbow
-   Nature
-   Dark
-   Special

The palette must not become too complex for a young child. Show the
swatches prominently and keep category labels short.

### Minimum color inventory

Use at least the following 64 distinct HEX colors. The coding agent may
add more, but must not reduce the count.

    \# Color name      HEX
  ---- --------------- -----------
     1 Red             `#F44336`
     2 Scarlet         `#E53935`
     3 Coral           `#FF6F61`
     4 Orange          `#FF9800`
     5 Tangerine       `#FF8A00`
     6 Peach           `#FFCBA4`
     7 Yellow          `#FFEB3B`
     8 Sunflower       `#FBC02D`
     9 Gold            `#FFD700`
    10 Lemon           `#FFF176`
    11 Lime            `#CDDC39`
    12 Light Green     `#8BC34A`
    13 Green           `#4CAF50`
    14 Leaf Green      `#2E7D32`
    15 Mint            `#A5D6A7`
    16 Teal            `#009688`
    17 Turquoise       `#40E0D0`
    18 Aqua            `#00BCD4`
    19 Sky Blue        `#81D4FA`
    20 Light Blue      `#4FC3F7`
    21 Blue            `#2196F3`
    22 Royal Blue      `#2962FF`
    23 Navy            `#1A237E`
    24 Indigo          `#3F51B5`
    25 Lavender        `#B39DDB`
    26 Purple          `#9C27B0`
    27 Violet          `#7E57C2`
    28 Plum            `#8E4585`
    29 Magenta         `#E91E63`
    30 Hot Pink        `#FF4081`
    31 Pink            `#F48FB1`
    32 Baby Pink       `#F8BBD0`
    33 Rose            `#C2185B`
    34 Brown           `#795548`
    35 Chocolate       `#5D4037`
    36 Tan             `#D7B899`
    37 Beige           `#F5F5DC`
    38 Cream           `#FFFDD0`
    39 Sand            `#E6C9A8`
    40 Black           `#212121`
    41 Charcoal        `#424242`
    42 Dark Grey       `#616161`
    43 Grey            `#9E9E9E`
    44 Light Grey      `#E0E0E0`
    45 White           `#FFFFFF`
    46 Snow            `#FFFAFA`
    47 Silver          `#C0C0C0`
    48 Mint Cream      `#E8F5E9`
    49 Pale Yellow     `#FFF9C4`
    50 Butter          `#FFE082`
    51 Peach Pink      `#FFCCBC`
    52 Salmon          `#FA8072`
    53 Aqua Blue       `#80DEEA`
    54 Ice Blue        `#E1F5FE`
    55 Sea Green       `#66BB6A`
    56 Forest Green    `#1B5E20`
    57 Lilac           `#CE93D8`
    58 Orchid          `#BA68C8`
    59 Periwinkle      `#9FA8DA`
    60 Raspberry       `#D81B60`
    61 Brick Red       `#B71C1C`
    62 Mustard         `#D4A017`
    63 Copper          `#B87333`
    64 Midnight Blue   `#283593`

### Palette interaction requirements

-   Swatches should be large enough to tap comfortably.
-   Use a clear ring, outline, or check indicator for the selected
    color.
-   Include a horizontal scroll area or category-based grid.
-   Keep the palette reachable in portrait and landscape orientations.
-   Do not let the palette cover too much of the illustration.
-   Provide accessible labels for screen readers and parent-assisted
    use.
-   Avoid relying on color alone to indicate selection; include a shape
    or border state.

## 6.5 Editor toolbar

Include the following tools:

  -----------------------------------------------------------------------
  Tool                                Expected behavior
  ----------------------------------- -----------------------------------
  Undo                                Revert the most recent coloring
                                      action

  Redo                                Reapply the most recently undone
                                      action

  Eraser                              Make the next tapped region
                                      white/default

  Clear page                          Reset all fillable regions after
                                      confirmation

  Save                                Save current artwork locally

  Previous page                       Navigate to previous gallery page,
                                      preserving current work

  Next page                           Navigate to next gallery page,
                                      preserving current work

  Home/back                           Return without losing the current
                                      session
  -----------------------------------------------------------------------

### Toolbar behavior

-   Use large icon buttons and short labels where useful.
-   Provide visible disabled states for undo/redo when no action is
    available.
-   Use a confirmation dialog before clearing all regions.
-   Do not silently discard unsaved artwork.
-   Save automatically or preserve editor state during navigation where
    practical.
-   Ensure the toolbar does not overlap the drawing on small screens.

## 6.6 My Artwork gallery

### Purpose

Allow a child and parent to revisit completed or in-progress artwork.

### Artwork record

Each saved artwork should store:

-   Unique artwork ID.
-   Illustration ID.
-   Artwork title.
-   Region-color mapping.
-   Created timestamp.
-   Updated timestamp.
-   Optional preview image/blob.
-   Schema version for future migrations.

Example data structure:

``` ts
type ArtworkRecord = {
  id: string;
  illustrationId: string;
  title: string;
  regionColors: Record<string, string>;
  createdAt: number;
  updatedAt: number;
  previewBlob?: Blob;
  schemaVersion: number;
};
```

### Required actions

-   Open an artwork.
-   Continue editing it.
-   Export it as PNG.
-   Delete it after a confirmation step.
-   Show a friendly empty state when there are no saved pictures.

### Persistence

Use IndexedDB for records and image blobs. `localStorage` may be used
for small preferences only.

Requirements: - Artwork must survive page reloads. - Handle storage
errors gracefully. - Avoid storing huge base64 strings when blobs are
suitable. - Keep a version field for future data migrations. - If
storage is unavailable or full, show a clear, parent-friendly message
rather than silently failing.

## 6.7 PNG export

Provide a **Download Picture** action.

Implementation requirements: 1. Clone or serialize the current SVG. 2.
Apply the current region colors. 3. Preserve the viewBox and aspect
ratio. 4. Render to an offscreen canvas at a sensible high resolution.
5. Export as PNG. 6. Trigger a browser download using a meaningful
filename. 7. Revoke temporary object URLs when no longer needed. 8.
Handle export errors with a friendly message.

The exported image should have a clean white background unless a
transparent background is explicitly chosen as a future option. The
black outlines must remain crisp.

Test export on mobile browsers where download behavior may differ.

------------------------------------------------------------------------

# 7. Coloring Engine: Detailed Engineering Requirements

## 7.1 Data model

Define a strongly typed illustration model.

``` ts
type IllustrationCategory =
  | "animals"
  | "dinosaurs"
  | "vehicles"
  | "underwater"
  | "farm"
  | "fantasy"
  | "space"
  | "food"
  | "nature"
  | "objects";

type IllustrationDifficulty = "easy" | "medium";

type IllustrationDefinition = {
  id: string;
  title: string;
  category: IllustrationCategory;
  difficulty: IllustrationDifficulty;
  thumbnail: string;
  svgAsset: string;
  regionIds: string[];
  altText: string;
};
```

The actual app may use a different structure if it is cleaner, but all
equivalent information must be present.

## 7.2 Color state

Represent the artwork's coloring as a mapping:

``` ts
type RegionColorMap = Record<string, string>;
```

For a new illustration, all fillable regions should default to white
(`#FFFFFF`) unless the illustration schema defines another neutral
starting fill.

## 7.3 History model

Undo/redo must be predictable and reliable.

Recommended history action:

``` ts
type ColorAction = {
  regionId: string;
  previousColor: string;
  nextColor: string;
};
```

Maintain: - A sequence of applied actions. - A current history index or
undo/redo stacks. - A maximum history size appropriate for memory usage,
for example 100 actions. - No history entry when a region is assigned
its existing color.

When a new action occurs after undo, discard the redo branch.

A single tap should be one history action. Do not group unrelated taps
unexpectedly.

## 7.4 Eraser

The eraser should be a tool mode. When enabled, tapping a region
restores it to its default fill color. The user should be able to switch
back to a selected color with one tap on a swatch.

The eraser action must be undoable.

## 7.5 Clear all

Clear all should: - Ask for confirmation. - Reset all region colors to
defaults. - Be undoable as a single logical operation if practical. -
Never delete the saved artwork record unless the user explicitly deletes
it.

## 7.6 SVG loading and validation

-   Load local SVG assets.
-   Validate that each declared region ID exists in the SVG.
-   Validate that all fillable IDs are unique.
-   Validate that all fillable paths are closed or otherwise safely
    fillable.
-   Reject unsafe SVG features such as script elements, inline event
    handlers, or unexpected external resource references.
-   Keep all illustration assets bundled or cached locally.
-   Display a graceful fallback if an asset fails to load.

## 7.7 Performance

-   Avoid rerendering the entire application for every tap.
-   Update only the relevant SVG region when possible.
-   Keep the SVG DOM reasonably small.
-   Use stable keys and memoization where useful.
-   Avoid heavy animation on every tap.
-   Test with the largest illustration in the library.
-   Ensure the editor remains responsive on modest Android hardware.

------------------------------------------------------------------------

# 8. Illustration Production Specification

The illustration library is a core part of the product, not optional
sample content.

## 8.1 Visual style

Create original, preschool-friendly line art with: - Thick, smooth, dark
outlines. - Large enclosed coloring regions. - Simple recognizable
shapes. - Friendly expressions. - Minimal clutter. - Rounded forms. -
White interiors before coloring. - Consistent visual scale and line
weight.

Avoid: - Tiny intricate patterns. - Excessively detailed backgrounds. -
Thin lines that are hard to tap. - Scary expressions or violent
themes. - Brand mascots or copyrighted characters. - Stereotyped or
inappropriate depictions.

## 8.2 Content diversity

The 100 illustrations should include variety in: - Animals and
objects. - Shapes and poses. - Composition. - Number and size of
fillable regions. - Simple and moderately detailed pages.

Do not make all pages nearly identical.

## 8.3 SVG deliverable requirements

Every illustration must: - Be a valid SVG. - Use a consistent viewBox. -
Have a unique illustration ID in metadata. - Have at least 4
independently fillable regions where appropriate. - Use unique region
IDs. - Preserve outlines when filled. - Have useful alt text. - Have a
thumbnail. - Work without internet access.

A page with only one large fillable region does not demonstrate the
required coloring experience. Aim for several large, distinct regions
per page.

## 8.4 Asset generation workflow

If the coding agent has access to an image or vector-generation tool: -
Generate original line-art concepts. - Convert or recreate them as SVG
paths with separate regions. - Inspect region closure and hit areas. -
Test every region in the editor. - Do not assume a generated raster
image can be converted into reliable fillable SVG automatically.

If the environment cannot generate all 100 polished assets in one
operation: - Build the complete content pipeline. - Add assets in
batches. - Track asset completion in a manifest. - Do not label
placeholder or duplicate pages as finished illustrations. - Clearly
report the exact number of real, tested pages included.

The release requirement remains 100 distinct, functional coloring pages.

------------------------------------------------------------------------

# 9. Visual Design System

## 9.1 Overall direction

The app should feel like a premium, friendly preschool product.

Use: - Soft pastel surfaces. - Bright accents. - Rounded corners. -
Large illustrated cards. - Friendly, legible typography. - Gentle
shadows. - Comfortable whitespace. - Simple icons. - Playful but
restrained motion.

Suggested palette for the interface: - Sky blue. - Butter yellow. -
Pastel pink. - Mint green. - Lavender. - Peach. - Warm off-white.

Do not confuse the interface palette with the 64-color drawing palette.
They serve different purposes.

## 9.2 Typography

Choose a highly legible rounded sans-serif font with good support for
required languages. Use a small number of font weights.

Avoid: - Thin weights. - Decorative fonts for important controls. -
Small labels. - Long blocks of instructions in the child interface.

## 9.3 Component styling

Use consistent: - Button heights. - Corner radii. - Spacing. - Icon
sizes. - Selected and disabled states. - Focus states. - Card
proportions.

Create reusable design tokens rather than hardcoding unrelated values
across components.

## 9.4 Motion

Animations should be subtle and brief: - Button press feedback. - Color
swatch selection. - Gentle page transition. - Small completion
celebration.

Respect `prefers-reduced-motion`. Do not use flashing, rapid movement,
or endless distracting animations.

## 9.5 Sound

Sound is optional and should be off by default unless the product team
explicitly chooses otherwise. If added: - Keep volume low. - Avoid loud
surprises. - Provide a parent-controlled mute option. - Do not make
sound necessary to understand an action.

------------------------------------------------------------------------

# 10. Responsive Layout and Touch Interaction

## Mobile portrait

-   Use the full available viewport.
-   Keep the illustration as large as possible.
-   Put the palette in a bottom region or horizontal tray.
-   Keep toolbar controls visible.
-   Avoid accidental page scroll while coloring.
-   Respect safe areas on devices with rounded corners or system bars.

## Tablet portrait

-   Use a larger illustration workspace.
-   Keep palette controls accessible below or beside the drawing.
-   Avoid excessive unused space.

## Landscape

-   Consider a side palette and toolbar.
-   Ensure the illustration remains large.
-   Do not allow controls to obscure important parts of the drawing.

## Desktop

-   Center the editor in a comfortable maximum-width layout.
-   Keep the illustration prominent.
-   Provide keyboard support for parent-assisted use.
-   Do not make desktop layout the design priority at the expense of
    mobile.

## Touch target guidance

Aim for controls around 44--56 CSS pixels or larger where practical.
Important actions should not be adjacent in ways that cause accidental
taps.

Test actual touch behavior, not only responsive screenshots.

------------------------------------------------------------------------

# 11. Accessibility and Inclusive Design

Although the primary audience is preschool children, implement sensible
accessibility:

-   Semantic buttons and headings.
-   Accessible names for icon-only controls.
-   Keyboard focus indicators.
-   Screen-reader labels for major actions.
-   Sufficient contrast for controls and text.
-   Do not rely only on color to show selection.
-   Support reduced motion.
-   Keep touch targets large.
-   Provide useful alt text for illustrations.
-   Avoid unnecessary time-based interactions.

The coloring canvas should remain usable with touch, mouse, and stylus.

------------------------------------------------------------------------

# 12. Child Safety, Privacy, and Trust

This is a children's application. Privacy and safety must be considered
from the beginning.

## Required safeguards

-   No advertisements.
-   No public profiles.
-   No chat.
-   No public comments.
-   No public sharing feed.
-   No location tracking.
-   No unnecessary personal data collection.
-   No mandatory account.
-   No behavioral advertising.
-   No third-party trackers by default.
-   No external links in the child-facing experience.
-   No unmoderated user-generated content.

## Local-first data

Store artwork on the device by default. Do not upload children's artwork
to a server in the first release.

## Parent area

If a parent area is implemented: - Keep it separate from child
navigation. - Use a simple parent verification gate. - Do not treat a
trivial arithmetic question as strong security. - Avoid collecting
parent or child personal details unless necessary. - Explain clearly
what local data is stored and how to clear it.

## Legal and compliance note

Design with applicable children's privacy requirements in mind,
including COPPA where applicable and India's applicable data-protection
requirements. This specification is not a legal compliance
certification. Before public release, the product owner should obtain
appropriate legal review for the markets in which the app will be
offered.

------------------------------------------------------------------------

# 13. PWA and Offline Requirements

Make the web application installable as a PWA.

Required: - Valid web app manifest. - App name and short name. -
Appropriate application icons. - Theme and background colors. - Service
worker. - Cached application shell. - Cached essential styles, scripts,
fonts, and illustration assets. - Offline fallback behavior. - Install
instructions for supported browsers.

## Offline behavior

After the first successful load and cache process: - Home screen should
open offline. - Gallery should show cached illustrations. - Coloring
editor should work for cached pages. - Palette should work offline. -
Artwork should save locally. - Saved artwork should reopen offline. -
PNG export should work offline if the browser supports it.

Do not claim that all 100 pages are available offline unless all 100
assets have actually been cached. If the full library is too large,
implement a clear strategy to cache the core library and cache
additional pages when opened, with a visible offline-availability state.

------------------------------------------------------------------------

# 14. Error Handling and Empty States

Design friendly, non-technical messages.

Examples: - Illustration failed to load: "Oops! This picture couldn't
open. Try another one." - Artwork could not save: "We couldn't save this
picture on this device. Please try again." - No saved artwork: "Your
artwork will appear here. Let's make your first picture!" - Export
failed: "We couldn't download this picture right now. Please try again."

Do not expose stack traces or raw technical errors to children.

Log useful diagnostic details in development mode, without collecting
children's personal information.

------------------------------------------------------------------------

# 15. Suggested Project Structure

Adapt as needed, but keep responsibilities clear.

``` text
little-color-world/
├── public/
│   ├── icons/
│   ├── illustrations/
│   │   ├── animals/
│   │   ├── dinosaurs/
│   │   ├── vehicles/
│   │   ├── underwater/
│   │   ├── farm/
│   │   ├── fantasy/
│   │   ├── space/
│   │   ├── food/
│   │   ├── nature/
│   │   └── objects/
│   └── manifest.webmanifest
├── src/
│   ├── app/
│   ├── components/
│   │   ├── AppHeader/
│   │   ├── ColorPalette/
│   │   ├── ColoringCanvas/
│   │   ├── DrawingToolbar/
│   │   ├── IllustrationCard/
│   │   ├── CategorySelector/
│   │   └── Celebration/
│   ├── pages/
│   │   ├── Home/
│   │   ├── Gallery/
│   │   ├── Editor/
│   │   └── MyArtwork/
│   ├── data/
│   │   ├── colors.ts
│   │   ├── categories.ts
│   │   └── illustrations.ts
│   ├── hooks/
│   ├── services/
│   │   ├── artworkStorage/
│   │   ├── exportService/
│   │   └── illustrationService/
│   ├── state/
│   ├── types/
│   ├── utils/
│   └── styles/
├── tests/
│   ├── unit/
│   ├── components/
│   └── e2e/
├── scripts/
│   └── validate-illustrations.*
├── README.md
└── package.json
```

------------------------------------------------------------------------

# 16. Routing and Navigation

Use a simple routing solution such as React Router.

Suggested routes: - `/` --- Home - `/gallery` --- All coloring pages -
`/gallery/:category` --- Category gallery - `/color/:illustrationId` ---
New coloring session - `/artwork` --- Saved artwork -
`/artwork/:artworkId` --- Reopen saved artwork

If a route is refreshed: - The application should recover the correct
screen. - A saved artwork route should load the correct record. - A new
coloring session should initialize the illustration correctly. - Invalid
IDs should show a friendly not-found state.

Avoid losing work during route changes.

------------------------------------------------------------------------

# 17. State Management

Separate application state into sensible domains.

Suggested state: - Current route and selected illustration. - Selected
color. - Current tool mode (`paint` or `eraser`). - Region-color
mapping. - Undo history. - Redo history. - Current artwork ID, if
editing a saved item. - Save status. - Palette category. - Recently
opened illustrations.

Do not put every state variable into one global store without reason.

Persist only what needs persistence. Keep transient UI state in
components where appropriate.

------------------------------------------------------------------------

# 18. Testing Plan and Acceptance Criteria

The coding agent must run tests and provide results.

## 18.1 Illustration library tests

-   At least 100 distinct illustration records exist.
-   Every illustration ID is unique.
-   Every illustration has a title, category, thumbnail, and SVG asset.
-   Every SVG loads successfully.
-   Every SVG has unique fillable region IDs.
-   Every declared region ID exists in the SVG.
-   No unsafe SVG script or event-handler content exists.
-   The 100 pages are not all duplicates of one source file.

## 18.2 Color palette tests

-   At least 60 distinct HEX values exist.
-   Every HEX value is valid.
-   Every color has a display name.
-   Selecting a color updates the selected state.
-   Selecting a color does not recolor existing regions.

## 18.3 Coloring tests

-   Tapping one region changes only that region.
-   Tapping a second region changes only the second region.
-   The outline remains visible.
-   Eraser resets only the selected region.
-   Undo restores the previous color.
-   Redo reapplies the color.
-   A new action after undo clears the redo branch.
-   Repeatedly selecting the same color does not create redundant
    history entries.
-   Clear all resets all regions after confirmation.

## 18.4 Persistence tests

-   Saving creates an artwork record.
-   Saved artwork survives a browser refresh.
-   Reopening artwork restores the exact region colors.
-   Editing a saved artwork updates the correct record.
-   Deleting artwork removes it after confirmation.
-   Storage errors are handled gracefully.

## 18.5 Export tests

-   PNG export produces a valid image.
-   The image includes the current fills.
-   The image includes the black outlines.
-   The aspect ratio is correct.
-   The output filename is meaningful.
-   Temporary resources are cleaned up.

## 18.6 Responsive tests

Test at minimum: - Small phone viewport. - Typical Android phone
viewport. - Tablet portrait. - Tablet landscape. - Desktop browser.

Verify: - No controls are clipped. - Palette is usable. - Illustration
is not obscured. - Touch targets are sufficiently large. - The page does
not scroll accidentally while coloring.

## 18.7 PWA tests

-   Manifest is valid.
-   Service worker registers.
-   App can be installed in a supported browser.
-   Cached application shell opens offline.
-   Cached illustration pages can be colored offline.
-   Local artwork remains accessible offline.

## 18.8 Final manual test

Perform this exact flow:

1.  Open the app.
2.  Tap Start Coloring.
3.  Open the Animals category.
4.  Select the elephant illustration.
5.  Select blue.
6.  Tap the elephant body.
7.  Select pink.
8.  Tap the elephant ear.
9.  Select green.
10. Tap a grass region.
11. Undo the grass color.
12. Redo the grass color.
13. Use the eraser on the ear.
14. Save the artwork.
15. Return to Home.
16. Open My Artwork.
17. Reopen the elephant.
18. Confirm the body and grass are blue/green and the ear is white.
19. Export as PNG.
20. Refresh the app and confirm the saved artwork still exists.

The coding agent must report whether this flow passed.

------------------------------------------------------------------------

# 19. Development Phases

Do not attempt to create every feature in one untested code dump. Work
in phases.

## Phase 1 --- Repository and foundation

-   Inspect repository.
-   Initialize React, TypeScript, and Vite if needed.
-   Set up linting and formatting.
-   Create design tokens.
-   Add routing.
-   Build responsive app shell.
-   Confirm development server and production build work.

**Exit criteria:** App starts, routes work, responsive shell is present.

## Phase 2 --- Home and gallery

-   Build home screen.
-   Build category navigation.
-   Build illustration cards.
-   Define illustration metadata.
-   Add a small initial set of real SVG illustrations for integration
    testing.

**Exit criteria:** User can navigate from home to gallery and select an
illustration.

## Phase 3 --- SVG coloring engine

-   Load SVG illustrations safely.
-   Identify fillable regions.
-   Implement selected color.
-   Implement tap-to-fill.
-   Preserve outlines.
-   Handle touch and pointer interactions.

**Exit criteria:** Multiple regions can be independently colored.

## Phase 4 --- Tools and history

-   Add undo and redo.
-   Add eraser.
-   Add clear-all confirmation.
-   Add previous and next navigation.
-   Preserve current session state.

**Exit criteria:** All editor tools work and are tested.

## Phase 5 --- Storage and export

-   Implement IndexedDB.
-   Save and reopen artwork.
-   Build My Artwork gallery.
-   Implement PNG export.
-   Handle storage and export failures.

**Exit criteria:** Artwork survives reload and can be exported.

## Phase 6 --- Complete illustration library

-   Produce all 100 distinct illustrations.
-   Add thumbnails and metadata.
-   Validate all region IDs.
-   Test each page in the editor.
-   Run duplicate and asset integrity checks.

**Exit criteria:** 100 distinct, valid, fillable pages are available.

## Phase 7 --- PWA and offline

-   Add manifest.
-   Add service worker.
-   Configure caching.
-   Test offline behavior.
-   Add installation guidance.

**Exit criteria:** App is installable and core functions work offline
after caching.

## Phase 8 --- Polish and quality assurance

-   Refine responsive layouts.
-   Improve touch targets.
-   Add gentle feedback and celebration.
-   Check accessibility.
-   Run unit and end-to-end tests.
-   Fix defects.
-   Verify production build.

**Exit criteria:** All release acceptance criteria pass or remaining
limitations are explicitly documented.

------------------------------------------------------------------------

# 20. Performance and Quality Targets

Use these as engineering goals, not unsupported marketing claims.

-   Keep initial application loading lightweight.
-   Lazy-load gallery thumbnails and illustration assets where
    appropriate.
-   Avoid loading every full SVG into memory at startup.
-   Keep editor interactions responsive on modest Android devices.
-   Use SVG viewBox scaling rather than raster enlargement.
-   Avoid unnecessary rerenders.
-   Keep animations short and optional.
-   Handle large history stacks without memory leaks.
-   Clean up object URLs and event listeners.
-   Test performance with a representative complex page.

------------------------------------------------------------------------

# 21. Security and Data Handling

Even without a backend, apply good security practices:

-   Sanitize imported or generated SVG content.
-   Do not use `dangerouslySetInnerHTML` with untrusted content.
-   Avoid arbitrary external scripts.
-   Keep dependencies minimal and current.
-   Do not include API secrets in frontend code.
-   Do not collect personal information.
-   Do not add remote tracking by default.
-   Validate IndexedDB records before rendering.
-   Handle malformed saved records without crashing the app.

If a future backend is proposed, do not implement it without a separate
privacy and security review.

------------------------------------------------------------------------

# 22. README and Handover Requirements

Create a thorough `README.md` containing:

1.  Product overview.
2.  Feature list.
3.  Technology stack.
4.  Prerequisites.
5.  Installation instructions.
6.  Development server command.
7.  Test command.
8.  Lint command.
9.  Production build command.
10. Preview command.
11. Deployment instructions.
12. PWA installation instructions.
13. Offline behavior explanation.
14. How artwork is stored.
15. How PNG export works.
16. How to add a new coloring illustration.
17. SVG region naming rules.
18. How to add a new color.
19. Troubleshooting.

Document exact commands based on the final `package.json`, not guessed
commands.

------------------------------------------------------------------------

# 23. Deployment Guidance

Prepare the app for deployment to a static hosting provider such as
Vercel, Netlify, Cloudflare Pages, or another suitable host.

Requirements: - Production build succeeds. - Client-side routes have
appropriate fallback configuration. - Static SVG assets are served
correctly. - PWA manifest and service worker are served with appropriate
paths. - HTTPS is used in production because PWA features generally
require a secure context. - No server secrets are required for the
local-first first release.

Include a deployment section in the README for the chosen provider. Do
not claim deployment has happened unless it actually has.

------------------------------------------------------------------------

# 24. Future Expansion Ideas (Do Not Block the First Release)

Keep the codebase extensible for possible later features: - Additional
illustration packs. - More languages. - Parent-controlled sound
settings. - Printable PDF coloring pages. - More drawing tools, such as
a simple brush or stamp tool. - Optional cloud backup controlled by a
parent. - Android packaging with Capacitor. - A parent area with privacy
information and storage controls.

Do not build these before the core coloring experience is reliable.

------------------------------------------------------------------------

# 25. Master Instructions to the Coding Agent

You are responsible for delivering the working application described in
this document.

Follow these rules throughout development:

1.  **Build functionality before decoration.** The SVG coloring
    interaction is the central feature.
2.  **Do not fake content.** A duplicate image with a different title
    does not count as a new coloring page.
3.  **Do not fake completion.** A button that looks interactive but has
    no working action is not complete.
4.  **Use real region-based SVG coloring.** Each fillable region must be
    independently colorable.
5.  **Keep the child experience simple.** Avoid unnecessary settings,
    text, and navigation.
6.  **Prioritize mobile touch.** Test on phone and tablet viewport
    sizes.
7.  **Persist artwork.** Refreshing the page must not erase saved work.
8.  **Make offline behavior real.** Test with the browser offline, not
    merely by adding a PWA manifest.
9.  **Protect children's privacy.** Do not add ads, chat, trackers, or
    unnecessary data collection.
10. **Use original or properly licensed art.** Never use famous
    protected cartoon characters without permission.
11. **Write maintainable code.** Use types, reusable components, and
    clear service boundaries.
12. **Test as you build.** Run tests after each major phase.
13. **Document limitations honestly.** State what is complete,
    incomplete, or not verified.
14. **Do not stop at a prototype.** Continue until the main acceptance
    criteria are satisfied.

## Required final response from the coding agent

At the end of the implementation, provide a concise but complete
handover report with:

### A. What was built

List the screens and working features.

### B. Content inventory

Report: - Number of distinct illustrations. - Number of categories. -
Number of distinct colors. - Whether every illustration was tested for
region coloring.

### C. Technical details

Report: - Framework and libraries. - Storage approach. - SVG interaction
approach. - PWA and caching approach.

### D. Test results

Report: - Unit test result. - Component test result. - End-to-end test
result, if available. - Manual test flow result. - Responsive
device/viewport checks. - Offline checks.

### E. Commands

Provide exact commands to: - Install dependencies. - Start
development. - Run tests. - Build production. - Preview production.

### F. Remaining work

List every incomplete requirement or known limitation. Do not hide
missing illustrations or untested features.

### G. Deployment

Explain how to deploy the finished app and how to install it on an
Android device.

------------------------------------------------------------------------

# 26. Final Product Acceptance Checklist

The project is ready for its first release only when the following are
true:

-   [ ] Home screen is complete and navigable.
-   [ ] Gallery has at least 100 distinct illustrations.
-   [ ] All 10 categories are represented.
-   [ ] Each illustration has valid metadata and a working SVG.
-   [ ] Each illustration has independently fillable regions.
-   [ ] At least 60 distinct colors are available.
-   [ ] Color selection works.
-   [ ] Tapping one region changes only that region.
-   [ ] Black outlines remain visible.
-   [ ] Undo works.
-   [ ] Redo works.
-   [ ] Eraser works.
-   [ ] Clear-all confirmation works.
-   [ ] Artwork can be saved locally.
-   [ ] Artwork survives refresh.
-   [ ] Artwork can be reopened and edited.
-   [ ] Artwork can be deleted.
-   [ ] PNG export works.
-   [ ] Mobile layout works.
-   [ ] Tablet layout works.
-   [ ] Desktop layout remains usable.
-   [ ] PWA manifest is valid.
-   [ ] Service worker works.
-   [ ] Core offline experience works.
-   [ ] No advertisements are present.
-   [ ] No unnecessary personal data is collected.
-   [ ] README and setup instructions are complete.
-   [ ] Production build succeeds.
-   [ ] Known limitations are documented.

------------------------------------------------------------------------

# 27. Start Here

Begin by inspecting the repository and confirming the available
development environment.

Then: 1. Create the project foundation. 2. Build the home and gallery
screens. 3. Implement one genuinely functional SVG coloring page. 4.
Prove independent region coloring, undo, redo, and saving. 5. Only after
that foundation works, scale the library to 100 illustrations. 6.
Complete PWA, offline, responsive, and testing requirements. 7. Provide
the final handover report.

**The defining product experience is simple: a small child chooses a
picture, chooses any color, taps one part of the picture, and watches
that part fill with color. Make that experience delightful, reliable,
safe, and effortless.**
