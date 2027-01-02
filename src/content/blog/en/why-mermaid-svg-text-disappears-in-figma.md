---
title: "Why Mermaid SVG Text Disappears in Figma (GitHub Issue #6915 Fix)"
description: "Fix blank boxes and missing node labels when pasting Mermaid SVG diagrams into Figma, Keynote, or Illustrator by switching from HTML foreignObject to native SVG text."
tldr: "Mermaid turns on HTML labels (htmlLabels: true) by default, wrapping labels in SVG <foreignObject> tags that Figma drops on import (GitHub Issue #6915). Setting flowchart.htmlLabels to false creates pure SVG <text> elements that stay 100% visible and editable in Figma."
date: "2027-01-02"
author: "NavoKit"
intent: "troubleshooting"
difficulty: "intermediate"
topicIds: ["creator-essentials"]
tags: ["mermaid", "figma", "svg", "mermaid to png", "flowchart", "troubleshooting"]
toolIds: ["mermaid-to-image"]
relatedTools: ["mermaid-to-image", "markdown-to-image"]
sources:
  - title: "Mermaid GitHub Issue #6915 — Exported SVG text missing in Figma/Illustrator"
    url: "https://github.com/mermaid-js/mermaid/issues/6915"
  - title: "Mermaid Flowchart Configuration Documentation"
    url: "https://mermaid.js.org/config/schema-docs/config-defs-flowchart-diagram-config.html"
---

You ask Claude or ChatGPT for a system diagram, preview it in Mermaid Live Editor, export an `.svg`, and drop it into Figma. Every rectangle and arrow shows up fine, yet every single text label is completely blank.

## Why It Happens: `<foreignObject>` vs. Native SVG `<text>`

This is one of the most common annoyances in Mermaid diagramming (tracked in [mermaid-js/mermaid#6915](https://github.com/mermaid-js/mermaid/issues/6915)):

- By default, Mermaid sets `flowchart.htmlLabels: true` so the browser can wrap long labels using HTML `<div>` and `<span>` tags inside an SVG `<foreignObject>` element.
- **Figma, Sketch, Keynote, and many vector editors ignore HTML inside `<foreignObject>`.** When Figma imports that SVG, it silently strips every `<foreignObject>` block and leaves empty shapes behind.

## How to Fix It Right Now (No CLI Setup Needed)

1. Open [NavoKit Mermaid to PNG & SVG Studio](/en/tools/mermaid-to-image).
2. Paste your Mermaid `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, or `gantt` code.
3. Click **Copy SVG** and paste (`⌘V` or `Ctrl+V`) straight onto your Figma canvas, or click **Download SVG**.

NavoKit runs Mermaid locally with `flowchart: { htmlLabels: false }` in strict security mode. Every node label renders as standard native SVG `<text>` instead of `<foreignObject>`. When you paste or drag that SVG into Figma, every label appears crisply and stays editable as a real Figma text layer.

## Quick Checks Before Pasting into Figma

- **Wrap special characters in double quotes**: If a label includes parentheses or colons (like `A["Auth Service (JWT)"]`), put quotes around it so Mermaid reads it as text instead of shape syntax.
- **Double-check your SVG source**: Open any downloaded `.svg` in a text editor and search for `foreignObject`. Zero matches means Figma will import every label cleanly.
- **Need slides or Notion instead of vector layers?** Turn on **Transparent** and export **PNG (3x)** or **PNG (4x)** in [Mermaid to PNG & SVG Studio](/en/tools/mermaid-to-image) for a sharp image with no watermark.

## Fixing It in Mermaid CLI (`mmdc`)

If your build pipeline generates diagrams with `mermaid-cli`, pass a small JSON config file that disables HTML labels:

```json
{
  "htmlLabels": false,
  "flowchart": {
    "htmlLabels": false
  }
}
```

Then run `mmdc -i architecture.mmd -o architecture.svg -c mermaid-config.json`. For quick everyday exports from ChatGPT or Claude without touching Node or Puppeteer, bookmark [NavoKit Mermaid to Image](/en/tools/mermaid-to-image).
