"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ClipboardPaste, Copy, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import {
  buildAntiBuzzwordPrompt,
  CATEGORY_LABELS,
  countTextUnits,
  replaceMatchAt,
  scanAiBuzzwords,
  type BuzzwordCategory,
  type BuzzwordMatch,
} from "../lib/aiBuzzwords";
import { trackToolEvent } from "../lib/clientAnalytics";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

const SAMPLES = {
  en: [
    {
      label: "Claude Essay",
      text: `Here's my honest take: in today's fast-paced world, it's important to note that AI writing tools are a double-edged sword. Let's delve into the nuanced tapestry of modern workflows and unpack why robust, load-bearing prompts are crucial for teams trying to leverage LLMs. Undeniably, this paradigm shift is a testament to seamless automation. In conclusion, fostering clear writing is paramount.`,
    },
    {
      label: "Claude Code",
      text: `Great question! You're absolutely right—this is a pivotal refactor. Let's break it down and navigate the intricate architecture so we can streamline and elevate your API layer into a comprehensive, transformative solution.`,
    },
    {
      label: "中文 AI 稿",
      text: `老实说，在当前技术演进中，不可否认大模型正带来一场颠覆性的范式转移。让我们深入探讨并深度剖析这一至关重要的议题：值得注意的是，它是一把双刃剑，需要全方位赋能团队实现无缝衔接。总而言之，构建极具韧性的工作流毫无疑问是保驾护航的关键。`,
    },
  ],
  zh: [
    {
      label: "中文 AI 腔调",
      text: `老实说，不可否认大模型正在带来一场颠覆性的范式转移。让我们深入探讨并深度剖析这一至关重要的议题：值得注意的是，它是一把双刃剑，需要全方位赋能业务、实现无缝衔接。综上所述，构建极具韧性的工作流毫无疑问能为团队保驾护航。`,
    },
    {
      label: "Claude 英文",
      text: `Here's my honest take: it's important to note that AI writing is a double-edged sword. Let's delve into the nuanced tapestry of load-bearing prompts and unpack why robust constraints are crucial. Undeniably, in conclusion, clarity is paramount.`,
    },
    {
      label: "Claude Code",
      text: `好问题！你完全正确。从本质上讲，这次重构至关重要，让我们展开说说如何全方位优化并无缝衔接现有接口。`,
    },
  ],
};

