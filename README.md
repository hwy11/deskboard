# Deskboard

**把每个月想盯住的事，铺在 macOS 桌面上。**

Deskboard 是一个运行在 [Übersicht](https://tracesof.net/uebersicht/) 上的月度桌面仪表盘：内容叠在壁纸之上、普通窗口之下，不抢焦点，但一眼能看见本月重点。改 `config.yaml` 就能换文案、布局和模块，不用单独做配置界面——**配置即视图**。

## 能做什么

- **双布局**：`layout.desktop` 是平时贴在桌面上的精简卡片；点右上角 **⤢** 进入 `layout.overlay` 看完整版（待办、长文等），**✕**、点暗处或 **Esc** 收起。
- **模块**：`text`（支持 Markdown / 长短文）、`todo`（分组待办）、`quote`（语录，可随机一条）。
- **模板**：`grid`（玻璃网格、错峰入场）与 `elegant`（更克制的排版与横幅进度）。
- **横幅**：顶部可显示月份标题、副标题、本月进度与实时日期角标。
- **示例**：`EXAMPLES/` 里有多份完整配置，复制改字就能用。

## 环境要求

- macOS
- [Übersicht](https://tracesof.net/uebersicht/)（免费桌面 widget 宿主）

## 安装

1. 安装 Übersicht，从菜单栏打开一次。
2. 克隆本仓库，在项目目录执行 `npm install`（安装 YAML 解析等依赖）。
3. 软链到 Übersicht 的 widgets 目录：

```bash
ln -sf "$(pwd)" "$HOME/Library/Application Support/Übersicht/widgets/deskboard"
```

4. 菜单栏 **Übersicht → Refresh All Widgets**，用 **F11** 或「显示桌面」查看效果。

若点不到 widget 上的按钮：在 **Übersicht → Preferences → Interaction** 勾选 **Enable interaction**；必要时在 **系统设置 → 隐私与安全性 → 辅助功能** 中允许 Übersicht，再刷新一次。

## 怎么用

默认读项目根目录的 `config.yaml`。改文件后 Übersicht 会自动重载。

常用字段：

| 区域 | 作用 |
|------|------|
| `meta` | 模板名（`grid` / `elegant`）、主题、字体、强调色 |
| `banner` | 顶部横幅文案与是否显示 |
| `layout.desktop` / `layout.overlay` | 两种模式下的网格与模块摆放 |
| `modules` | 各模块内容与类型；`show_in` 控制只在 desktop 或 overlay 出现 |

`text` 模块可写 `short`（桌面精简）和 `full`（展开时长文）。结构说明见仓库里的 `schema.json`。

指定别的配置文件（可选）：

```bash
export DESKBOARD_CONFIG_PATH="/path/to/your.yaml"
```

## 预览

浏览器可打开 `http://127.0.0.1:41416/` 做粗预览；字体、层级与点击交互以 macOS 桌面层为准。

## 版本

当前为 **V1**：双模板、三类模块、desktop/overlay 切换与示例配置。后续计划见 issue / release，欢迎反馈使用场景。
