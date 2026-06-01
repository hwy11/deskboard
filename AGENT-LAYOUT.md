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
