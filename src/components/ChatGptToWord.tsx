"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ClipboardPaste, Download, FileText, Trash2 } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import {
  analyzeMarkdownForWord,
  generateWordDocxBlob,
  preprocessAiMarkdown,
  renderLatexToMathMl,
} from "../lib/wordExport";
import { trackToolError, trackToolEvent } from "../lib/clientAnalytics";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

const SAMPLES = {
  en: [
    {
      label: "ChatGPT Math & Table",
      title: "attention-mechanism-notes",
      content: `# Scaled Dot-Product Attention Explained

In Transformer architectures, attention weights are computed from queries $Q$, keys $K$, and values $V$ with key dimension $d_k$:

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V$$

## Why divide by $\\sqrt{d_k}$?

When $d_k$ grows large, the dot products grow in variance, pushing the softmax function into regions with extremely small gradients:

$$\\text{Var}\\left(\\frac{q \\cdot k}{\\sqrt{d_k}}\\right) = \\frac{d_k}{d_k} = 1$$

## Complexity Comparison

| Layer Type | Complexity per Layer | Sequential Ops | Max Path Length |
| --- | --- | --- | --- |
| **Self-Attention** | $O(n^2 \\cdot d)$ | $O(1)$ | $O(1)$ |
| **Recurrent (RNN)** | $O(n \\cdot d^2)$ | $O(n)$ | $O(n)$ |
| **Convolutional** | $O(k \\cdot n \\cdot d^2)$ | $O(1)$ | $O(\\log_k n)$ |

> Note: Every formula above exports as a **real Word equation** you can click and edit, not a blurry screenshot.`,
    },
    {
      label: "DeepSeek + <think>",
      title: "deepseek-financial-model",
      content: `<think>
Let's verify the Black-Scholes call option pricing formula and check boundary conditions before outputting clean Markdown.
</think>

# Black-Scholes European Call Valuation

The theoretical value of a non-dividend-paying European call option is:

$$C(S, t) = S_0 N(d_1) - K e^{-rT} N(d_2)$$

where the standardized terms $d_1$ and $d_2$ are defined as:

$$d_1 = \\frac{\\ln(S_0 / K) + (r + \\sigma^2 / 2)T}{\\sigma \\sqrt{T}}, \\quad d_2 = d_1 - \\sigma \\sqrt{T}$$

## Input Parameters

- **$S_0$**: Current underlying asset spot price
- **$K$**: Option strike price
- **$r$**: Continuously compounded risk-free interest rate
- **$\\sigma$**: Annualized volatility of returns`,
    },
    {
      label: "Technical Spec",
      title: "api-migration-brief",
      content: `# API Migration Brief — Q1 2027

## Goals

1. Keep latency under **80 ms p95** across static routes.
2. Eliminate third-party runtime dependencies on client tools.
3. Preserve full bilingual URL parity (\`/en\` and \`/zh\`).

\`\`\`bash
npm run lint && npm run build
\`\`\`

| Milestone | Owner | Status |
| --- | --- | --- |
| Client-side .docx export | Core Web | Ready |
| Multi-sheet .xlsx export | Core Web | Ready |`,
    },
  ],
  zh: [
    {
      label: "ChatGPT 公式与表格",
      title: "transformer-attention-notes",
      content: `# 缩放点积注意力机制（Scaled Dot-Product Attention）

在 Transformer 架构中，给定查询矩阵 $Q$、键矩阵 $K$、值矩阵 $V$ 与维度 $d_k$，注意力输出定义为：

$$\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{Q K^T}{\\sqrt{d_k}}\\right) V$$

## 为什么要除以 $\\sqrt{d_k}$？

当向量维度 $d_k$ 较大时，点积结果的方差会随之放大，导致 softmax 进入梯度极小的饱和区。缩放后可保持单位方差：

$$\\text{Var}\\left(\\frac{q \\cdot k}{\\sqrt{d_k}}\\right) = \\frac{d_k}{d_k} = 1$$

## 复杂度对比表

| 网络层类型 | 单层计算复杂度 | 顺序操作数 | 最大路径长度 |
| --- | --- | --- | --- |
| **自注意力 (Self-Attention)** | $O(n^2 \\cdot d)$ | $O(1)$ | $O(1)$ |
| **循环神经网络 (RNN)** | $O(n \\cdot d^2)$ | $O(n)$ | $O(n)$ |
| **卷积层 (CNN)** | $O(k \\cdot n \\cdot d^2)$ | $O(1)$ | $O(\\log_k n)$ |

> 提示：以上所有公式均直接转换为 **Word 原生可编辑 OMML 公式对象**，在 Word / WPS 中双击即可继续编辑，绝非模糊图片。`,
    },
    {
      label: "DeepSeek 含思考块",
      title: "deepseek-black-scholes",
      content: `<think>
先确认期权定价公式参数符号，再输出带 LaTeX 公式和参数说明的 Markdown 文档。
</think>

# Black-Scholes 欧式看涨期权定价模型

无股息欧式看涨期权的理论价格公式为：

$$C(S, t) = S_0 N(d_1) - K e^{-rT} N(d_2)$$

其中标准化参数 $d_1$ 与 $d_2$ 分别为：

$$d_1 = \\frac{\\ln(S_0 / K) + (r + \\sigma^2 / 2)T}{\\sigma \\sqrt{T}}, \\quad d_2 = d_1 - \\sigma \\sqrt{T}$$

## 核心变量说明

- **$S_0$**：标的资产当前现货价格
- **$K$**：期权行权价格
- **$r$**：连续复利无风险利率
- **$\\sigma$**：标的资产年化波动率`,
    },
    {
      label: "技术报告与代码",
      title: "technical-release-brief",
      content: `# 2027 Q1 静态工具站重构说明

## 核心目标

1. 全部文档导出逻辑在浏览器本地完成，**零后端函数调用成本**。
2. 完整保留中英双语混排字体（Calibri + 微软雅黑）。
3. 导出文件无页脚水印、无每日次数上限。

\`\`\`bash
npm run lint && npm run build
\`\`\`

| 模块 | 实现方式 | 状态 |
| --- | --- | --- |
| ChatGPT / DeepSeek 转 Word | 纯前端 OOXML + OMML | 已就绪 |
| 表格转多 Sheet Excel | 纯前端 .xlsx 生成 | 已就绪 |`,
    },
  ],
};

