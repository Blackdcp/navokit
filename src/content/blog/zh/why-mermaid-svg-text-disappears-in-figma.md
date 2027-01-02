---
title: "为什么 Mermaid SVG 拖进 Figma 文字会消失（GitHub #6915 彻底修复）"
description: "解决 Mermaid 流程图导出 SVG 粘贴或拖入 Figma、Keynote、Illustrator 后节点变成空白方框不显示文字的问题，详解 foreignObject 根因与纯原生 SVG 导出方法。"
tldr: "Mermaid 默认开启 htmlLabels: true，会把节点文字包裹在 SVG 的 <foreignObject> 标签里，而 Figma 导入时会直接丢弃 <foreignObject> 导致全部文字消失（GitHub Issue #6915）。关闭 htmlLabels 输出纯原生 SVG <text> 即可 100% 解决。"
date: "2027-01-02"
author: "NavoKit"
intent: "troubleshooting"
difficulty: "intermediate"
topicIds: ["creator-essentials"]
tags: ["mermaid", "figma", "svg", "mermaid to png", "流程图", "排错"]
toolIds: ["mermaid-to-image"]
relatedTools: ["mermaid-to-image", "markdown-to-image"]
sources:
  - title: "Mermaid GitHub Issue #6915 — Exported SVG text missing in Figma/Illustrator"
    url: "https://github.com/mermaid-js/mermaid/issues/6915"
  - title: "Mermaid Flowchart 官方配置文档"
    url: "https://mermaid.js.org/config/schema-docs/config-defs-flowchart-diagram-config.html"
---

让 Claude 或 ChatGPT 写好一段 Mermaid 架构图，在常规在线编辑器里导出 `.svg`，满心欢喜拖进 Figma 准备微调配色——结果所有方框和箭头都在，里面的文字却**全部凭空消失**，只剩一堆空框。

## 根因剖析：`<foreignObject>` 与原生 SVG `<text>` 的冲突

这是 Mermaid 社区长期高票痛点（见 [mermaid-js/mermaid#6915](https://github.com/mermaid-js/mermaid/issues/6915)）：

- Mermaid 默认启用 `flowchart.htmlLabels: true`，为了让浏览器自动换行，它会把文字塞进嵌入 SVG 的 HTML `<foreignObject><div>...</div></foreignObject>` 中。
- **Figma、Sketch、Keynote 等设计软件并不解析 SVG 里的 HTML `<foreignObject>` 子树**，导入时会直接忽略该节点，导致图形留存但文字全空。

## 免命令行一步解决（直接粘进 Figma 可编辑）

1. 打开 [NavoKit Mermaid 流程图转高清 PNG / SVG 工作台](/zh/tools/mermaid-to-image)。
2. 粘贴你的 `flowchart`、`sequenceDiagram`、`stateDiagram-v2`、`erDiagram` 或 `gantt` 语法。
3. 直接点击 **「复制 SVG」**（在 Figma 画布中按 `⌘V` / `Ctrl+V` 即可粘贴），或点击 **「下载 SVG」** 拖入 Figma。

NavoKit 在浏览器本地渲染引擎中显式设置 `flowchart: { htmlLabels: false }`，强制输出**纯原生 SVG `<text>` 标签**，不含任何 `<foreignObject>`。导入 Figma 后不仅文字 100% 完整保留，而且每个标签都是独立可编辑的矢量文字图层。

## 导出前快速自检清单

- **节点带括号或冒号时加双引号**：例如 `A["鉴权网关 (JWT)"]`，防止 Mermaid 解析器把括号误判成菱形/圆形节点语法。
- **一键验证是否干净**：用任意文本编辑器打开 `.svg` 搜索 `foreignObject`，只要搜不到结果，就说明 Figma 导入绝不丢字。
- **要放进 PPT、飞书或 Notion？** 直接在 [NavoKit Mermaid 工作台](/zh/tools/mermaid-to-image) 勾选「透明底」并点 **PNG (3x)** 或 **PNG (4x)**，纯前端本地导出无水印超清位图。

## 如果你在 CI 里用 Mermaid CLI (`mmdc`)

如果团队通过命令行自动构建图表，新建一份 `mermaid-config.json`：

```json
{
  "htmlLabels": false,
  "flowchart": {
    "htmlLabels": false
  }
}
```

执行 `mmdc -i architecture.mmd -o architecture.svg -c mermaid-config.json` 即可。日常从 ChatGPT 或 Claude 随手出图，直接收藏 [NavoKit Mermaid 转图片工具](/zh/tools/mermaid-to-image) 更快更省心。
