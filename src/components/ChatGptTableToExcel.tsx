"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ClipboardPaste, Copy, Download, FileSpreadsheet, Trash2 } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import { extractTablesFromInput, generateExcelXlsxBlob, tableToCsv } from "../lib/excelExport";
import { trackToolError, trackToolEvent } from "../lib/clientAnalytics";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

const SAMPLES = {
  en: [
    {
      label: "Multi-Table Reply",
      content: `Here are the two comparison tables you asked for:

## AI Model Pricing 2027

| Model | Context | Input ($/1M) | Output ($/1M) | Batch Discount |
| --- | --- | --- | --- | --- |
| **Claude Opus 5.6** | 1000000 | 4.00 | 20.00 | 50% |
| **Claude Sonnet 5.6** | 1000000 | 2.00 | 10.00 | 50% |
| **Gemini Helium** | 1048576 | 1.50 | 7.50 | 50% |
| **GPT-6.3 Astra** | 1050000 | 8.00 | 40.00 | 50% |

## Quarterly Budget Breakdown

| Quarter | Infra Cost | Tooling | Headcount | Total |
| --- | --- | --- | --- | --- |
| Q1 | 1200 | 450 | 18000 | 19650 |
| Q2 | 1450 | 500 | 18000 | 19950 |
| Q3 | 1600 | 520 | 22000 | 24120 |
| Q4 | 1800 | 600 | 22000 | 24400 |`,
    },
    {
      label: "SaaS Feature Matrix",
      content: `## Subscription Plans

| Plan | Monthly USD | Weekly Cap | 5-Hour Limit | API Credits |
| --- | --- | --- | --- | --- |
| Pro | 20 | 1x | Yes | 0 |
| Max | 100 | 5x | Yes | 100 |
| Ultra | 200 | 10x | Removed (verified) | 200 |`,
    },
  ],
  zh: [
    {
      label: "多表格 AI 回复",
      content: `以下是为你整理的两张核心对比表，直接导出会自动分为两个 Excel 工作表（Sheet）：

## 2027 主流模型 API 定价

| 模型名称 | 上下文窗口 | 输入 ($/1M) | 输出 ($/1M) | 批处理折扣 |
| --- | --- | --- | --- | --- |
| **Claude Opus 5.6** | 1000000 | 4.00 | 20.00 | 50% |
| **Claude Sonnet 5.6** | 1000000 | 2.00 | 10.00 | 50% |
| **Gemini Helium** | 1048576 | 1.50 | 7.50 | 50% |
| **GPT-6.3 Astra** | 1050000 | 8.00 | 40.00 | 50% |

## 季度预算汇总表

| 季度 | 服务器成本 | 软件工具 | 推广预算 | 合计 |
| --- | --- | --- | --- | --- |
| Q1 | 1200 | 450 | 3000 | 4650 |
| Q2 | 1450 | 500 | 4500 | 6450 |
| Q3 | 1600 | 520 | 6000 | 8120 |
| Q4 | 1800 | 600 | 8000 | 10400 |`,
    },
    {
      label: "单张产品对比表",
      content: `## Claude 个人订阅档位对比

| 套餐 | 月费 (USD) | 每周额度 | 5 小时滚动限流 | 附赠 API 额度 |
| --- | --- | --- | --- | --- |
| Pro | 20 | 1x | 有 | 0 |
| Max | 100 | 5x | 有 | 100 |
| Ultra | 200 | 10x | 已验证账号取消 | 200 |`,
    },
  ],
};

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function ChatGptTableToExcel({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [input, setInput] = useState(SAMPLES[lang][0].content);
  const [stripMarkdownSyntax, setStripMarkdownSyntax] = useState(true);
  const [detectNumbers, setDetectNumbers] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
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

  const tables = useMemo(
    () => extractTablesFromInput(input, { stripMarkdownSyntax }),
    [input, stripMarkdownSyntax],
  );

  const safeActiveIdx = activeIdx < tables.length ? activeIdx : 0;
  const activeTable = tables[safeActiveIdx];
  const totalRows = tables.reduce((sum, t) => sum + t.rows.length, 0);

  const downloadXlsx = useCallback(async () => {
    if (!tables.length || exporting) return;
    setExporting(true);
    setError("");
    try {
      const blob = await generateExcelXlsxBlob(tables, detectNumbers);
      const filename = tables.length > 1 ? "navokit-ai-tables-multisheet.xlsx" : "navokit-ai-table.xlsx";
      saveBlob(blob, filename);
      showToast(
        zh
          ? `已导出包含 ${tables.length} 个工作表的无水印 Excel：${filename}`
          : `Downloaded ${tables.length}-sheet Excel workbook (${filename})`,
      );
      trackToolEvent("tool_table_to_excel_xlsx", { lang, sheets: tables.length, rows: totalRows });
    } catch (caught) {
      trackToolError("tool_table_to_excel_failed", caught, { lang });
      setError(zh ? "生成 .xlsx 失败，请确认输入中包含规范的 Markdown 表格。" : "Could not build the .xlsx file. Check that your input has a valid table and try again.");
    } finally {
      setExporting(false);
    }
  }, [detectNumbers, exporting, lang, showToast, tables, totalRows, zh]);

  function downloadCsv() {
    if (!activeTable) return;
    const csv = "\uFEFF" + tableToCsv(activeTable, ",");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const safeName = activeTable.name.replace(/[^a-zA-Z0-9\u4e00-\u9fff_-]+/g, "-").slice(0, 48) || "table";
    saveBlob(blob, `${safeName}.csv`);
    showToast(zh ? `已导出 UTF-8 CSV（Excel 打开不乱码）：${safeName}.csv` : `Downloaded UTF-8 CSV: ${safeName}.csv`);
    trackToolEvent("tool_table_to_excel_csv", { lang, rows: activeTable.rows.length });
  }

  async function copyForSheets() {
    if (!activeTable) return;
    try {
      await navigator.clipboard.writeText(tableToCsv(activeTable, "\t"));
      showToast(zh ? "已复制为制表符表格，可直接按 Ctrl+V 粘进 Excel / 飞书 / Google Sheets" : "Copied! Paste straight into Excel or Google Sheets.");
      trackToolEvent("tool_table_to_excel_copy_tsv", { lang, rows: activeTable.rows.length });
    } catch {
      setError(zh ? "复制失败，请直接点击「下载 .xlsx」或「下载 CSV」。" : "Clipboard access is blocked. Download the .xlsx or CSV file instead.");
    }
  }

  async function pasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(text);
        setActiveIdx(0);
        showToast(zh ? "已从剪贴板粘贴内容" : "Pasted text from clipboard");
      }
    } catch {
      setError(zh ? "请在左侧编辑区按 ⌘V / Ctrl+V 直接粘贴。" : "Click the editor on the left and press ⌘V or Ctrl+V to paste.");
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
            <span aria-current="page">{zh ? "ChatGPT 表格转 Excel" : "ChatGPT Table to Excel"}</span>
          </nav>
          <span className="tool-badge">{zh ? "多表格无损转 Excel" : "AI Table to Excel"}</span>
          <h1>{zh ? "ChatGPT / DeepSeek 表格转 Excel (.xlsx & CSV)" : "ChatGPT Table to Excel (.xlsx & CSV) Converter"}</h1>
          <p>
            {zh
              ? "把整段包含一张或多张表格的 ChatGPT、DeepSeek 或 Claude 回复粘贴进来，自动提取所有表格并按标题分 Sheet 导出真实 Excel (.xlsx) 或 UTF-8 CSV。不限次数、无页脚水印、100% 浏览器本地运行。"
              : "Paste a full ChatGPT, DeepSeek, or Claude reply. NavoKit finds every table automatically and saves each one as its own clean Excel sheet (.xlsx), CSV, or ready-to-paste TSV. Free, unlimited, and private in your browser."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Paste raw AI response */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong id="excel-input-label">{zh ? "粘贴整段 AI 回复或 Markdown 表格" : "Paste full AI reply or Markdown tables"}</strong>
              </div>
              <div className="workspace-actions">
                <button type="button" className="studio-icon-btn" onClick={pasteClipboard}>
                  <ClipboardPaste size={13} aria-hidden="true" />
                  <span>{zh ? "粘贴" : "Paste"}</span>
                </button>
                <button type="button" className="studio-icon-btn" disabled={!input} onClick={() => setInput("")}>
                  <Trash2 size={13} aria-hidden="true" />
                  <span>{zh ? "清空" : "Clear"}</span>
                </button>
              </div>
            </div>

            <div className="studio-toolbar">
              <div className="studio-group" role="group">
                {SAMPLES[lang].map(s => (
                  <button
                    key={s.label}
                    type="button"
                    className="studio-chip"
                    onClick={() => {
                      setInput(s.content);
                      setActiveIdx(0);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="studio-toggle-row">
                <label className="studio-check-pill">
                  <input type="checkbox" checked={stripMarkdownSyntax} onChange={e => setStripMarkdownSyntax(e.target.checked)} />
                  <span>{zh ? "去单元格 **加粗** 符号" : "Strip **bold** markers"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={detectNumbers} onChange={e => setDetectNumbers(e.target.checked)} />
                  <span>{zh ? "纯数字按数值格式写入" : "Auto-detect numbers"}</span>
                </label>
              </div>
            </div>

            <textarea
              className="studio-textarea"
              data-clarity-mask="true"
              aria-labelledby="excel-input-label"
              value={input}
              onChange={e => {
                setInput(e.target.value);
                setActiveIdx(0);
              }}
              spellCheck={false}
              placeholder={zh ? "直接粘贴整段含表格的 ChatGPT / DeepSeek / Claude 回复，工具会自动忽略普通段落并提取全部表格..." : "Paste the whole ChatGPT, DeepSeek, or Claude reply here. Normal text is skipped and every table is extracted automatically."}
            />

            <div className="studio-panel__footer">
              <span>{zh ? `已自动识别 ${tables.length} 张表格 · 共 ${totalRows} 行数据` : `Found ${tables.length} table(s) · ${totalRows} data rows`}</span>
              <span>{zh ? "100% 本地解析 · 财务与业务数据不上传" : "Runs in your browser · Nothing uploaded"}</span>
            </div>
          </div>

          {/* Panel 02: Detected Sheets Preview & Export */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <FileSpreadsheet size={15} aria-hidden="true" />
                <strong>{zh ? "识别到的工作表（Sheet）预览" : "Detected Excel sheets"}</strong>
                <span className="studio-meta-pill">{tables.length} {zh ? "个 Sheet" : "sheet(s)"}</span>
              </div>
              <div className="workspace-actions">
                <button type="button" className="button button--secondary button--small" disabled={!activeTable} onClick={copyForSheets}>
                  <Copy size={13} aria-hidden="true" />
                  {zh ? "复制进表格" : "Copy TSV"}
                </button>
                <button type="button" className="button button--secondary button--small" disabled={!activeTable} onClick={downloadCsv}>
                  <Download size={13} aria-hidden="true" />
                  CSV
                </button>
                <button type="button" className="button button--blue button--small" disabled={!tables.length || exporting} onClick={downloadXlsx}>
                  <Download size={13} aria-hidden="true" />
                  {exporting ? (zh ? "生成中..." : "Building...") : (zh ? "下载 Excel (.xlsx)" : "Download .xlsx")}
                </button>
              </div>
            </div>

            {tables.length > 0 && (
              <div className="studio-toolbar" role="tablist" aria-label={zh ? "工作表切换" : "Extracted worksheets"}>
                <div className="studio-group">
                  {tables.map((tbl, idx) => (
                    <button
                      key={tbl.id}
                      type="button"
                      role="tab"
                      aria-selected={safeActiveIdx === idx}
                      className={`studio-chip${safeActiveIdx === idx ? " is-active" : ""}`}
                      onClick={() => setActiveIdx(idx)}
                    >
                      {tbl.name} ({tbl.rows.length})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {toast && (
              <div className="studio-toast" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toast}</span>
              </div>
            )}
            {error && <div className="studio-error-banner" role="alert">{error}</div>}

            <div className="checker-output-body" data-clarity-mask="true">
              {activeTable ? (
                <div className="studio-table-wrap">
                  <table className="studio-data-table">
                    <thead>
                      <tr>
                        {activeTable.headers.map((h, i) => <th key={i}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {activeTable.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => <td key={ci}>{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="checker-highlight-box">
                  <p className="checker-empty">
                    {zh
                      ? "未在文本中检测到标准 Markdown 表格（需包含 | 列名 | 与 | --- | 分隔行）或 HTML <table>。你可以点击左上角示例立即体验。"
                      : "No table found yet. Paste a Markdown table (with | pipes | and a | --- | header line) or an HTML <table>, or try a sample button on the left."}
                  </p>
                </div>
              )}
            </div>

            <div className="studio-panel__footer">
              <span>{zh ? "自动冻结首行 · 自动适配列宽 · 零水印" : "Frozen header row · Auto column width · Zero watermark"}</span>
              <Link href={`/${lang}/tools/markdown-to-image/markdown-table-to-image`} style={{ textDecoration: "underline" }}>
                {zh ? "需要发图？表格转高清 PNG →" : "Need an image? Table to PNG →"}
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
