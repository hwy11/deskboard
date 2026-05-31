# Deskboard v2 Design

Date: 2026-05-31

## Goal

Deskboard v2 becomes a standalone macOS desktop app instead of an Uebersicht widget. It keeps the current visual direction, but replaces config-only grid layout with an editable canvas: an Agent can write content and rough layout hints, while the user can drag, resize, and fine-tune the result.

The first v2 release should not become a full document editor. It should focus on layout editing, interactive todos, readable overflow, and reliable local persistence.

## Chosen Approach

Use Tauri + React.

Tauri handles the native shell: desktop-style window behavior, menu bar/tray entry points, local file access, and persistence. React handles the canvas, modules, drag/resize interactions, scrolling content, and display states. This is lighter than Electron and better suited to a small always-on desktop companion.

## Repository Shape

Move the current v1 implementation into `Old Version/` so it remains available for reference and rollback. The repository root becomes the v2 app.

Reuse only the useful v1 concepts:

- visual palette and glass-like material direction
- module concepts: text, todo, quote, and content-first examples
- Agent-facing documentation style

Replace the v1-specific pieces:

- Uebersicht entrypoint and command-based loading
- grid/template renderer
- `layout.cells` as the primary layout contract
- static todo rendering

## Data Model

Use two local files:

- `deskboard.yaml`: Agent-owned content file.
- `layout-state.json`: app-owned user layout and interaction state.

By default both files live in `~/Library/Application Support/Deskboard/`. The app should also support a development override through `DESKBOARD_CONFIG_DIR`, so local development can point at fixture files in the repository.

`deskboard.yaml` contains board metadata, modules, and optional rough layout hints. The Agent should primarily edit this file. It should be easy to validate and easy to regenerate. Module ids must be stable because layout state is keyed by id.

Minimum first-release shape:

```yaml
version: 2
board:
  title: "2026 年 6 月"
  accent: "#9B8B6E"
  appearance: "glass-light"
modules:
  - id: fortune
    type: text
    title: "本月运势"
    content: |
      Markdown content goes here.
    layout_hint:
      size: large
      priority: 1
  - id: todos
    type: todo
    title: "本月 TODO"
    groups:
      - id: math
        name: "数学"
        items:
          - id: math-1000
            text: "数学 1000 题"
  - id: cover
    type: image
    title: "参考图"
    source: "/Users/hwy/Pictures/month.png"
    fit: cover
  - id: principle
    type: quote
    title: "指导思想"
    items:
      - text: "这件事是否增加长期定价权？"
        author: ""
```

Required module fields:

- all modules: `id`, `type`, `title`
- `text`: `content`
- `todo`: `groups[].id`, `groups[].name`, `groups[].items[].id`, `groups[].items[].text`
- `image`: `source`; `fit` defaults to `contain` and supports `contain` or `cover`
- `quote`: `items[].text`; `author` is optional

Optional rough layout hints:

- `layout_hint.size`: `small`, `medium`, `large`, or `wide`
- `layout_hint.priority`: lower numbers place earlier
- `layout_hint.aspect_ratio`: useful for image modules

`layout-state.json` stores user adjustments:

- module id
- x, y, width, height
- z-index
- collapsed state if supported later
- todo checked overrides

Todo checked overrides are keyed by task id, not task text or index. The minimum shape is:

```json
{
  "version": 1,
  "modules": {
    "fortune": { "x": 48, "y": 48, "width": 620, "height": 520, "z": 1 },
    "todos": { "x": 700, "y": 48, "width": 420, "height": 520, "z": 2 }
  },
  "todos": {
    "todos": {
      "math-1000": true
    }
  }
}
```

The app merges both files at runtime. Content changes should not wipe user layout unless a module id disappears. New modules get placed by an auto-layout fallback. Removed module state can remain in `layout-state.json` for one release cycle, but it must not render.

## First Module Set

V2 first release supports four modules:

- `text`: title plus Markdown body. Overflow scrolls inside the module.
- `todo`: grouped tasks with clickable checkboxes. Checked state persists in `layout-state.json`.
- `image`: local file path or remote URL, with fit modes such as contain and cover.
- `quote`: one or more quotes, rendered as a compact reading card with internal scrolling when needed.

No full in-app content editor in the first release. The app may provide "open config" and "reload config" commands.

## Canvas And Modes

The main view is a transparent, frameless macOS window sized to the available desktop area. First release behavior:

- visible on the desktop without normal window chrome
- not shown in the Dock as a primary app window
- managed from a menu bar/tray item
- normal mode does not intercept clicks except inside interactive module areas, such as todo checkboxes and scrollable text
- edit mode intercepts pointer events for dragging and resizing

If true desktop-level placement is unreliable in Tauri on the first implementation pass, use a stable always-on-bottom or desktop-like transparent window and document the limitation. The user-facing interaction model should still be "desktop canvas controlled from the menu bar."

In normal mode it should look polished and passive: no handles, no edit controls, no accidental text editing.

Edit mode is entered from the native menu bar/tray. In edit mode:

- each module shows an outline
- modules can be dragged
- modules can be resized
- selected module can move forward/backward in z-order
- exiting edit mode saves `layout-state.json`

Todo checking is allowed in normal mode because it is an intentional module interaction. Dragging and resizing require edit mode.

## Auto Layout

The Agent should not need perfect coordinates. The app should provide a simple auto-placement pass for modules without saved layout:

- large text modules get wider default cards
- todos and quotes get narrower cards
- images use their configured aspect ratio when provided
- modules avoid exact overlap where practical

This is a fallback, not a design system. User edits are the final source of truth.

## Agent Documentation

Replace `AGENT-LAYOUT.md` with a v2 guide that tells Agents:

- edit `deskboard.yaml`, not `layout-state.json`
- keep stable module ids
- set module type, title, content, and optional priority/size hints
- let the app and user handle final placement
- avoid hard-coded pixel-perfect layout unless explicitly asked

The guide should include a short example config and migration notes from v1.

## Error Handling

If `deskboard.yaml` is invalid, show a readable error panel on the canvas and keep the last valid layout state. If an image fails to load, show a placeholder inside that module. If `layout-state.json` is missing or corrupted, regenerate layout state from the content file and keep a backup of the bad file when feasible.

## Testing

Core behavior should be testable without launching the native app:

- schema/config parsing
- merging content with layout state
- auto-layout fallback
- todo checked-state persistence logic
- migration helpers for v1-style examples where useful

Frontend behavior should be verified with browser-level tests or manual dev-server checks:

- normal mode has no drag handles
- edit mode exposes drag/resize affordances
- text overflow scrolls inside cards
- todo checking persists after reload

## Non-Goals For First Release

- rich in-app Markdown editing
- multi-board cloud sync
- collaboration
- plugin marketplace
- complex template gallery
- perfect automatic design layout

## Success Criteria

The first v2 is successful when an Agent can generate a board from structured content, the app displays it as a polished desktop canvas, and the user can fix bad layout by entering edit mode and dragging/resizing modules without touching YAML.
