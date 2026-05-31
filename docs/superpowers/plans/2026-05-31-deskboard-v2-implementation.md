# Deskboard v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Deskboard as a standalone Tauri + React desktop canvas with Agent-owned content, app-owned layout state, draggable/resizable modules, scrollable text, images, quotes, and persistent todo checks.

**Architecture:** Preserve the current v1 implementation under `Old Version/`, then make the repository root a v2 Tauri app. The renderer owns canvas/module interactions, while Rust commands own config directory discovery and file persistence. Core parsing, state merge, and auto-layout stay in testable TypeScript modules.

**Tech Stack:** Tauri 2, React, Vite, TypeScript, Vitest, js-yaml, marked, interact.js, Rust serde.

---

## File Structure

- Move v1 files into `Old Version/`: `index.jsx`, `src/`, `templates/`, `EXAMPLES/`, `config.yaml`, `schema.json`, `AGENT-LAYOUT.md`, current README/package files as needed for reference.
- Create root v2 app files: `package.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`.
- Create Tauri shell files: `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`.
- Create core modules:
  - `src/core/types.ts`: shared board/module/layout types.
  - `src/core/boardSchema.ts`: runtime validation and defaults.
  - `src/core/config.ts`: YAML parsing and config-dir resolution helpers for frontend tests.
  - `src/core/layoutState.ts`: layout-state defaults, merge, todo overrides.
  - `src/core/autoLayout.ts`: placement fallback for new modules.
- Create UI modules:
  - `src/components/Canvas.tsx`: normal/edit mode canvas, drag/resize wiring.
  - `src/components/ModuleCard.tsx`: shared card shell.
  - `src/components/TextModule.tsx`, `TodoModule.tsx`, `ImageModule.tsx`, `QuoteModule.tsx`.
  - `src/components/Toolbar.tsx`: small edit-mode toolbar.
- Create tests:
  - `src/core/config.test.ts`
  - `src/core/layoutState.test.ts`
  - `src/core/autoLayout.test.ts`
  - `src/components/TodoModule.test.tsx`
- Create docs/config examples:
  - `deskboard.example.yaml`
  - `AGENT-LAYOUT.md` rewritten for v2.
  - `README.md` rewritten for standalone app.

## Task 1: Preserve v1 Under `Old Version/`

**Files:**
- Create directory: `Old Version/`
- Move: `index.jsx`, `src/`, `templates/`, `EXAMPLES/`, `config.yaml`, `schema.json`, `AGENT-LAYOUT.md`
- Copy or move for reference: current `README.md`, `package.json`, `package-lock.json`

- [ ] **Step 1: Move v1 implementation files**

Run:

```bash
mkdir -p "Old Version"
git mv index.jsx src templates EXAMPLES config.yaml schema.json AGENT-LAYOUT.md "Old Version/"
git mv README.md "Old Version/README.md"
git mv package.json "Old Version/package.json"
git mv package-lock.json "Old Version/package-lock.json"
```

Expected: files are staged as renames and the repository root is ready for v2 files.

- [ ] **Step 2: Add a v1 note**

Create `Old Version/README-OLD.md`:

```markdown
# Deskboard v1

This folder contains the original Uebersicht widget implementation.

It is kept for reference while Deskboard v2 moves to a standalone Tauri + React app. Do not add new v2 behavior here.
```

- [ ] **Step 3: Verify git sees renames**

Run:

```bash
git status --short
```

Expected: moved files appear under `Old Version/`.

- [ ] **Step 4: Commit**

Run:

```bash
git add "Old Version"
git commit -m "chore: preserve v1 under old version"
```

Expected: commit succeeds.

## Task 2: Scaffold Tauri + React Vite App

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`
- Create: `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/vite-env.d.ts`
- Create: `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `src-tauri/src/main.rs`

- [ ] **Step 1: Add package manifest**

Create `package.json`:

```json
{
  "name": "deskboard",
  "version": "2.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "tauri": "tauri"
  },
  "dependencies": {
    "@tauri-apps/api": "^2.0.0",
    "interactjs": "^1.10.27",
    "js-yaml": "^4.1.0",
    "marked": "^16.1.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@tauri-apps/cli": "^2.0.0",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@types/js-yaml": "^4.0.9",
    "@types/react": "^18.3.18",
    "@types/react-dom": "^18.3.5",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "^5.7.2",
    "vite": "^6.0.7",
    "vitest": "^3.2.4"
  }
}
```

- [ ] **Step 2: Add Vite and TypeScript config**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Deskboard</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `vite.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 3: Add Tauri shell**

Create `src-tauri/Cargo.toml`:

```toml
[package]
name = "deskboard"
version = "2.0.0"
description = "Deskboard desktop canvas"
authors = ["hwy"]
edition = "2021"

[lib]
name = "deskboard_lib"
crate-type = ["staticlib", "cdylib", "rlib"]

[build-dependencies]
tauri-build = { version = "2", features = [] }