function renderInlinePreview(text: string): React.ReactNode[] {
  const tokenRe =
    /(\\\((.+?)\\\)|(?<!\$)\$(?!\$)([^$\n]+?)(?<!\$)\$(?!\$)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\n]+)\*)/g;
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > cursor) {
      nodes.push(<Fragment key={key++}>{text.slice(cursor, match.index)}</Fragment>);
    }
    const latex = match[2] ?? match[3];
    if (latex !== undefined) {
      nodes.push(
        <span
          key={key++}
          className="studio-math-inline"
          dangerouslySetInnerHTML={{ __html: renderLatexToMathMl(latex, false) }}
        />,
      );
    } else if (match[4] !== undefined) {
      nodes.push(<code key={key++}>{match[4]}</code>);
    } else if (match[5] !== undefined) {
      nodes.push(<strong key={key++}>{renderInlinePreview(match[5])}</strong>);
    } else if (match[6] !== undefined) {
      nodes.push(<em key={key++}>{renderInlinePreview(match[6])}</em>);
    }
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) {
    nodes.push(<Fragment key={key++}>{text.slice(cursor)}</Fragment>);
  }
  return nodes;
}

function isSepLine(line: string) {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
  const cells = trimmed.replace(/^\|/, "").replace(/\|$/, "").split("|");
  return cells.length >= 2 && cells.every(c => /^:?-+:?$/.test(c.trim()));
}

function splitCols(line: string) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(c => c.trim());
}

