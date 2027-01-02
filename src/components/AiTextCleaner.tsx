"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ClipboardPaste, Copy, ScanSearch, ShieldCheck, Trash2 } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import { cleanAiText, inspectSpecialChars, type CleanOptions } from "../lib/textCleaner";
import { trackToolEvent } from "../lib/clientAnalytics";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

const SAMPLES = {
  en: [
    {
      label: "Hidden Unicode + Markdown",
      text: `## Product\u200B Launch\u00A0Summary\n\nHere is the **cleaned\u200B brief** — ready for “stakeholders”\u202Fand engineers:\n\n- **Zero\u200C hidden chars**: removes \`U+200B\`, \`U+00A0\`, and soft\u00ADhyphens.\n- **Readable\u200D plain text**: strips \`**asterisks**\` and \`### headings\` without collapsing paragraphs.\n- Check [official Unicode reference](https://unicode.org) for exact code points\u2026`,
    },
    {
      label: "Markdown Formatting",
      text: `# Weekly Sync Notes\n\n> Keep updates under **5 bullet points**.\n\n1. Shipped **local .docx export** with native \`OMML\` equations.\n2. Fixed *internal link skew* across comparison pages.\n3. Next step — publish troubleshooting guides.`,
    },
    {
      label: "Em-Dash Heavy",
      text: `Building local tools — instead of API wrappers — cuts latency to zero — and eliminates server bills — while keeping user drafts private.`,
    },
  ],
  zh: [
    {
      label: "隐形字符 + Markdown",
      text: `## 产品\u200B上线\u00A0摘要\n\n这是从 AI 复制出来的 **草稿\u200B文本** — 包含“弯引号”\u202F与软连\u00AD字符：\n\n- **清除\u200C零宽空格**：精准标出 \`U+200B\`、\`U+00A0\` 与 \`U+202F\`。\n- **智能去除 Markdown**：去掉 \`**星号**\` 和 \`## 井号\`，同时保留段落呼吸感。\n- 更多细节参考 [Unicode 标准](https://unicode.org)\u2026`,
    },
    {
      label: "纯去 Markdown 格式",
      text: `# 周会核心结论\n\n> 每次发版前必须跑通 **本地静态构建与 SEO 审计**。\n\n1. 已上线 **ChatGPT 公式转 Word** 纯本地导出。\n2. 已修复全站 *对比页内链倾斜* 问题。\n3. 下一步 — 持续积累技术排错长尾流量。`,
    },
    {
      label: "密集破折号文本",
      text: `纯浏览器本地工具 — 相比传统后端 API 套壳 — 不仅响应零延迟 — 而且彻底消除服务器费用 — 更能守住用户隐私。`,
    },
  ],
};