[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tauri = { version = "2", features = ["tray-icon"] }
tauri-plugin-shell = "2"
dirs = "5"
```

Create `src-tauri/tauri.conf.json`:

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Deskboard",
  "version": "2.0.0",
  "identifier": "local.deskboard.app",
  "build": {
    "beforeDevCommand": "npm run dev",
    "devUrl": "http://127.0.0.1:5173",
    "beforeBuildCommand": "npm run build",
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "title": "Deskboard",
        "width": 1400,
        "height": 900,
        "decorations": false,
        "transparent": true,
        "resizable": false,
        "fullscreen": false,
        "skipTaskbar": true
      }
    ],
    "security": {
      "csp": null
    }
  },
  "bundle": {
    "active": true,
    "targets": "all",
    "icon": []
  }
}
```

Create `src-tauri/src/main.rs`:

```rust
use serde::{Deserialize, Serialize};
use std::{env, fs, path::PathBuf};
use tauri::{Manager, menu::{Menu, MenuItem}, tray::TrayIconBuilder};

#[derive(Debug, Serialize, Deserialize)]
struct FilePayload {
    content: String,
}

fn config_dir() -> Result<PathBuf, String> {
    if let Ok(dir) = env::var("DESKBOARD_CONFIG_DIR") {
        return Ok(PathBuf::from(dir));
    }

    dirs::home_dir()
        .map(|home| home.join("Library").join("Application Support").join("Deskboard"))
        .ok_or_else(|| "Unable to resolve home directory".to_string())
}

#[tauri::command]
fn read_board_file(name: String) -> Result<FilePayload, String> {
    let path = config_dir()?.join(name);
    let content = fs::read_to_string(path).map_err(|error| error.to_string())?;
    Ok(FilePayload { content })
}

#[tauri::command]
fn write_board_file(name: String, content: String) -> Result<(), String> {
    let dir = config_dir()?;
    fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    fs::write(dir.join(name), content).map_err(|error| error.to_string())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let edit = MenuItem::with_id(app, "toggle_edit", "Toggle Edit Mode", true, None::<&str>)?;
            let reload = MenuItem::with_id(app, "reload", "Reload Config", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&edit, &reload, &quit])?;

            TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(true)
                .build(app)?;

            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_always_on_bottom(true);
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![read_board_file, write_board_file])
        .run(tauri::generate_context!())
        .expect("error while running Deskboard");
}
```

- [ ] **Step 4: Add React entry**

Create `src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Create `src/App.tsx`:

```tsx
export function App() {
  return <main className="app-shell">Deskboard v2</main>;
}
```

Create `src/styles.css`:

```css
:root {
  color: #2e261d;
  background: transparent;
  font-family: "PingFang SC", "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
}

html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
  background: transparent;
}

.app-shell {
  width: 100%;
  height: 100%;
}
```

Create `src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 5: Install dependencies and verify**

Run:

```bash
npm install
npm test
npm run build
```

Expected: install succeeds, tests find no tests or pass, build succeeds.

- [ ] **Step 6: Commit**

Run:

```bash
git add package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.node.json src src-tauri
git commit -m "chore: scaffold tauri react app"
```

Expected: commit succeeds.

## Task 3: Add Core Types, Config Parsing, And Validation

**Files:**
- Create: `src/core/types.ts`
- Create: `src/core/boardSchema.ts`
- Create: `src/core/config.ts`
- Create: `src/core/config.test.ts`
- Create: `deskboard.example.yaml`

- [ ] **Step 1: Write failing config tests**

Create `src/core/config.test.ts`:

```ts
import { describe, expect, it } from 'vitest';

import { parseBoardYaml } from './config';

const validYaml = `
version: 2
board:
  title: "2026 年 6 月"
  accent: "#9B8B6E"
modules:
  - id: fortune
    type: text
    title: "本月运势"
    content: "保持节奏"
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
    source: "https://example.com/month.png"
    fit: cover
  - id: quote
    type: quote
    title: "指导思想"
    items:
      - text: "长期定价权"
        author: ""
`;

describe('parseBoardYaml', () => {
  it('parses v2 board content with all first-release module types', () => {
    const board = parseBoardYaml(validYaml);

    expect(board.version).toBe(2);
    expect(board.modules.map((module) => module.id)).toEqual(['fortune', 'todos', 'cover', 'quote']);
    expect(board.modules[2]).toMatchObject({ type: 'image', fit: 'cover' });
  });

  it('defaults image fit to contain', () => {
    const board = parseBoardYaml(validYaml.replace('    fit: cover\\n', ''));

    expect(board.modules[2]).toMatchObject({ type: 'image', fit: 'contain' });
  });

  it('rejects duplicate module ids', () => {
    expect(() => parseBoardYaml(validYaml.replace('id: quote', 'id: todos'))).toThrow(
      'Duplicate module id "todos"',
    );
  });

  it('requires stable todo item ids', () => {
    expect(() => parseBoardYaml(validYaml.replace('          - id: math-1000\\n', '          - '))).toThrow(
      'Todo item in group "math" is missing id',
    );
  });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run:

```bash
npm test -- src/core/config.test.ts
```

Expected: FAIL because `src/core/config.ts` does not exist.

- [ ] **Step 3: Add shared types**

Create `src/core/types.ts`:

```ts
export type ModuleSizeHint = 'small' | 'medium' | 'large' | 'wide';

export interface LayoutHint {
  size?: ModuleSizeHint;
  priority?: number;
  aspect_ratio?: number;
}

export interface BoardMeta {
  title: string;
  accent: string;
  appearance: 'glass-light';
}

interface BaseModule {
  id: string;
  type: 'text' | 'todo' | 'image' | 'quote';
  title: string;
  layout_hint?: LayoutHint;
}

export interface TextModule extends BaseModule {
  type: 'text';
  content: string;
}

export interface TodoItem {
  id: string;
  text: string;
}

export interface TodoGroup {
  id: string;
  name: string;
  items: TodoItem[];
}

export interface TodoModule extends BaseModule {
  type: 'todo';
  groups: TodoGroup[];
}

export interface ImageModule extends BaseModule {
  type: 'image';
  source: string;
  fit: 'contain' | 'cover';
}