function WordLivePreview({ markdown, serif }: { markdown: string; serif: boolean }) {
  const blocks = useMemo(() => {
    const lines = markdown.split("\n");
    const out: React.ReactNode[] = [];
    let i = 0;
    let key = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed) { i += 1; continue; }

      if (trimmed.startsWith("```")) {
        const buf: string[] = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          buf.push(lines[i]);
          i += 1;
        }
        i += 1;
        out.push(<pre key={key++}><code>{buf.join("\n")}</code></pre>);
        continue;
      }

      if (trimmed.startsWith("$$") || trimmed.startsWith("\\[")) {
        const end = trimmed.startsWith("\\[") ? "\\]" : "$$";
        const rest = trimmed.slice(2);
        const inlineClose = rest.indexOf(end);
        let formula: string | null = null;
        let trailing = "";
        let nextIdx = i + 1;

        if (inlineClose !== -1) {
          formula = rest.slice(0, inlineClose).trim();
          trailing = rest.slice(inlineClose + 2).trim();
        } else {
          const buf: string[] = rest ? [rest] : [];
          for (let j = i + 1; j < lines.length; j += 1) {
            const closeIdx = lines[j].indexOf(end);
            if (closeIdx !== -1) {
              const before = lines[j].slice(0, closeIdx).trim();
              if (before) buf.push(before);
              trailing = lines[j].slice(closeIdx + 2).trim();
              formula = buf.join("\n").trim();
              nextIdx = j + 1;
              break;
            }
            buf.push(lines[j]);
          }
        }

        if (formula !== null) {
          out.push(
            <div
              key={key++}
              className="studio-math-block"
              dangerouslySetInnerHTML={{ __html: renderLatexToMathMl(formula, true) }}
            />,
          );
          if (trailing) {
            out.push(<p key={key++}>{renderInlinePreview(trailing)}</p>);
          }
          i = nextIdx;
          continue;
        }
      }

      const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const inner = renderInlinePreview(hMatch[2]);
        if (level === 1) out.push(<div key={key++} className="studio-doc-h1">{inner}</div>);
        else if (level === 2) out.push(<div key={key++} className="studio-doc-h2">{inner}</div>);
        else out.push(<div key={key++} className="studio-doc-h3">{inner}</div>);
        i += 1;
        continue;
      }

      if (i + 1 < lines.length && trimmed.includes("|") && isSepLine(lines[i + 1])) {
        const headers = splitCols(trimmed);
        const rows: string[][] = [];
        i += 2;
        while (i < lines.length && lines[i].trim().includes("|") && !isSepLine(lines[i])) {
          rows.push(splitCols(lines[i]));
          i += 1;
        }
        out.push(
          <div key={key++} style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>{headers.map((h, ci) => <th key={ci}>{renderInlinePreview(h)}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r, ri) => (
                  <tr key={ri}>
                    {headers.map((_, ci) => <td key={ci}>{renderInlinePreview(r[ci] ?? "")}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
        continue;
      }

      if (trimmed.startsWith(">")) {
        const q: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          q.push(lines[i].trim().replace(/^>\s?/, ""));
          i += 1;
        }
        out.push(<blockquote key={key++}>{renderInlinePreview(q.join(" "))}</blockquote>);
        continue;
      }

      if (/^([-*+]|\d+[.)])\s+/.test(trimmed)) {
        const ordered = /^\d+[.)]\s+/.test(trimmed);
        const items: string[] = [];
        while (i < lines.length && /^([-*+]|\d+[.)])\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^([-*+]|\d+[.)])\s+/, ""));
          i += 1;
        }
        out.push(
          ordered
            ? <ol key={key++}>{items.map((it, idx) => <li key={idx}>{renderInlinePreview(it)}</li>)}</ol>
            : <ul key={key++}>{items.map((it, idx) => <li key={idx}>{renderInlinePreview(it)}</li>)}</ul>,
        );
        continue;
      }

      out.push(<p key={key++}>{renderInlinePreview(trimmed)}</p>);
      i += 1;
    }

    return out;
  }, [markdown]);

  return (
    <div className={`studio-doc-paper${serif ? " studio-doc-paper--serif" : ""}`} data-clarity-mask="true">
      {blocks.length > 0 ? blocks : <p className="checker-empty">...</p>}
    </div>
  );
}