export default function AiWordChecker({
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
  const [previousText, setPreviousText] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<BuzzwordCategory | "all">("all");
  const [promptMode, setPromptMode] = useState<"project" | "claudecode">("project");
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
  }, []);

  const allMatches = useMemo(() => scanAiBuzzwords(text), [text]);
  const visibleMatches = useMemo(
    () => (activeCategory === "all" ? allMatches : allMatches.filter(m => m.rule.category === activeCategory)),
    [activeCategory, allMatches],
  );
  const unitCount = useMemo(() => countTextUnits(text), [text]);
  const density = unitCount > 0 ? Number(((allMatches.length / unitCount) * 100).toFixed(1)) : 0;

  const groupedSummary = useMemo(() => {
    const map = new Map<string, { match: BuzzwordMatch; count: number }>();
    for (const m of visibleMatches) {
      const existing = map.get(m.rule.id);
      if (existing) existing.count += 1;
      else map.set(m.rule.id, { match: m, count: 1 });
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [visibleMatches]);

  const generatedPrompt = useMemo(
    () => buildAntiBuzzwordPrompt(allMatches, lang, promptMode === "claudecode"),
    [allMatches, lang, promptMode],
  );

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(current => (current === message ? "" : current));
    }, 2400);
  }, []);

  function applySingleReplace(match: BuzzwordMatch) {
    setPreviousText(text);
    setText(replaceMatchAt(text, match));
    trackToolEvent("tool_word_checker_replace_one", { lang, phrase: match.rule.phrase });
  }

  function autoCleanAll() {
    if (!allMatches.length) return;
    setPreviousText(text);
    // Replace from back to front so offsets stay exact
    let next = text;
    for (let i = allMatches.length - 1; i >= 0; i -= 1) {
      next = replaceMatchAt(next, allMatches[i]);
    }
    next = next.replace(/[ \t]{2,}/g, " ").trim();
    setText(next);
    showToast(zh ? `已一键清理 ${allMatches.length} 处高频 AI 套话（支持撤销）` : `Cleaned ${allMatches.length} AI buzzwords (Undo available)`);
    trackToolEvent("tool_word_checker_clean_all", { lang, count: allMatches.length });
  }

  async function copyText(value: string, label: string, eventName: string) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(label);
      trackToolEvent(eventName, { lang, count: allMatches.length });
    } catch {
      showToast(zh ? "复制失败，请手动选中复制" : "Clipboard access denied—select and copy manually");
    }
  }

  async function pasteClipboard() {
    try {
      const pasted = await navigator.clipboard.readText();
      if (pasted) {
        setPreviousText(text);
        setText(pasted);
        showToast(zh ? "已从剪贴板粘贴文本" : "Pasted text from clipboard");
      }
    } catch {
      showToast(zh ? "请直接在编辑框按 ⌘V / Ctrl+V 粘贴" : "Press ⌘V / Ctrl+V directly inside the editor");
    }
  }

  // Build highlighted segments
  const segments = useMemo(() => {
    if (!text) return [];
    const parts: Array<{ type: "text"; value: string } | { type: "match"; match: BuzzwordMatch }> = [];
    let cursor = 0;
    for (const match of visibleMatches) {
      if (match.index > cursor) {
        parts.push({ type: "text", value: text.slice(cursor, match.index) });
      }
      parts.push({ type: "match", match });
      cursor = match.index + match.length;
    }
    if (cursor < text.length) {
      parts.push({ type: "text", value: text.slice(cursor) });
    }
    return parts;
  }, [text, visibleMatches]);

  const statusTone = allMatches.length === 0 ? "clean" : allMatches.length <= 3 ? "mild" : "heavy";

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
            <span aria-current="page">{zh ? "AI 味/套话检测器" : "AI Buzzword Checker"}</span>
          </nav>
          <span className="tool-badge">{zh ? "写作与去 AI 味" : "Writing & Editing"}</span>
          <h1>{zh ? "AI 腔调与高频套话检测器" : "AI Buzzword & Cliché Checker"}</h1>
          <p>
            {zh
              ? "粘贴 Claude 或 ChatGPT 生成的中英文草稿，在浏览器本地即时高亮所有“AI 味”套话（深入探讨、不可否认、Delve、Honest take 等），点击即可替换为人话，并一键生成定制反套话系统提示词。"
              : "Paste any Claude or ChatGPT draft to highlight overused AI buzzwords ('delve', 'honest take', 'load-bearing', 'tapestry', 'crucial') locally in your browser—replace clichés in one click and copy a custom system prompt."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Draft Editor */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <span className="studio-step-badge">01</span>
                <strong id="checker-input-label">{zh ? "粘贴待检查文案" : "Paste your draft"}</strong>
              </div>
              <div className="workspace-actions">
                <button type="button" className="studio-icon-btn" onClick={pasteClipboard}>
                  <ClipboardPaste size={13} aria-hidden="true" />
                  <span>{zh ? "粘贴" : "Paste"}</span>
                </button>
                {previousText !== null && (
                  <button
                    type="button"
                    className="studio-icon-btn"
                    onClick={() => {
                      setText(previousText);
                      setPreviousText(null);
                      setToast("");
                    }}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>{zh ? "撤销" : "Undo"}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="studio-icon-btn"
                  disabled={!text}
                  onClick={() => {
                    setPreviousText(text);
                    setText("");
                  }}
                >
                  <Trash2 size={13} aria-hidden="true" />
                  <span>{zh ? "清空" : "Clear"}</span>
                </button>
              </div>
            </div>

            <div className="studio-toolbar" role="toolbar" aria-label={zh ? "示例文本" : "Sample drafts"}>
              <div className="studio-group" role="group" aria-label={zh ? "快速试测示例" : "Try a sample"}>
                {SAMPLES[lang].map(sample => (
                  <button
                    key={sample.label}
                    type="button"
                    className="studio-chip"
                    onClick={() => {
                      setPreviousText(text);
                      setText(sample.text);
                    }}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="studio-icon-btn"
                disabled={!text.trim()}
                onClick={() => copyText(text, zh ? "已复制修改后的文案" : "Copied cleaned draft to clipboard", "tool_word_checker_copy_draft")}
              >
                <Copy size={13} aria-hidden="true" />
                <span>{zh ? "复制文案" : "Copy text"}</span>
              </button>
            </div>

            <textarea
              className="studio-textarea"
              data-clarity-mask="true"
              aria-labelledby="checker-input-label"
              value={text}
              onChange={event => setText(event.target.value)}
              placeholder={zh ? "在这里粘贴由 Claude、ChatGPT 或自己起草的中英文内容..." : "Paste a Claude, ChatGPT, or human draft here to spot overused AI words..."}
            />

            <div className="studio-panel__footer">
              <span>{unitCount} {zh ? "词/字" : "words"} · {text.length} {zh ? "字符" : "chars"}</span>
              <span>{zh ? "100% 浏览器本地词库匹配 · 不上传草稿" : "100% browser-local lexical scan · Zero upload"}</span>
            </div>
          </div>

          {/* Panel 02: Live Highlights, Replacements & Custom Prompt */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <span className="studio-step-badge">02</span>
                <strong>{zh ? "实时检测与一键改写" : "Live cliché highlights"}</strong>
                <span className={`studio-meta-pill checker-pill--${statusTone}`}>
                  {allMatches.length === 0
                    ? (zh ? "0 处套话 ✓" : "0 buzzwords ✓")
                    : (zh ? `检出 ${allMatches.length} 处 · 密度 ${density}%` : `${allMatches.length} found · ${density}% density`)}
                </span>
              </div>
              <div className="workspace-actions">
                <button
                  type="button"
                  className="button button--blue button--small"
                  disabled={allMatches.length === 0}
                  onClick={autoCleanAll}
                >
                  <Sparkles size={13} aria-hidden="true" style={{ marginRight: 5 }} />
                  {zh ? "一键去 AI 味" : "Auto-clean all"}
                </button>
              </div>
            </div>

            <div className="studio-toolbar" role="toolbar" aria-label={zh ? "按套话类型筛选" : "Filter by category"}>
              <div className="studio-group" role="group" aria-label={zh ? "类型筛选" : "Category filter"}>
                <button
                  type="button"
                  className={`studio-chip${activeCategory === "all" ? " is-active" : ""}`}
                  aria-pressed={activeCategory === "all"}
                  onClick={() => setActiveCategory("all")}
                >
                  {zh ? `全部 (${allMatches.length})` : `All (${allMatches.length})`}
                </button>
                {(Object.keys(CATEGORY_LABELS) as BuzzwordCategory[]).map(cat => {
                  const cnt = allMatches.filter(m => m.rule.category === cat).length;
                  if (cnt === 0 && activeCategory !== cat) return null;
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`studio-chip${activeCategory === cat ? " is-active" : ""}`}
                      aria-pressed={activeCategory === cat}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {CATEGORY_LABELS[cat][lang]} ({cnt})
                    </button>
                  );
                })}
              </div>
            </div>

            {toast && (
              <div className="studio-toast" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toast}</span>
              </div>
            )}

            <div className="checker-output-body">
              <div className="checker-highlight-box" data-clarity-mask="true" aria-label={zh ? "高亮标注结果（点击任意高亮词可直接替换）" : "Highlighted text (click any highlighted phrase to replace)"}>
                {segments.length === 0 ? (
                  <p className="checker-empty">{zh ? "在左侧粘贴文本即可实时标出所有高频 AI 腔调词。" : "Paste text on the left to inspect overused AI words in context."}</p>
                ) : (
                  <p className="checker-highlight-text">
                    {segments.map((seg, idx) =>
                      seg.type === "text" ? (
                        <Fragment key={`t-${idx}`}>{seg.value}</Fragment>
                      ) : (
                        <button
                          key={`m-${seg.match.index}-${idx}`}
                          type="button"
                          className="checker-mark"
                          title={zh ? `点击替换为：${seg.match.rule.replacement}（${seg.match.rule.tip.zh}）` : `Click to replace with: ${seg.match.rule.replacement} (${seg.match.rule.tip.en})`}
                          onClick={() => applySingleReplace(seg.match)}
                        >
                          <span>{seg.match.matchedText}</span>
                          <small>→ {seg.match.rule.replacement}</small>
                        </button>
                      ),
                    )}
                  </p>
                )}
              </div>

              {groupedSummary.length > 0 && (
                <div className="checker-summary-list">
                  <div className="checker-subhead">
                    <strong>{zh ? "命中词明细（点击高亮词逐个替换）" : "Detected phrases (click any highlighted pill above to replace)"}</strong>
                  </div>
                  <ul>
                    {groupedSummary.slice(0, 8).map(({ match, count }) => (
                      <li key={match.rule.id}>
                        <span className="checker-summary-phrase">
                          <strong>{match.rule.phrase}</strong>
                          <em>×{count}</em>
                        </span>
                        <span className="checker-summary-tip">{match.rule.tip[lang]}</span>
                        <span className="checker-summary-rep">→ {match.rule.replacement}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="checker-prompt-box">
                <div className="checker-prompt-box__head">
                  <div className="studio-group" role="group" aria-label={zh ? "提示词格式" : "Prompt format"}>
                    <button
                      type="button"
                      className={`studio-chip${promptMode === "project" ? " is-active" : ""}`}
                      aria-pressed={promptMode === "project"}
                      onClick={() => setPromptMode("project")}
                    >
                      {zh ? "Claude / ChatGPT 提示词" : "System Prompt"}
                    </button>
                    <button
                      type="button"
                      className={`studio-chip${promptMode === "claudecode" ? " is-active" : ""}`}
                      aria-pressed={promptMode === "claudecode"}
                      onClick={() => setPromptMode("claudecode")}
                    >
                      CLAUDE.md
                    </button>
                  </div>
                  <button
                    type="button"
                    className="studio-icon-btn"
                    onClick={() => copyText(generatedPrompt, zh ? "已复制定制反套话提示词" : "Copied custom anti-buzzword prompt", "tool_word_checker_copy_prompt")}
                  >
                    <Copy size={13} aria-hidden="true" />
                    <span>{zh ? "复制提示词" : "Copy prompt"}</span>
                  </button>
                </div>
                <pre className="checker-prompt-pre">{generatedPrompt}</pre>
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