export interface QuoteItem {
  text: string;
  author?: string;
}

export interface QuoteModule extends BaseModule {
  type: 'quote';
  items: QuoteItem[];
}

export type BoardModule = TextModule | TodoModule | ImageModule | QuoteModule;

export interface BoardConfig {
  version: 2;
  board: BoardMeta;
  modules: BoardModule[];
}
```

- [ ] **Step 4: Add parser and validator**

Create `src/core/config.ts`:

```ts
import yaml from 'js-yaml';

import type { BoardConfig, BoardModule } from './types';

function assertObject(value: unknown, label: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function readString(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} is required`);
  }
  return value;
}

function readOptionalNumber(value: unknown, label: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new Error(`${label} must be a number`);
  }
  return value;
}

function normalizeLayoutHint(value: unknown) {
  if (value === undefined) return undefined;
  assertObject(value, 'layout_hint');

  const size = value.size;
  if (size !== undefined && !['small', 'medium', 'large', 'wide'].includes(String(size))) {
    throw new Error('layout_hint.size must be small, medium, large, or wide');
  }

  return {
    size: size as 'small' | 'medium' | 'large' | 'wide' | undefined,
    priority: readOptionalNumber(value.priority, 'layout_hint.priority'),
    aspect_ratio: readOptionalNumber(value.aspect_ratio, 'layout_hint.aspect_ratio'),
  };
}

function normalizeModule(raw: unknown): BoardModule {
  assertObject(raw, 'module');
  const id = readString(raw.id, 'module.id');
  const title = readString(raw.title, `module "${id}".title`);
  const layout_hint = normalizeLayoutHint(raw.layout_hint);

  switch (raw.type) {
    case 'text':
      return {
        id,
        type: 'text',
        title,
        content: readString(raw.content, `module "${id}".content`),
        ...(layout_hint ? { layout_hint } : {}),
      };
    case 'todo': {
      if (!Array.isArray(raw.groups)) {
        throw new Error(`module "${id}".groups must be an array`);
      }

      return {
        id,
        type: 'todo',
        title,
        groups: raw.groups.map((group) => {
          assertObject(group, `todo group in "${id}"`);
          const groupId = readString(group.id, `Todo group in "${id}" is missing id`);
          if (!Array.isArray(group.items)) {
            throw new Error(`Todo group "${groupId}".items must be an array`);
          }
          return {
            id: groupId,
            name: readString(group.name, `Todo group "${groupId}".name`),
            items: group.items.map((item) => {
              assertObject(item, `todo item in "${groupId}"`);
              return {
                id: readString(item.id, `Todo item in group "${groupId}" is missing id`),
                text: readString(item.text, `Todo item in group "${groupId}" is missing text`),
              };
            }),
          };
        }),
        ...(layout_hint ? { layout_hint } : {}),
      };
    }
    case 'image': {
      const fit = raw.fit ?? 'contain';
      if (fit !== 'contain' && fit !== 'cover') {
        throw new Error(`module "${id}".fit must be contain or cover`);
      }
      return {
        id,
        type: 'image',
        title,
        source: readString(raw.source, `module "${id}".source`),
        fit,
        ...(layout_hint ? { layout_hint } : {}),
      };
    }
    case 'quote':
      if (!Array.isArray(raw.items)) {
        throw new Error(`module "${id}".items must be an array`);
      }
      return {
        id,
        type: 'quote',
        title,
        items: raw.items.map((item) => {
          assertObject(item, `quote item in "${id}"`);
          return {
            text: readString(item.text, `quote item in "${id}".text`),
            author: typeof item.author === 'string' ? item.author : undefined,
          };
        }),
        ...(layout_hint ? { layout_hint } : {}),
      };
    default:
      throw new Error(`Unsupported module type "${String(raw.type)}"`);
  }
}

export function parseBoardYaml(source: string): BoardConfig {
  const raw = yaml.load(source);
  assertObject(raw, 'deskboard.yaml');

  if (raw.version !== 2) {
    throw new Error('deskboard.yaml version must be 2');
  }

  assertObject(raw.board, 'board');
  if (!Array.isArray(raw.modules)) {
    throw new Error('modules must be an array');
  }

  const modules = raw.modules.map(normalizeModule);
  const seen = new Set<string>();
  for (const module of modules) {
    if (seen.has(module.id)) {
      throw new Error(`Duplicate module id "${module.id}"`);
    }
    seen.add(module.id);
  }

  return {
    version: 2,
    board: {
      title: readString(raw.board.title, 'board.title'),
      accent: typeof raw.board.accent === 'string' ? raw.board.accent : '#9B8B6E',
      appearance: 'glass-light',
    },
    modules,
  };
}
```

- [ ] **Step 5: Add example config**

Create `deskboard.example.yaml`:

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
      **起势** **启动月** **适合冲**

      6 月适合推进重要的事，但要看住睡眠、情绪冲动和训练伤。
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
            text: "数学 1000 题，高数和线代基础"
          - id: math-chapters
            text: "过完高数武忠祥前六章"
  - id: daily
    type: text
    title: "每日任务"
    content: |
      - 操作系统一小章加课后习题
      - 高数 15 题加总结思考
      - 计组一小章复习
    layout_hint:
      size: medium
      priority: 2
  - id: principle
    type: quote
    title: "指导思想"
    items:
      - text: "这件事是在增加我的长期定价权，还是只是在安慰我今天没白过？"
        author: ""
```

- [ ] **Step 6: Run tests**

Run:

```bash
npm test -- src/core/config.test.ts
```

Expected: PASS.

- [ ] **Step 7: Commit**

Run:

```bash
git add src/core deskboard.example.yaml
git commit -m "feat: parse v2 board config"
```

Expected: commit succeeds.

## Task 4: Add Layout State Merge And Todo Persistence

**Files:**
- Create: `src/core/layoutState.ts`
- Create: `src/core/layoutState.test.ts`

- [ ] **Step 1: Write failing layout-state tests**

Create `src/core/layoutState.test.ts`:

```ts
import { describe, expect, it } from 'vitest';

import type { BoardConfig } from './types';
import { mergeBoardState, toggleTodo } from './layoutState';

const board: BoardConfig = {
  version: 2,
  board: { title: 'June', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [
    { id: 'fortune', type: 'text', title: 'Fortune', content: 'Text' },
    {
      id: 'todos',
      type: 'todo',
      title: 'Todos',
      groups: [{ id: 'math', name: 'Math', items: [{ id: 'math-1000', text: '1000 problems' }] }],
    },
  ],
};

describe('layout state', () => {
  it('merges saved module placement with board modules', () => {
    const merged = mergeBoardState(board, {
      version: 1,
      modules: { fortune: { x: 10, y: 20, width: 300, height: 200, z: 5 } },
      todos: {},
    });

    expect(merged.modules[0].frame).toEqual({ x: 10, y: 20, width: 300, height: 200, z: 5 });
    expect(merged.modules[1].frame.width).toBeGreaterThan(0);
  });

  it('keys todo checks by module id and task id', () => {
    const next = toggleTodo({ version: 1, modules: {}, todos: {} }, 'todos', 'math-1000', true);

    expect(next.todos.todos['math-1000']).toBe(true);
    expect(mergeBoardState(board, next).modules[1]).toMatchObject({
      module: { id: 'todos' },
      todoChecks: { 'math-1000': true },
    });
  });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run:

```bash
npm test -- src/core/layoutState.test.ts
```

Expected: FAIL because `layoutState.ts` does not exist.

- [ ] **Step 3: Implement layout state**

Create `src/core/layoutState.ts`:

```ts
import type { BoardConfig, BoardModule } from './types';

export interface ModuleFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
}

export interface LayoutState {
  version: 1;
  modules: Record<string, ModuleFrame>;
  todos: Record<string, Record<string, boolean>>;
}

export interface RenderModule {
  module: BoardModule;
  frame: ModuleFrame;
  todoChecks: Record<string, boolean>;
}

export interface RenderBoard {
  title: string;
  accent: string;
  modules: RenderModule[];
}

export function emptyLayoutState(): LayoutState {
  return { version: 1, modules: {}, todos: {} };
}

function defaultFrame(module: BoardModule, index: number): ModuleFrame {
  const hint = module.layout_hint?.size ?? 'medium';
  const width = hint === 'large' ? 620 : hint === 'wide' ? 760 : hint === 'small' ? 320 : 420;
  const height = hint === 'large' ? 520 : hint === 'small' ? 220 : 360;
  const column = index % 2;
  const row = Math.floor(index / 2);

  return {
    x: 48 + column * 460,
    y: 48 + row * 400,
    width,
    height,
    z: index + 1,
  };
}

export function mergeBoardState(board: BoardConfig, state: LayoutState = emptyLayoutState()): RenderBoard {
  return {
    title: board.board.title,
    accent: board.board.accent,
    modules: board.modules.map((module, index) => ({
      module,
      frame: state.modules[module.id] ?? defaultFrame(module, index),
      todoChecks: state.todos[module.id] ?? {},
    })),
  };
}

export function updateModuleFrame(state: LayoutState, moduleId: string, frame: ModuleFrame): LayoutState {
  return {
    ...state,
    modules: {
      ...state.modules,
      [moduleId]: frame,
    },
  };
}

export function toggleTodo(
  state: LayoutState,
  moduleId: string,
  itemId: string,
  checked: boolean,
): LayoutState {
  return {
    ...state,
    todos: {
      ...state.todos,
      [moduleId]: {
        ...(state.todos[moduleId] ?? {}),
        [itemId]: checked,
      },
    },
  };
}
```

- [ ] **Step 4: Run tests**

Run:

```bash
npm test -- src/core/layoutState.test.ts
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add src/core/layoutState.ts src/core/layoutState.test.ts
git commit -m "feat: merge board content with layout state"
```

Expected: commit succeeds.

## Task 5: Add Canvas And Module Rendering

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/components/Canvas.tsx`
- Create: `src/components/ModuleCard.tsx`
- Create: `src/components/TextModule.tsx`
- Create: `src/components/TodoModule.tsx`
- Create: `src/components/ImageModule.tsx`
- Create: `src/components/QuoteModule.tsx`

- [ ] **Step 1: Implement module card shell**

Create `src/components/ModuleCard.tsx`:

```tsx
import type { ReactNode } from 'react';

interface ModuleCardProps {
  title: string;
  accent: string;
  children: ReactNode;
}

export function ModuleCard({ title, accent, children }: ModuleCardProps) {
  return (
    <section className="module-card" style={{ '--accent': accent } as React.CSSProperties}>
      <header className="module-card__header">
        <h2>{title}</h2>
      </header>
      <div className="module-card__body">{children}</div>
    </section>
  );
}
```

- [ ] **Step 2: Implement text module**

Create `src/components/TextModule.tsx`:

```tsx
import { marked } from 'marked';

import type { TextModule as TextModuleConfig } from '../core/types';

interface TextModuleProps {
  module: TextModuleConfig;
}

export function TextModule({ module }: TextModuleProps) {
  return (
    <div
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: marked.parse(module.content) }}
    />
  );
}
```

- [ ] **Step 3: Implement todo module**

Create `src/components/TodoModule.tsx`:

```tsx
import type { TodoModule as TodoModuleConfig } from '../core/types';

interface TodoModuleProps {
  module: TodoModuleConfig;
  checks: Record<string, boolean>;
  onToggle: (itemId: string, checked: boolean) => void;
}

export function TodoModule({ module, checks, onToggle }: TodoModuleProps) {
  return (
    <div className="todo-module">
      {module.groups.map((group) => (
        <section className="todo-group" key={group.id}>
          <h3>{group.name}</h3>
          <ul>
            {group.items.map((item) => {
              const checked = checks[item.id] ?? false;
              return (
                <li key={item.id} className={checked ? 'is-done' : ''}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => onToggle(item.id, event.currentTarget.checked)}
                    />
                    <span>{item.text}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Implement image and quote modules**

Create `src/components/ImageModule.tsx`:

```tsx
import type { ImageModule as ImageModuleConfig } from '../core/types';

interface ImageModuleProps {
  module: ImageModuleConfig;
}

export function ImageModule({ module }: ImageModuleProps) {
  return (
    <img
      className="image-module"
      src={module.source}
      alt={module.title}
      style={{ objectFit: module.fit }}
    />
  );
}
```

Create `src/components/QuoteModule.tsx`:

```tsx
import type { QuoteModule as QuoteModuleConfig } from '../core/types';

interface QuoteModuleProps {
  module: QuoteModuleConfig;
}

export function QuoteModule({ module }: QuoteModuleProps) {
  return (
    <div className="quote-module">
      {module.items.map((item, index) => (
        <blockquote key={`${item.text}-${index}`}>
          <p>{item.text}</p>
          {item.author ? <footer>{item.author}</footer> : null}
        </blockquote>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: Implement canvas**

Create `src/components/Canvas.tsx`:

```tsx
import type { LayoutState, RenderBoard } from '../core/layoutState';
import { toggleTodo } from '../core/layoutState';
import type { BoardModule } from '../core/types';
import { ImageModule } from './ImageModule';
import { ModuleCard } from './ModuleCard';
import { QuoteModule } from './QuoteModule';
import { TextModule } from './TextModule';
import { TodoModule } from './TodoModule';

interface CanvasProps {
  board: RenderBoard;
  layoutState: LayoutState;
  editMode: boolean;
  onLayoutStateChange: (state: LayoutState) => void;
}

function renderModule(
  module: BoardModule,
  checks: Record<string, boolean>,
  onToggle: (itemId: string, checked: boolean) => void,
) {
  switch (module.type) {
    case 'text':
      return <TextModule module={module} />;
    case 'todo':
      return <TodoModule module={module} checks={checks} onToggle={onToggle} />;
    case 'image':
      return <ImageModule module={module} />;
    case 'quote':
      return <QuoteModule module={module} />;
  }
}

export function Canvas({ board, layoutState, editMode, onLayoutStateChange }: CanvasProps) {
  return (
    <div className={editMode ? 'canvas is-editing' : 'canvas'}>
      <div className="board-title">{board.title}</div>
      {board.modules.map(({ module, frame, todoChecks }) => (
        <div
          className="canvas-item"
          data-module-id={module.id}
          key={module.id}
          style={{
            left: frame.x,
            top: frame.y,
            width: frame.width,
            height: frame.height,
            zIndex: frame.z,
          }}
        >
          <ModuleCard title={module.title} accent={board.accent}>
            {renderModule(module, todoChecks, (itemId, checked) => {
              onLayoutStateChange(toggleTodo(layoutState, module.id, itemId, checked));
            })}
          </ModuleCard>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Wire sample app state**

Modify `src/App.tsx`:

```tsx
import { useMemo, useState } from 'react';

import { Canvas } from './components/Canvas';
import { emptyLayoutState, mergeBoardState, type LayoutState } from './core/layoutState';
import type { BoardConfig } from './core/types';

const sampleBoard: BoardConfig = {
  version: 2,
  board: { title: '2026 年 6 月', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [
    {
      id: 'fortune',
      type: 'text',
      title: '本月运势',
      content: '**起势** **启动月**\\n\\n6 月适合推进重要的事，但要看住睡眠、情绪冲动和训练伤。',
      layout_hint: { size: 'large', priority: 1 },
    },
    {
      id: 'todos',
      type: 'todo',
      title: '本月 TODO',
      groups: [
        {
          id: 'math',
          name: '数学',
          items: [
            { id: 'math-1000', text: '数学 1000 题，高数和线代基础' },
            { id: 'math-chapters', text: '过完高数武忠祥前六章' },
          ],
        },
      ],
    },
  ],
};

export function App() {
  const [editMode, setEditMode] = useState(false);
  const [layoutState, setLayoutState] = useState<LayoutState>(() => emptyLayoutState());
  const board = useMemo(() => mergeBoardState(sampleBoard, layoutState), [layoutState]);

  return (
    <main className="app-shell">
      <button className="mode-toggle" onClick={() => setEditMode((value) => !value)}>
        {editMode ? 'Done' : 'Edit'}
      </button>
      <Canvas
        board={board}
        layoutState={layoutState}
        editMode={editMode}
        onLayoutStateChange={setLayoutState}
      />
    </main>
  );
}
```

- [ ] **Step 7: Add visual styles**

Modify `src/styles.css`:

```css
:root {
  color: #2e261d;
  background: transparent;
  font-family: "PingFang SC", "SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif;
}

html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
  background: transparent;
}

button,
input {
  font: inherit;
}

.app-shell,
.canvas {
  position: relative;
  width: 100%;
  height: 100%;
}

.mode-toggle {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 10000;
  border: 1px solid rgba(67, 58, 44, 0.15);
  border-radius: 8px;
  padding: 7px 10px;
  background: rgba(255, 252, 245, 0.78);
  color: #2e261d;
}

.board-title {
  position: absolute;
  left: 48px;
  top: 18px;
  font-size: 13px;
  color: rgba(46, 38, 29, 0.55);
}

.canvas-item {
  position: absolute;
  min-width: 240px;
  min-height: 160px;
}

.canvas.is-editing .canvas-item {
  outline: 1px dashed rgba(155, 139, 110, 0.7);
  outline-offset: 4px;
}

.module-card {
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px 24px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(248, 248, 250, 0.9) 100%);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 8px 24px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 1);
}

.module-card__header {
  flex: 0 0 auto;
}

.module-card__header h2 {
  margin: 0;
  color: #2c2825;
  font-size: 20px;
  font-weight: 600;
}

.module-card__body {
  min-height: 0;
  flex: 1;
  overflow: auto;
}

.markdown-body {
  color: #2c2825;
  font-size: 14.5px;
  line-height: 1.75;
}

.markdown-body :first-child {
  margin-top: 0;
}

.todo-module {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.todo-group h3 {
  margin: 0 0 10px;
  color: var(--accent);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.todo-group ul {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.todo-group label {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  line-height: 1.55;
}

.todo-group input {
  margin-top: 3px;
  accent-color: var(--accent);
}

.todo-group .is-done span {
  color: #8e8e93;
  text-decoration: line-through;
}

.image-module {
  width: 100%;
  height: 100%;
  display: block;
  border-radius: 12px;
}

.quote-module {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.quote-module blockquote {
  margin: 0;
  padding-left: 16px;
  border-left: 2px solid var(--accent);
}

.quote-module p {
  margin: 0;
  line-height: 1.7;
}

.quote-module footer {
  margin-top: 8px;
  color: #8e8e93;
  font-size: 12px;
}
```

- [ ] **Step 8: Build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 9: Commit**

Run:

```bash
git add src/App.tsx src/styles.css src/components
git commit -m "feat: render board canvas modules"
```

Expected: commit succeeds.

## Task 6: Add Drag And Resize In Edit Mode

**Files:**
- Modify: `src/components/Canvas.tsx`
- Modify: `src/styles.css`
- Create: `src/components/Canvas.test.tsx`

- [ ] **Step 1: Add test for edit handles visibility**

Create `src/components/Canvas.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Canvas } from './Canvas';
import { emptyLayoutState, mergeBoardState } from '../core/layoutState';
import type { BoardConfig } from '../core/types';

const boardConfig: BoardConfig = {
  version: 2,
  board: { title: 'June', accent: '#9B8B6E', appearance: 'glass-light' },
  modules: [{ id: 'fortune', type: 'text', title: 'Fortune', content: 'Text' }],
};

describe('Canvas', () => {
  it('shows resize handles only in edit mode', () => {
    const state = emptyLayoutState();
    const board = mergeBoardState(boardConfig, state);

    const { rerender } = render(
      <Canvas board={board} layoutState={state} editMode={false} onLayoutStateChange={vi.fn()} />,
    );
    expect(screen.queryByLabelText('Resize fortune')).not.toBeInTheDocument();

    rerender(<Canvas board={board} layoutState={state} editMode={true} onLayoutStateChange={vi.fn()} />);
    expect(screen.getByLabelText('Resize fortune')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify failure**

Run:

```bash
npm test -- src/components/Canvas.test.tsx
```

Expected: FAIL because resize handles do not exist.

- [ ] **Step 3: Add interact.js drag/resize wiring**

Modify `src/components/Canvas.tsx`:

```tsx
import interact from 'interactjs';
import { useEffect, useRef } from 'react';

import type { LayoutState, ModuleFrame, RenderBoard } from '../core/layoutState';
import { toggleTodo, updateModuleFrame } from '../core/layoutState';
import type { BoardModule } from '../core/types';
import { ImageModule } from './ImageModule';
import { ModuleCard } from './ModuleCard';
import { QuoteModule } from './QuoteModule';
import { TextModule } from './TextModule';
import { TodoModule } from './TodoModule';

interface CanvasProps {
  board: RenderBoard;
  layoutState: LayoutState;
  editMode: boolean;
  onLayoutStateChange: (state: LayoutState) => void;
}

function renderModule(
  module: BoardModule,
  checks: Record<string, boolean>,
  onToggle: (itemId: string, checked: boolean) => void,
) {
  switch (module.type) {
    case 'text':
      return <TextModule module={module} />;
    case 'todo':
      return <TodoModule module={module} checks={checks} onToggle={onToggle} />;
    case 'image':
      return <ImageModule module={module} />;
    case 'quote':
      return <QuoteModule module={module} />;
  }
}

function toFrame(element: HTMLElement): ModuleFrame {
  return {
    x: Number(element.dataset.x ?? element.style.left.replace('px', '')),
    y: Number(element.dataset.y ?? element.style.top.replace('px', '')),
    width: element.offsetWidth,
    height: element.offsetHeight,
    z: Number(element.style.zIndex || 1),
  };
}

export function Canvas({ board, layoutState, editMode, onLayoutStateChange }: CanvasProps) {
  const latestState = useRef(layoutState);
  latestState.current = layoutState;

  useEffect(() => {
    if (!editMode) return;

    const interaction = interact('.canvas-item')
      .draggable({
        listeners: {
          move(event) {
            const target = event.target as HTMLElement;
            const x = Number(target.dataset.x ?? target.style.left.replace('px', '')) + event.dx;
            const y = Number(target.dataset.y ?? target.style.top.replace('px', '')) + event.dy;
            target.dataset.x = String(x);
            target.dataset.y = String(y);
            target.style.left = `${x}px`;
            target.style.top = `${y}px`;
          },
          end(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            if (!moduleId) return;
            onLayoutStateChange(updateModuleFrame(latestState.current, moduleId, toFrame(target)));
          },
        },
      })
      .resizable({
        edges: { right: true, bottom: true },
        listeners: {
          move(event) {
            const target = event.target as HTMLElement;
            target.style.width = `${event.rect.width}px`;
            target.style.height = `${event.rect.height}px`;
          },
          end(event) {
            const target = event.target as HTMLElement;
            const moduleId = target.dataset.moduleId;
            if (!moduleId) return;
            onLayoutStateChange(updateModuleFrame(latestState.current, moduleId, toFrame(target)));
          },
        },
      });

    return () => interaction.unset();
  }, [editMode, onLayoutStateChange]);

  return (
    <div className={editMode ? 'canvas is-editing' : 'canvas'}>
      <div className="board-title">{board.title}</div>
      {board.modules.map(({ module, frame, todoChecks }) => (
        <div
          className="canvas-item"
          data-module-id={module.id}
          data-x={frame.x}
          data-y={frame.y}
          key={module.id}
          style={{
            left: frame.x,
            top: frame.y,
            width: frame.width,
            height: frame.height,
            zIndex: frame.z,
          }}
        >
          <ModuleCard title={module.title} accent={board.accent}>
            {renderModule(module, todoChecks, (itemId, checked) => {
              onLayoutStateChange(toggleTodo(layoutState, module.id, itemId, checked));
            })}
          </ModuleCard>
          {editMode ? <span className="resize-handle" aria-label={`Resize ${module.id}`} /> : null}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Add resize handle style**

Append to `src/styles.css`:

```css
.resize-handle {
  position: absolute;
  right: -6px;
  bottom: -6px;
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: var(--accent, #9b8b6e);
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.9);
}
```

- [ ] **Step 5: Run tests and build**

Run:

```bash
npm test -- src/components/Canvas.test.tsx
npm run build
```

Expected: PASS.

- [ ] **Step 6: Commit**

Run:

```bash
git add src/components/Canvas.tsx src/components/Canvas.test.tsx src/styles.css
git commit -m "feat: support edit mode drag and resize"
```

Expected: commit succeeds.

## Task 7: Load And Save Files Through Tauri Commands

**Files:**
- Modify: `src/App.tsx`
- Create: `src/core/fileApi.ts`
- Modify: `src-tauri/src/main.rs`

- [ ] **Step 1: Add frontend file API wrapper**

Create `src/core/fileApi.ts`:

```ts
import { invoke } from '@tauri-apps/api/core';

import { parseBoardYaml } from './config';
import type { LayoutState } from './layoutState';
import { emptyLayoutState } from './layoutState';
import type { BoardConfig } from './types';

interface FilePayload {
  content: string;
}

export async function loadBoardConfig(): Promise<BoardConfig> {
  const payload = await invoke<FilePayload>('read_board_file', { name: 'deskboard.yaml' });
  return parseBoardYaml(payload.content);
}

export async function loadLayoutState(): Promise<LayoutState> {
  try {
    const payload = await invoke<FilePayload>('read_board_file', { name: 'layout-state.json' });
    return JSON.parse(payload.content) as LayoutState;
  } catch {
    return emptyLayoutState();
  }
}

export async function saveLayoutState(state: LayoutState): Promise<void> {
  await invoke('write_board_file', {
    name: 'layout-state.json',
    content: JSON.stringify(state, null, 2),
  });
}
```

- [ ] **Step 2: Load app state on startup and save state changes**

Modify `src/App.tsx`:

```tsx
import { useEffect, useMemo, useState } from 'react';

import { Canvas } from './components/Canvas';
import { loadBoardConfig, loadLayoutState, saveLayoutState } from './core/fileApi';
import { emptyLayoutState, mergeBoardState, type LayoutState } from './core/layoutState';
import type { BoardConfig } from './core/types';

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; config: BoardConfig; layoutState: LayoutState }
  | { status: 'error'; message: string };

export function App() {
  const [editMode, setEditMode] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    Promise.all([loadBoardConfig(), loadLayoutState()])
      .then(([config, layoutState]) => setLoadState({ status: 'ready', config, layoutState }))
      .catch((error) => setLoadState({ status: 'error', message: String(error) }));
  }, []);

  const board = useMemo(() => {
    if (loadState.status !== 'ready') return null;
    return mergeBoardState(loadState.config, loadState.layoutState);
  }, [loadState]);

  function updateLayoutState(layoutState: LayoutState) {
    if (loadState.status !== 'ready') return;
    setLoadState({ ...loadState, layoutState });
    void saveLayoutState(layoutState);
  }

  if (loadState.status === 'loading') {
    return <main className="app-shell status-panel">Loading Deskboard...</main>;
  }

  if (loadState.status === 'error' || !board) {
    return <main className="app-shell status-panel">配置读取失败：{loadState.message}</main>;
  }

  return (
    <main className="app-shell">
      <button className="mode-toggle" onClick={() => setEditMode((value) => !value)}>
        {editMode ? 'Done' : 'Edit'}
      </button>
      <Canvas
        board={board}
        layoutState={loadState.layoutState}
        editMode={editMode}
        onLayoutStateChange={updateLayoutState}
      />
    </main>
  );
}
```

- [ ] **Step 3: Add missing config fallback in Rust**

Modify `read_board_file` in `src-tauri/src/main.rs`:

```rust
#[tauri::command]
fn read_board_file(name: String) -> Result<FilePayload, String> {
    let path = config_dir()?.join(&name);
    if !path.exists() && name == "deskboard.yaml" {
        return Ok(FilePayload {
            content: include_str!("../../deskboard.example.yaml").to_string(),
        });
    }

    let content = fs::read_to_string(path).map_err(|error| error.to_string())?;
    Ok(FilePayload { content })
}
```

- [ ] **Step 4: Build app**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add src/App.tsx src/core/fileApi.ts src-tauri/src/main.rs
git commit -m "feat: load and persist board files"
```

Expected: commit succeeds.

## Task 8: Rewrite Agent Docs And README

**Files:**
- Create/Modify: `README.md`
- Create/Modify: `AGENT-LAYOUT.md`

- [ ] **Step 1: Write v2 README**

Create `README.md`:

```markdown
# Deskboard

Deskboard is a standalone macOS desktop canvas for monthly plans, todos, quotes, notes, and images.

V2 uses Tauri + React. Agents write `deskboard.yaml`; the app saves user layout changes in `layout-state.json`.

## Development

```bash
npm install
npm test
npm run build
npm run tauri dev
```

## Config Files

By default Deskboard reads and writes:

- `~/Library/Application Support/Deskboard/deskboard.yaml`
- `~/Library/Application Support/Deskboard/layout-state.json`

For development:

```bash
export DESKBOARD_CONFIG_DIR="$(pwd)"
cp deskboard.example.yaml deskboard.yaml
npm run tauri dev
```

## V1

The original Uebersicht widget lives in `Old Version/`.
```

- [ ] **Step 2: Write v2 Agent guide**

Create `AGENT-LAYOUT.md`:

```markdown
# Agent Guide For Deskboard v2

Edit `deskboard.yaml`. Do not edit `layout-state.json`; the app owns it.

Keep module ids stable. Layout and todo checks are keyed by ids, so changing ids resets user adjustments.

## Minimal Shape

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
      Markdown content.
    layout_hint:
      size: large
      priority: 1
```

## Module Rules

- `text`: use `content`.
- `todo`: use stable `groups[].id` and `items[].id`.
- `image`: use `source`; optional `fit: contain | cover`.
- `quote`: use `items[].text`; `author` is optional.

## Layout Rules

Use `layout_hint` only for rough placement:

- `size`: `small`, `medium`, `large`, or `wide`
- `priority`: lower numbers place earlier
- `aspect_ratio`: number, such as `1.6`

Do not attempt pixel-perfect layout unless the user explicitly asks. The user can enter edit mode and drag or resize modules.
```

- [ ] **Step 3: Verify docs mention old version and v2 config**

Run:

```bash
rg -n "Old Version|deskboard.yaml|layout-state.json|layout_hint" README.md AGENT-LAYOUT.md
```

Expected: all four terms are found.

- [ ] **Step 4: Commit**

Run:

```bash
git add README.md AGENT-LAYOUT.md
git commit -m "docs: document deskboard v2 config workflow"
```

Expected: commit succeeds.

## Task 9: Final Verification

**Files:**
- No new files unless verification reveals bugs.

- [ ] **Step 1: Run full tests**

Run:

```bash
npm test
```

Expected: PASS.

- [ ] **Step 2: Run production build**

Run:

```bash
npm run build
```

Expected: PASS.

- [ ] **Step 3: Start dev server for browser verification**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Expected: Vite reports a local URL, usually `http://127.0.0.1:5173/`.

- [ ] **Step 4: Browser-check the renderer**

Open the local URL. Verify:

- sample board appears if Tauri API is unavailable only after adding a browser fallback, or the app shows a readable Tauri-only error.
- normal mode has no resize handles.
- edit mode shows outlines and handles.
- todo checkbox toggles visually.
- long text scrolls inside the module card.

- [ ] **Step 5: Run Tauri dev app**

Run:

```bash
DESKBOARD_CONFIG_DIR="$(pwd)" npm run tauri dev
```

Expected: the app opens as a frameless transparent desktop-style window and reads `deskboard.example.yaml` or local `deskboard.yaml`.

- [ ] **Step 6: Verify git state**

Run:

```bash
git status --short
```

Expected: no uncommitted changes except intentional local runtime files such as `deskboard.yaml` or `layout-state.json`; add those to `.gitignore` if created.

## Self-Review

Spec coverage:

- Standalone Tauri + React app: Tasks 2 and 7.
- v1 moved to `Old Version/`: Task 1.
- Agent-owned content and app-owned layout state: Tasks 3, 4, 7, 8.
- text/todo/image/quote modules: Tasks 3 and 5.
- todo persistence by task id: Task 4.
- scrollable text and quote content: Task 5 styles.
- edit-mode drag/resize: Task 6.
- Agent docs: Task 8.
- verification: Task 9.

Placeholder scan:

- No TBD/TODO placeholders are intentionally left in the plan.
- `layout_hint.aspect_ratio` is explicitly numeric.

Type consistency:

- `BoardConfig`, `BoardModule`, `LayoutState`, `ModuleFrame`, and `RenderBoard` are defined before use.
- `toggleTodo`, `updateModuleFrame`, and `mergeBoardState` names match across tasks.