export default function ChatGptToWord({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [markdown, setMarkdown] = useState(SAMPLES[lang][0].content);
  const [filename, setFilename] = useState(SAMPLES[lang][0].title);
  const [stripThinkBlocks, setStripThinkBlocks] = useState(true);
  const [stripInvisibleChars, setStripInvisibleChars] = useState(true);
  const [replaceEmDash, setReplaceEmDash] = useState(false);
  const [fontFamily, setFontFamily] = useState<"sans" | "serif">("sans");
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  const options = useMemo(
    () => ({ title: filename, stripThinkBlocks, stripInvisibleChars, replaceEmDash, fontFamily }),
    [filename, fontFamily, replaceEmDash, stripInvisibleChars, stripThinkBlocks],
  );

  const preprocessed = useMemo(() => preprocessAiMarkdown(markdown, options), [markdown, options]);
  const stats = useMemo(() => analyzeMarkdownForWord(markdown, options), [markdown, options]);

  const downloadDocx = useCallback(async () => {
    if (!preprocessed.trim() || exporting) return;
    setExporting(true);
    setError("");
    try {
      const { blob } = await generateWordDocxBlob(markdown, options);
      const safeName = (filename.trim() || "navokit-document").replace(/[^a-zA-Z0-9\u4e00-\u9fff_-]+/g, "-").slice(0, 64);
      const fullFilename = `${safeName}.docx`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fullFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(zh ? `已导出原生公式 Word 文档：${fullFilename}` : `Downloaded editable Word file: ${fullFilename}`);
      trackToolEvent("tool_chatgpt_to_word_export", { lang, equations: stats.equations, tables: stats.tables });
    } catch (caught) {
      trackToolError("tool_chatgpt_to_word_failed", caught, { lang });
      setError(zh ? "生成 .docx 失败，请检查输入内容后重试。" : "Could not build the .docx file in this browser. Check your text and try again.");
    } finally {
      setExporting(false);
    }
  }, [exporting, filename, lang, markdown, options, preprocessed, showToast, stats.equations, stats.tables, zh]);

  async function pasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setMarkdown(text);
        showToast(zh ? "已从剪贴板粘贴 AI 回复" : "Pasted text from clipboard");
      }
    } catch {
      setError(zh ? "浏览器未授权读取剪贴板，请直接在左侧按 ⌘V / Ctrl+V 粘贴。" : "Clipboard access is blocked. Click the editor and press ⌘V or Ctrl+V to paste.");
    }
  }

  return (
    <div className="site-shell">
      <SiteHeader lang={lang} />
      <main id="main-content">
        <header className="tool-hero tool-container">
          <nav className="tool-breadcrumb" aria-label={zh ? "面包屑导航" : "Breadcrumb"}>
            <Link href={`/${lang}`}>NavoKit</Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/${lang}/tools`}>{zh ? "产品库" : "Tools"}</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{zh ? "ChatGPT / DeepSeek 转 Word" : "ChatGPT & DeepSeek to Word"}</span>
          </nav>
          <span className="tool-badge">{zh ? "AI 文档无损导出" : "AI Document Export"}</span>
          <h1>{zh ? "ChatGPT / DeepSeek 公式与表格无损转 Word (.docx)" : "ChatGPT & DeepSeek to Word (.docx) Converter"}</h1>
          <p>
            {zh
              ? "把 ChatGPT、DeepSeek 或 Claude 带 LaTeX 数学公式、表格与代码块的 Markdown 回复直接转换为原生可编辑 OMML 公式的 Word (.docx) 文档。纯浏览器本地生成，不限次数、无页脚水印、零上传。"
              : "Turn ChatGPT, DeepSeek, and Claude replies into clean Word (.docx) files. Math formulas export as real Word equations you can still edit, tables keep their borders, and everything runs in your browser with no limits or watermarks."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: AI Markdown Input */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong id="word-input-label">{zh ? "粘贴 ChatGPT / DeepSeek 原文" : "Paste ChatGPT / DeepSeek Markdown"}</strong>
              </div>
              <div className="workspace-actions">
                <button type="button" className="studio-icon-btn" onClick={pasteClipboard}>
                  <ClipboardPaste size={13} aria-hidden="true" />
                  <span>{zh ? "粘贴" : "Paste"}</span>
                </button>
                <button type="button" className="studio-icon-btn" disabled={!markdown} onClick={() => setMarkdown("")}>
                  <Trash2 size={13} aria-hidden="true" />
                  <span>{zh ? "清空" : "Clear"}</span>
                </button>
              </div>
            </div>

            <div className="studio-toolbar" role="toolbar" aria-label={zh ? "快速示例" : "Starter samples"}>
              <div className="studio-group" role="group">
                {SAMPLES[lang].map(sample => (
                  <button
                    key={sample.label}
                    type="button"
                    className="studio-chip"
                    onClick={() => {
                      setMarkdown(sample.content);
                      setFilename(sample.title);
                    }}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="studio-author-input studio-filename-input"
                value={filename}
                maxLength={60}
                onChange={e => setFilename(e.target.value)}
                placeholder={zh ? "导出文件名" : "File name"}
                aria-label={zh ? "导出 Word 文件名" : "Output .docx filename"}
              />
            </div>

            <div className="studio-toolbar studio-toolbar--sub">
              <div className="studio-toggle-row">
                <label className="studio-check-pill">
                  <input type="checkbox" checked={stripThinkBlocks} onChange={e => setStripThinkBlocks(e.target.checked)} />
                  <span>{zh ? "自动滤除 <think> 思考块" : "Strip <think> blocks"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={stripInvisibleChars} onChange={e => setStripInvisibleChars(e.target.checked)} />
                  <span>{zh ? "清理隐形 Unicode" : "Clean invisible Unicode"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={replaceEmDash} onChange={e => setReplaceEmDash(e.target.checked)} />
                  <span>{zh ? "替换 AI 破折号 (—)" : "Replace em-dashes (—)"}</span>
                </label>
              </div>
            </div>

            <textarea
              className="studio-textarea"
              data-clarity-mask="true"
              aria-labelledby="word-input-label"
              value={markdown}
              onChange={e => setMarkdown(e.target.value)}
              spellCheck={false}
              placeholder={zh ? "点击 ChatGPT / DeepSeek 回答下方的复制图标，粘贴到这里（自动识别 $公式$、$$公式$$ 与 Markdown 表格）..." : "Click Copy under any ChatGPT, DeepSeek, or Claude reply and paste it here. Supports $inline$ and $$block$$ math, tables, and code."}
            />

            <div className="studio-panel__footer">
              <span>{stats.equations} {zh ? "个原生公式" : "equations"} · {stats.tables} {zh ? "张表格" : "tables"} · {stats.headings} {zh ? "个标题" : "headings"}</span>
              <span>{zh ? "纯浏览器本地生成 .docx · 零上传" : "Runs locally in your browser · Never uploaded"}</span>
            </div>
          </div>

          {/* Panel 02: Word Document Preview & Export */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <FileText size={15} aria-hidden="true" />
                <strong>{zh ? "Word 排版与公式预览" : "Word & equation preview"}</strong>
                <span className="studio-meta-pill">OMML · .docx</span>
              </div>
              <div className="workspace-actions">
                <div className="studio-group" role="group" aria-label={zh ? "文档字体" : "Document font"}>
                  <button
                    type="button"
                    className={`studio-chip${fontFamily === "sans" ? " is-active" : ""}`}
                    onClick={() => setFontFamily("sans")}
                  >
                    {zh ? "现代无衬线" : "Calibri"}
                  </button>
                  <button
                    type="button"
                    className={`studio-chip${fontFamily === "serif" ? " is-active" : ""}`}
                    onClick={() => setFontFamily("serif")}
                  >
                    {zh ? "论文衬线" : "Georgia"}
                  </button>
                </div>
                <button
                  type="button"
                  className="button button--blue button--small"
                  disabled={!preprocessed.trim() || exporting}
                  onClick={downloadDocx}
                >
                  <Download size={14} aria-hidden="true" />
                  {exporting ? (zh ? "生成中..." : "Building...") : (zh ? "下载 Word (.docx)" : "Download .docx")}
                </button>
              </div>
            </div>

            {toast && (
              <div className="studio-toast" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toast}</span>
              </div>
            )}
            {error && <div className="studio-error-banner" role="alert">{error}</div>}

            <div className="checker-output-body">
              <WordLivePreview markdown={preprocessed} serif={fontFamily === "serif"} />
            </div>

            <div className="studio-panel__footer">
              <span>{zh ? "免费无限次 · 无页脚水印 · 兼容 Word / WPS / Google Docs" : "Free unlimited exports · No watermarks · Works in Word, Google Docs & WPS"}</span>
              <Link href={`/${lang}/tools/chatgpt-table-to-excel`} style={{ textDecoration: "underline" }}>
                {zh ? "只导表格？去转 Excel →" : "Need Excel sheets? Table to Excel →"}
              </Link>
            </div>
          </div>
        </section>

        <section className="tool-container tool-answer-first" aria-label={zh ? "快速结论" : "Quick answer"}>
          <div className="tool-answer-first__card">
            <span className="tool-answer-first__label">{zh ? "快速结论" : "Quick answer"}</span>
            <p>{answerFirst}</p>
          </div>
        </section>

        <ToolPageContent lang={lang} {...content} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
