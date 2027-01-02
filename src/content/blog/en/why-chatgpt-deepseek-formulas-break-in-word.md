---
title: "Why ChatGPT & DeepSeek Formulas Break in Word (And How to Fix It Locally)"
description: "Fix raw LaTeX dollar signs, broken tables, and <think> tags when copying ChatGPT or DeepSeek into Microsoft Word by exporting real editable Word equations locally."
tldr: "ChatGPT and DeepSeek write web math in LaTeX ($...$, $$...$$), while Microsoft Word requires its own native OMML equation format. Direct copy-paste loses the math syntax. Converting the raw Markdown locally into .docx keeps every equation editable and every table neatly bordered."
date: "2027-01-02"
author: "NavoKit"
intent: "troubleshooting"
difficulty: "beginner"
topicIds: ["creator-essentials"]
tags: ["chatgpt to word", "deepseek to word", "latex", "docx", "excel", "table"]
toolIds: ["chatgpt-to-word", "chatgpt-table-to-excel"]
relatedTools: ["chatgpt-to-word", "chatgpt-table-to-excel", "ai-text-cleaner"]
sources:
  - title: "Office Open XML Math (OMML) Specification — Microsoft Learn"
    url: "https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.math"
  - title: "Temml — Lightweight TeX to MathML Converter"
    url: "https://temml.org/"
---

Anyone who copies math or notes from ChatGPT or DeepSeek into Microsoft Word runs into the same frustration. Clean formulas turn into raw `$ \frac{QK^T}{\sqrt{d_k}} $` code, tables lose their borders or jam into one column, and DeepSeek replies drag along `<think>` reasoning text.

## Why Direct Copy-Paste Fails

ChatGPT, DeepSeek, and Claude display math in the browser using **LaTeX delimiters** (`$...$`, `$$...$$`, `\(...\)`, and `\[...\]`).

Microsoft Word does **not** automatically convert pasted LaTeX syntax from a browser clipboard. Inside a `.docx` file, Word stores editable equations in its own XML format called **OMML (Office Math Markup Language)**. When you highlight rendered math and press `Ctrl+C` and `Ctrl+V`, the clipboard carries plain text or web HTML spans instead of OMML. Word has no choice but to paste raw backslashes or broken symbols.

| Problem on Paste | Why It Happens | Clean Local Fix |
| --- | --- | --- |
| Raw `$$` and `\frac` code appears | Word expects native OMML equations, not LaTeX | Convert LaTeX → MathML → native Word OMML |
| Tables lose borders or collapse | Browser HTML table styles get stripped on paste | Build real Word tables (`<w:tbl>`) with borders & repeating headers |
| DeepSeek `<think>` text leaks in | Reasoning tags copy alongside the final answer | Strip `<think>...</think>` blocks automatically before export |
| Weird spaces break line wrapping | Hidden characters (`U+200B`, `U+00A0`) come with rich paste | Clean invisible Unicode during export |

## The Fastest Browser-Local Fix (No Uploads, No Watermarks)

Skip retyping every formula by hand or uploading private notes to ad-heavy cloud sites:

1. Click the **Copy** icon under your ChatGPT, DeepSeek, or Claude reply (this keeps the original Markdown and LaTeX intact).
2. Open [NavoKit ChatGPT & DeepSeek to Word (.docx)](/en/tools/chatgpt-to-word) and paste the reply.
3. Check the live equation and table preview, keep **Strip `<think>` blocks** and **Clean invisible Unicode** checked if needed, and click **Download .docx**.

Everything runs locally inside your browser tab, so there are **no daily limits, no footer watermarks, and no server uploads**. Open the `.docx` file in Microsoft Word or WPS Office and double-click any formula to edit it natively inside Word's Equation Editor.

## What If You Only Need the Tables in Excel?

When a ChatGPT or DeepSeek reply contains several pricing, budget, or benchmark tables, skip Word and paste the whole reply straight into [NavoKit ChatGPT Table to Excel (.xlsx)](/en/tools/chatgpt-table-to-excel). It skips normal text, puts every table on its own named Excel tab, freezes bold headers, and writes pure numbers as real Excel values ready for `SUM` or charts.

Need a sharp visual table for X, LinkedIn, or slides instead? Use [Markdown Table to Image](/en/tools/markdown-to-image/markdown-table-to-image) to export a crisp 2x or 3x PNG in one click.
