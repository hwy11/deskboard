# Agent 排版指南

Deskboard 的内容由用户（或 Agent 代填）写在 `modules`，**排版由 Agent 写在 `layout.cells`**。引擎只负责按 grid 渲染，不会自动重排模块。

## 你要改哪些文件

- **`config.yaml`**（或 `DESKBOARD_CONFIG_PATH` 指向的文件）：唯一入口
- **`schema.json`**：字段合法值，改配置前先扫一眼
- **`EXAMPLES/`**：few-shot 参考，风格接近的直接复制改

## layout 怎么写

```yaml
layout:
  columns: 2
  gap: 24
  cells:
    - module: fortune
      col: 1
      row: "1 / 4"
    - module: todos
      col: 2
      row: 1
```

规则：

- **`cells` 里每个 `module` 必须在 `modules` 里存在**，否则启动报错。
- **长文放宽列、占多行**：`text` 字数 >200 时，建议 `col: 1` 且 `row: "1 / N"`。
- **待办 / 清单放窄列**：2 列布局时 `todo` 放 `col: 2`。
- **列里只有一个模块时**，`elegant` 模板会自动让它纵向拉满。

## 模块内容字段

| 类型 | 必填 | 说明 |
|------|------|------|
| `text` | `content` | 字符串（Markdown）或字符串数组（列表） |
| `todo` | `groups` | 每组 `name` + `items[{ text, done }]` |
| `quote` | `items` | `{ text, author }`；`random: true` 每次刷新抽一条 |

**不要再用** `show_in`、`short` / `full`、`layout.desktop` / `layout.overlay`——旧字段会在解析时归并，新配置只写单一 `layout` + `content`。

## 推荐排版流程

1. 清点模块类型与字数/条数
2. 有长文 + 多 todo → `columns: 2`，左长右栈
3. 先写大块 `cells`，再填语录等小块
4. `npm test` 或等 Übersicht 自动 reload 验证

## 屏幕与滚动

- 面板高度约为 `100vh - 132px`（预留菜单栏 + Dock），超出部分在面板内滚动
- `behavior.size.width` 控制最大宽度（超大屏按 90% 视口缩放）
- 不要把所有文字压进一屏；靠 `row` 跨行 + 滚动即可

## 示例（与默认 config 同构）

```yaml
layout:
  columns: 2
  gap: 24
  cells:
    - { module: fortune, col: 1, row: "1 / 4" }
    - { module: todos, col: 2, row: 1 }
    - { module: daily, col: 2, row: 2 }
    - { module: cautions, col: 2, row: 3 }
    - { module: quotes, col: 1, row: 4 }
    - { module: principles, col: 2, row: 4 }
```