export default function AiTextCleaner({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [text, setText] = useState(SAMPLES[lang][0].text);
  const [viewMode, setViewMode] = useState<"xray" | "clean">("xray");
  const [opts, setOpts] = useState<CleanOptions>({
    stripInvisible: true,
    normalizeSpaces: true,
    removeMarkdown: true,
    replaceEmDash: true,
    emDashReplacement: ", ",
    normalizeSmartQuotes: true,
    collapseExtraBlankLines: true,
  });
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2400);
  }, []);

  const findings = useMemo(() => inspectSpecialChars(text), [text]);
  const cleaned = useMemo(() => cleanAiText(text, opts), [text, opts]);

  const counts = useMemo(() => {
    let invisible = 0;
    let whitespace = 0;
    let punctuation = 0;
    for (const f of findings) {
      if (f.category === "invisible") invisible += 1;
      else if (f.category === "whitespace") whitespace += 1;
      else punctuation += 1;
    }
    return { invisible, whitespace, punctuation };
  }, [findings]);

  const summaryByCodePoint = useMemo(() => {
    const map = new Map<string, { codePoint: string; name: string; shortTag: string; count: number; category: string }>();
    for (const f of findings) {
      const prev = map.get(f.codePoint);
      if (prev) prev.count += 1;
      else map.set(f.codePoint, { codePoint: f.codePoint, name: f.name, shortTag: f.shortTag, count: 1, category: f.category });
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [findings]);

  const xraySegments = useMemo(() => {
    if (!text) return [];
    const parts: Array<{ type: "text"; value: string } | { type: "tag"; tag: string; title: string }> = [];
    let cursor = 0;
    for (const f of findings) {
      if (f.index > cursor) parts.push({ type: "text", value: text.slice(cursor, f.index) });
      parts.push({ type: "tag", tag: `${f.shortTag} ${f.codePoint}`, title: `${f.name} (${f.codePoint}) @ L${f.line}:C${f.column}` });
      cursor = f.index + 1;
    }
    if (cursor < text.length) parts.push({ type: "text", value: text.slice(cursor) });
    return parts;
  }, [findings, text]);

  async function copyClean() {
    if (!cleaned) return;
    try {
      await navigator.clipboard.writeText(cleaned);
      showToast(zh ? "已复制净化后的干净文本" : "Copied cleaned text to clipboard");
      trackToolEvent("tool_ai_text_cleaner_copy", { lang, findings: findings.length, removeMarkdown: opts.removeMarkdown });
    } catch {
      showToast(zh ? "复制失败，请手动选中右侧文本复制" : "Clipboard blocked. Select the cleaned text and copy it manually.");
    }
  }

  async function pasteClipboard() {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setText(clip);
        showToast(zh ? "已从剪贴板粘贴文本" : "Pasted text from clipboard");
      }
    } catch {
      showToast(zh ? "请在左侧编辑框按 ⌘V / Ctrl+V 粘贴" : "Click the editor and press ⌘V or Ctrl+V to paste.");
    }
  }

  const updateOpt = <K extends keyof CleanOptions>(key: K, value: CleanOptions[K]) => {
    setOpts(prev => ({ ...prev, [key]: value }));
  };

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
            <span aria-current="page">{zh ? "AI 隐形字符与 Markdown 净化器" : "AI Text & Watermark Cleaner"}</span>
          </nav>
          <span className="tool-badge">{zh ? "文本透视与去格式" : "Text X-Ray & Cleanup"}</span>
          <h1>{zh ? "AI 隐形字符、水印透视与去除 Markdown 格式工具" : "AI Invisible Character, Watermark & Markdown Cleaner"}</h1>
          <p>
            {zh
              ? "在浏览器本地 X 光透视剪贴板里的零宽空格（U+200B）、不换行空格（U+00A0）与软连字符，一键去除 Markdown 星号井号、AI 破折号（—）和智能弯引号。零上传，诚实区分字符级隐藏符号与模型统计水印。"
              : "See and remove hidden Unicode characters (like U+200B and U+00A0), strip Markdown symbols, and replace repetitive em-dashes right in your browser. Zero uploads, and an honest breakdown of what character cleaners can and cannot remove."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Input & Cleanup Controls */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong id="cleaner-input-label">{zh ? "粘贴待透视/净化的 AI 文本" : "Paste text to inspect & clean"}</strong>
              </div>
              <div className="workspace-actions">
                <button type="button" className="studio-icon-btn" onClick={pasteClipboard}>
                  <ClipboardPaste size={13} aria-hidden="true" />
                  <span>{zh ? "粘贴" : "Paste"}</span>
                </button>
                <button type="button" className="studio-icon-btn" disabled={!text} onClick={() => setText("")}>
                  <Trash2 size={13} aria-hidden="true" />
                  <span>{zh ? "清空" : "Clear"}</span>
                </button>
              </div>
            </div>

            <div className="studio-toolbar">
              <div className="studio-group" role="group">
                {SAMPLES[lang].map(s => (
                  <button key={s.label} type="button" className="studio-chip" onClick={() => setText(s.text)}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-toolbar studio-toolbar--sub">
              <div className="studio-toggle-row">
                <label className="studio-check-pill">
                  <input type="checkbox" checked={opts.stripInvisible} onChange={e => updateOpt("stripInvisible", e.target.checked)} />
                  <span>{zh ? "清除零宽/隐形 Unicode" : "Strip invisible Unicode"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={opts.normalizeSpaces} onChange={e => updateOpt("normalizeSpaces", e.target.checked)} />
                  <span>{zh ? "异常空格转普通空格" : "Normalize NBSP / thin spaces"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={opts.removeMarkdown} onChange={e => updateOpt("removeMarkdown", e.target.checked)} />
                  <span>{zh ? "去除 Markdown 格式符号" : "Remove Markdown formatting"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={opts.replaceEmDash} onChange={e => updateOpt("replaceEmDash", e.target.checked)} />
                  <span>{zh ? "替换破折号 (—)" : "Replace em-dashes (—)"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={opts.normalizeSmartQuotes} onChange={e => updateOpt("normalizeSmartQuotes", e.target.checked)} />
                  <span>{zh ? "弯引号转直引号" : "Straighten smart quotes"}</span>
                </label>
              </div>
            </div>

            <textarea
              className="studio-textarea"
              data-clarity-mask="true"
              aria-labelledby="cleaner-input-label"
              value={text}
              onChange={e => setText(e.target.value)}
              spellCheck={false}
              placeholder={zh ? "粘贴从 ChatGPT、Claude 或网页复制的文本，立即透视其中的隐藏 Unicode 码位并生成干净纯文本..." : "Paste text from Claude, ChatGPT, or any webpage to reveal hidden Unicode characters and clean up the formatting."}
            />

            <div className="studio-panel__footer">
              <span>{text.length} → {cleaned.length} {zh ? "字符" : "chars"}</span>
              <span>{zh ? "100% 本地内存分析 · 绝不上传文本" : "Runs locally in your browser · Never uploaded"}</span>
            </div>
          </div>

          {/* Panel 02: X-Ray Inspector & Clean Output */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <ScanSearch size={15} aria-hidden="true" />
                <strong>{zh ? "透视结果与干净输出" : "X-Ray & cleaned output"}</strong>
                <span className={`studio-meta-pill ${counts.invisible > 0 ? "checker-pill--heavy" : "checker-pill--clean"}`}>
                  {zh ? `隐形符 ${counts.invisible} · 异常空格 ${counts.whitespace} · 标点 ${counts.punctuation}` : `${counts.invisible} invisible · ${counts.whitespace} odd spaces · ${counts.punctuation} dashes/quotes`}
                </span>
              </div>
              <div className="workspace-actions">
                <div className="studio-group" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "xray"}
                    className={`studio-chip${viewMode === "xray" ? " is-active" : ""}`}
                    onClick={() => setViewMode("xray")}
                  >
                    {zh ? "X 光透视" : "Unicode X-Ray"}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "clean"}
                    className={`studio-chip${viewMode === "clean" ? " is-active" : ""}`}
                    onClick={() => setViewMode("clean")}
                  >
                    {zh ? "净化后文本" : "Cleaned Text"}
                  </button>
                </div>
                <button type="button" className="button button--blue button--small" disabled={!cleaned} onClick={copyClean}>
                  <Copy size={13} aria-hidden="true" />
                  {zh ? "复制干净文本" : "Copy cleaned"}
                </button>
              </div>
            </div>

            {toast && (
              <div className="studio-toast" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toast}</span>
              </div>
            )}

            <div className="checker-output-body">
              <div className="studio-callout studio-callout--warn">
                <strong>
                  <ShieldCheck size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 5 }} aria-hidden="true" />
                  {zh ? "诚实边界说明（字符级 vs 统计词频水印）：" : "Good to know: Hidden characters vs. statistical watermarks"}
                </strong>{" "}
                {zh
                  ? "本工具精准检出并清除剪贴板携带的零宽 Unicode、特殊空格、破折号与 Markdown 符号；而 Anthropic（2026 年 8 月上线）的 Claude 统计文本水印与 Google SynthID 编码在选词概率分布中，任何删字符工具都无法去除统计水印，只能通过人工改写改变措辞。"
                  : "This tool finds and removes hidden Unicode characters, unusual spaces, em-dashes, and Markdown symbols. However, statistical watermarks (like Claude's text watermark and Google SynthID) work through word choices, not hidden characters. No character cleaner can remove them. Only rewriting the text in your own words changes those patterns."}
              </div>

              {viewMode === "xray" ? (
                <div className="checker-highlight-box" data-clarity-mask="true">
                  {xraySegments.length === 0 ? (
                    <p className="checker-empty">{zh ? "粘贴文本后这里会逐字符透视隐藏 Unicode 码位。" : "Paste text on the left to inspect every invisible code point."}</p>
                  ) : (
                    <p className="checker-highlight-text">
                      {xraySegments.map((seg, i) =>
                        seg.type === "text" ? (
                          <Fragment key={i}>{seg.value}</Fragment>
                        ) : (
                          <span key={i} className="studio-xray-token" title={seg.title}>
                            {seg.tag}
                          </span>
                        ),
                      )}
                    </p>
                  )}
                </div>
              ) : (
                <div className="checker-highlight-box" data-clarity-mask="true">
                  <p className="checker-highlight-text">{cleaned || (zh ? "（输出为空）" : "(Empty output)")}</p>
                </div>
              )}

              {summaryByCodePoint.length > 0 && (
                <div className="checker-summary-list">
                  <div className="checker-subhead">
                    <strong>{zh ? "检出的精确 Unicode 码位明细（可对照任何 Unicode 标准表核验）" : "Detected Unicode characters (exact code points)"}</strong>
                  </div>
                  <ul>
                    {summaryByCodePoint.slice(0, 8).map(item => (
                      <li key={item.codePoint}>
                        <span className="checker-summary-phrase">
                          <strong>{item.codePoint}</strong>
                          <em>×{item.count}</em>
                        </span>
                        <span className="checker-summary-tip">{item.name}</span>
                        <span className="checker-summary-rep">{item.shortTag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="studio-callout">
                <strong>{zh ? "下一步去“AI 味”：" : "Next step: remove AI writing clichés"}</strong>{" "}
                {zh ? "清完隐藏字符和 Markdown 符号后，建议用" : "Once the formatting is clean, run your draft through"}{" "}
                <Link href={`/${lang}/tools/ai-word-checker`} style={{ textDecoration: "underline", fontWeight: 650 }}>
                  {zh ? "NavoKit AI 味/套话检测器 →" : "NavoKit AI Buzzword Checker →"}
                </Link>{" "}
                {zh ? "一并扫掉 77 条高频 Claude/ChatGPT 套话词。" : "to catch 77 overused Claude and ChatGPT phrases."}
              </div>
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
