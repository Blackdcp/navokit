---
title: "为什么 ChatGPT 与 DeepSeek 的公式和表格粘进 Word 会乱码（纯本地彻底修复）"
description: "拆解把 ChatGPT / DeepSeek 回答直接粘贴进 Microsoft Word 时公式变原始 LaTeX、表格错位与夹带思考块的根因，以及浏览器本地一键导出原生可编辑 OMML 公式文档的方案。"
tldr: "ChatGPT 和 DeepSeek 在网页端用 LaTeX 语法渲染公式，而 Word 内部只识别微软原生的 OMML 公式 XML。直接复制粘贴会丢失公式结构；在浏览器本地将原始 Markdown 编译为原生 OMML .docx，即可保留可双击编辑的真公式与整齐边框表格，且无限次零水印。"
date: "2027-01-02"
author: "NavoKit"
intent: "troubleshooting"
difficulty: "beginner"
topicIds: ["creator-essentials"]
tags: ["chatgpt to word", "deepseek to word", "公式乱码", "docx", "excel", "表格"]
toolIds: ["chatgpt-to-word", "chatgpt-table-to-excel"]
relatedTools: ["chatgpt-to-word", "chatgpt-table-to-excel", "ai-text-cleaner"]
sources:
  - title: "Office Open XML Math (OMML) 规范 — Microsoft Learn"
    url: "https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.math"
  - title: "Temml — 轻量 TeX 转 MathML 引擎"
    url: "https://temml.org/"
---

几乎每个用 ChatGPT 或 DeepSeek 写论文、技术方案和财务报告的人都遇到过同一个崩溃瞬间：网页里排版漂亮的积分、矩阵和对比表，一复制到 Microsoft Word 或 WPS 里，立刻变成满屏 `$$ \frac{QK^T}{\sqrt{d_k}} $$` 代码，表格边框全丢，有时还会把 DeepSeek 的 `<think>` 思考过程一起粘进去。

## 为什么直接复制粘贴一定会乱码？

ChatGPT、DeepSeek 与 Claude 网页端依靠 KaTeX 或 MathJax 解析 **LaTeX 定界符**（`$...$`、`$$...$$`、`\(...\)`、`\[...\]`）来展示数学公式。

但 Microsoft Word 底层并**不识别**剪贴板里的原始 LaTeX 文本，Word 的可编辑公式必须写成 **OMML（Office Math Markup Language）** 标准 XML（`<m:oMath>` 节点）。当你手动框选网页文字按 `Ctrl+C` 时，剪贴板传过去的只是 HTML 或纯文本片段，Word 只能原样吐出美元符和反斜杠。

| 粘贴常见故障 | 底层根因 | 本地彻底修复方式 |
| --- | --- | --- |
| 满屏 `$$` 与 `\frac` 原始代码 | Word 只认原生 `<m:oMath>` XML | 在本地将 LaTeX → MathML → Word 原生 OMML |
| 表格丢失边框或全部挤在一列 | 网页富文本表格样式被剪贴板剥离 | 生成标准 `<w:tbl>` 边框与重复表头 |
| 混入 DeepSeek `<think>` 过程 | 思考折叠块随全文复制带出 | 导出前自动剥离 `<think>...</think>` |
| 中文标点或行尾诡异换行 | 剪贴板带入 `U+200B` / `U+00A0` 隐形符 | 预处理阶段自动清理零宽与异常空格 |

## 最快的纯本地解决步骤（零上传、无水印、不限次）

不必再对着 Word 公式编辑器一个符号一个符号重敲，也不必把涉密报告上传到满屏广告的云端转换站：

1. 点击 ChatGPT、DeepSeek 或 Claude 回复底部的 **「复制」图标**（确保拿到完整的原始 Markdown 与 LaTeX 源码）。
2. 打开 [NavoKit ChatGPT / DeepSeek 公式转 Word (.docx)](/zh/tools/chatgpt-to-word)，直接粘贴到左侧输入框。
3. 在右侧核对实时渲染的公式与表格效果，按需勾选「自动滤除 `<think>` 思考块」与「论文衬线字体」，点击 **下载 Word (.docx)**。

整套 LaTeX 编译 OMML 与 `.docx` 打包 100% 在你的浏览器内存中运行，**没有每日次数上限、不插入任何推广页脚水印、文档绝不上传服务器**。导出后在 Word 或 WPS 中双击任意公式，都能直接呼出原生公式编辑器继续修改。

## 如果你只需要把多张表格导进 Excel？

如果一条 AI 回复里包含 2 张以上的财务、参数或竞品对比表，需要后续做 `SUM` 求和或筛选，不要先转 Word 再手动复制。直接把整段回复粘贴到 [NavoKit ChatGPT 表格转 Excel (.xlsx)](/zh/tools/chatgpt-table-to-excel)：工具会自动跳过正文、把每张表拆成独立的 Excel Sheet、自动冻结表头，并把纯数字按真实数值格式写入（CSV 同步自带 UTF-8 BOM，Windows Excel 打开汉字绝不乱码）。

如果只是想把对比表格做成高清配图发朋友圈、X 或 PPT，直接用 [Markdown 表格转高清图片](/zh/tools/markdown-to-image/markdown-table-to-image) 一键导出 3x PNG。
