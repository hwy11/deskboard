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
