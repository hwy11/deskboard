# Deskboard

**把每个月想盯住的事，铺在 macOS 桌面上。**

Deskboard 是一个运行在 [Übersicht](https://tracesof.net/uebersicht/) 上的月度桌面仪表盘：内容叠在壁纸之上、普通窗口之下，不抢焦点，一眼能看见本月重点。改 `config.yaml` 就能换文案、布局和模块——**配置即视图**。

## 能做什么

- **单一布局**：所有模块一次性铺在桌面上；内容超出时在面板内滚动（已预留 Dock / 菜单栏安全区）。
- **模块**：`text`（Markdown / 列表）、`todo`（分组待办）、`quote`（语录，可随机一条）。
- **模板**：`elegant`（默认，iOS 风格不透明玻璃 + 横幅进度）与 `grid`（信息密度更高的网格）。
- **横幅**：月份标题、副标题、本月进度条、实时日期。
- **Agent 友好**：`schema.json` + `EXAMPLES/` + [排版指南](./AGENT-LAYOUT.md)。

## 环境要求

- macOS
- [Übersicht](https://tracesof.net/uebersicht/)

## 安装

```bash
git clone https://github.com/hwy11/deskboard.git
cd deskboard
npm install
ln -sf "$(pwd)" "$HOME/Library/Application Support/Übersicht/widgets/deskboard"
```

菜单栏 **Übersicht → Refresh All Widgets**，回到桌面即可看到 widget。

若需要点击或滚动面板：在 **Übersicht → Preferences → Interaction** 勾选 **Enable interaction**。

## 配置结构

默认读项目根目录的 `config.yaml`，改完自动重载。

| 区域 | 作用 |
|------|------|
| `meta` | 模板（`elegant` / `grid`）、主题、字体、强调色 |
| `banner` | 顶部横幅 |
| `layout` | 列数、间距、`cells` 里写 `module` / `col` / `row` |
| `modules` | 各模块内容与类型 |
| `behavior` | 透明度、位置、面板宽度等 |

`text` 模块用 `content` 写字（字符串或列表）。旧字段 `short` / `full`、`show_in`、`layout.desktop/overlay` 仍会被兼容解析，但新配置请只用单一 `layout`。

指定别的配置文件：

```bash
export DESKBOARD_CONFIG_PATH="/path/to/your.yaml"
```

## 开发

```bash
npm test
./node_modules/.bin/esbuild index.jsx --bundle --format=esm --platform=browser --external:uebersicht --outfile=/tmp/deskboard-widget-check.js
```

## 预览说明

Übersicht 会在本地起调试服务（默认 `http://127.0.0.1:41416/`），可用于粗看布局。**真实效果以 macOS 桌面层为准**；若浏览器报 `Could not connect`，说明 Übersicht 未运行或调试端口未启动，重启 Übersicht 即可，不影响桌面 widget。

## 更新记录

### V1.1（当前）

- **去掉 desktop / overlay 双形态**：不再有点击展开、模式切换；所有内容一张盘铺满桌面。
- **视觉**：`elegant` 模板改为不透明 iOS 风格材质（渐变 + 描边 + 阴影），避免 `backdrop-filter` 滚动时闪烁透底。
- **布局**：面板自动避开顶部菜单栏与底部 Dock；内容区支持惯性滚动。
- **配置**：`config.yaml` 合并为单一 `layout`；旧双布局配置会自动归并（优先 `overlay` 排版）。
- **代码清理**：移除 `ModeChrome`、`mode.js` 及相关测试。

### V1

- 首版发布：`grid` / `elegant` 模板，`text` / `todo` / `quote` 模块，YAML + schema 校验，示例配置。
