"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Braces, Check, ClipboardPaste, Copy, Trash2 } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import { estimateTokens, jsonToToon, toonToJson } from "../lib/toonConverter";
import { trackToolEvent } from "../lib/clientAnalytics";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

const SAMPLES = {
  en: [
    {
      label: "API Users Array",
      json: JSON.stringify(
        {
          project: "navokit",
          active: true,
          tags: ["ai", "local-tools", "toon"],
          users: [
            { id: 101, name: "Alice Chen", role: "engineer", active: true },
            { id: 102, name: "Bob Patel", role: "designer", active: true },
            { id: 103, name: "Cara Lin", role: "founder", active: false },
            { id: 104, name: "David Park", role: "researcher", active: true },
          ],
        },
        null,
        2,
      ),
    },
    {
      label: "Model Pricing Table",
      json: JSON.stringify(
        {
          verifiedAt: "2027-01-02",
          models: [
            { id: "claude-opus-5-6", inputUsd: 4.0, outputUsd: 20.0, contextM: 1.0 },
            { id: "claude-sonnet-5-6", inputUsd: 2.0, outputUsd: 10.0, contextM: 1.0 },
            { id: "gemini-helium", inputUsd: 1.5, outputUsd: 7.5, contextM: 1.05 },
            { id: "gpt-6-3-astra", inputUsd: 8.0, outputUsd: 40.0, contextM: 1.05 },
          ],
        },
        null,
        2,
      ),
    },
  ],
  zh: [
    {
      label: "API 用户列表",
      json: JSON.stringify(
        {
          project: "navokit",
          active: true,
          tags: ["ai", "local-tools", "toon"],
          users: [
            { id: 101, name: "Alice Chen", role: "engineer", active: true },
            { id: 102, name: "Bob Patel", role: "designer", active: true },
            { id: 103, name: "Cara Lin", role: "founder", active: false },
            { id: 104, name: "David Park", role: "researcher", active: true },
          ],
        },
        null,
        2,
      ),
    },
    {
      label: "模型定价数组",
      json: JSON.stringify(
        {
          verifiedAt: "2027-01-02",
          models: [
            { id: "claude-opus-5-6", inputUsd: 4.0, outputUsd: 20.0, contextM: 1.0 },
            { id: "claude-sonnet-5-6", inputUsd: 2.0, outputUsd: 10.0, contextM: 1.0 },
            { id: "gemini-helium", inputUsd: 1.5, outputUsd: 7.5, contextM: 1.05 },
            { id: "gpt-6-3-astra", inputUsd: 8.0, outputUsd: 40.0, contextM: 1.05 },
          ],
        },
        null,
        2,
      ),
    },
  ],
};

export default function JsonToToon({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [mode, setMode] = useState<"json2toon" | "toon2json">("json2toon");
  const [input, setInput] = useState(SAMPLES[lang][0].json);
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

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" };
    try {
      const output = mode === "json2toon" ? jsonToToon(input) : toonToJson(input);
      return { output, error: "" };
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [input, mode]);

  const metrics = useMemo(() => {
    const jsonStr = mode === "json2toon" ? input : result.output;
    const toonStr = mode === "json2toon" ? result.output : input;
    const jsonTokens = estimateTokens(jsonStr);
    const toonTokens = estimateTokens(toonStr);
    const savedTokens = Math.max(0, jsonTokens - toonTokens);
    const savedPct = jsonTokens > 0 ? Math.round((savedTokens / jsonTokens) * 100) : 0;
    const charPct = jsonStr.length > 0 ? Math.round(((jsonStr.length - toonStr.length) / jsonStr.length) * 100) : 0;
    return { jsonTokens, toonTokens, savedTokens, savedPct, charPct, jsonChars: jsonStr.length, toonChars: toonStr.length };
  }, [input, mode, result.output]);

  function swapDirection() {
    const nextMode = mode === "json2toon" ? "toon2json" : "json2toon";
    if (result.output) setInput(result.output);
    setMode(nextMode);
  }

  async function copyOutput() {
    if (!result.output) return;
    try {
      await navigator.clipboard.writeText(result.output);
      showToast(zh ? "已复制转换结果" : "Copied converted output");
      trackToolEvent("tool_json_to_toon_copy", { lang, mode, savedPct: metrics.savedPct });
    } catch {
      showToast(zh ? "请手动选中右侧文本复制" : "Select and copy manually");
    }
  }

  async function pasteClipboard() {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setInput(clip);
    } catch {
      showToast(zh ? "请在左侧编辑框按 ⌘V / Ctrl+V 粘贴" : "Press ⌘V / Ctrl+V in the editor");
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
            <span aria-current="page">{zh ? "JSON 转 TOON 转换器" : "JSON to TOON Converter"}</span>
          </nav>
          <span className="tool-badge">{zh ? "LLM 省 Token 序列化" : "LLM Token Optimization"}</span>
          <h1>{zh ? "JSON 转 TOON (Token-Oriented Object Notation) 双向转换器" : "JSON to TOON Converter: Cut LLM Prompt Tokens Locally"}</h1>
          <p>
            {zh
              ? "在浏览器本地将结构化 JSON 无损转换为紧凑的 TOON（面向 Token 的对象表示法），通过表头复用消除重复键名与花括号，通常可为大模型提示词节省 30%–55% Token；同时支持 TOON 反向还原为标准 JSON。"
              : "Convert JSON to TOON (Token-Oriented Object Notation) and back right in your browser. It turns repeated object keys into clean table headers, cutting LLM prompt tokens by 30% to 55%."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Source Input */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <Braces size={15} aria-hidden="true" />
                <strong id="toon-input-label">
                  {mode === "json2toon" ? (zh ? "输入 JSON 数据" : "Input JSON") : (zh ? "输入 TOON 文本" : "Input TOON")}
                </strong>
              </div>
              <div className="workspace-actions">
                <button type="button" className="studio-icon-btn" onClick={swapDirection}>
                  <ArrowLeftRight size={13} aria-hidden="true" />
                  <span>{mode === "json2toon" ? "TOON → JSON" : "JSON → TOON"}</span>
                </button>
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
                      setMode("json2toon");
                      setInput(s.json);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <span className="studio-meta-pill">
                {mode === "json2toon" ? "JSON → TOON" : "TOON → JSON"}
              </span>
            </div>

            <textarea
              className="studio-textarea"
              data-clarity-mask="true"
              aria-labelledby="toon-input-label"
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              placeholder={mode === "json2toon" ? '{"users":[{"id":1,"name":"Alice"}]}' : "users[1]{id,name}:\n  1,Alice"}
            />

            <div className="studio-panel__footer">
              <span>{input.length} {zh ? "字符" : "chars"}</span>
              <span>{zh ? "100% 本地转换 · 真实 API 数据不上传" : "Runs in your browser · Safe for private API data"}</span>
            </div>
          </div>

          {/* Panel 02: Output & Token Savings */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong>{mode === "json2toon" ? (zh ? "TOON 输出结果" : "TOON Output") : (zh ? "还原的 JSON 输出" : "Parsed JSON Output")}</strong>
                {!result.error && result.output && (
                  <span className="studio-meta-pill checker-pill--clean">
                    {zh ? `省约 ${metrics.savedPct}% Token` : `~${metrics.savedPct}% tokens saved`}
                  </span>
                )}
              </div>
              <div className="workspace-actions">
                <button type="button" className="button button--blue button--small" disabled={!result.output} onClick={copyOutput}>
                  <Copy size={13} aria-hidden="true" />
                  {zh ? "复制结果" : "Copy output"}
                </button>
              </div>
            </div>

            {toast && (
              <div className="studio-toast" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toast}</span>
              </div>
            )}
            {result.error && <div className="studio-error-banner" role="alert">{result.error}</div>}

            <div className="checker-output-body" data-clarity-mask="true">
              <div className="studio-kpi-grid">
                <div className="studio-kpi-card">
                  <small>{zh ? "估算 Token 节省" : "Est. Token Savings"}</small>
                  <strong>{metrics.savedPct}%</strong>
                  <span>{metrics.jsonTokens} → {metrics.toonTokens} tokens</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? "字符体积缩减" : "Character Reduction"}</small>
                  <strong>{Math.max(0, metrics.charPct)}%</strong>
                  <span>{metrics.jsonChars} → {metrics.toonChars} chars</span>
                </div>
              </div>

              <pre className="checker-prompt-pre" style={{ maxHeight: 440, minHeight: 340, background: "#FFFFFF", border: "1px solid var(--color-navo-border)", borderRadius: 12 }}>
                {result.output || (zh ? "在左侧粘贴合法 JSON 或 TOON 即可实时双向转换。" : "Paste valid JSON or TOON on the left for instant bidirectional conversion.")}
              </pre>
            </div>

            <div className="studio-panel__footer">
              <span>{zh ? "支持均匀对象数组表头压缩、嵌套对象与安全引号转义" : "Compact table arrays · Nested objects · Safe round-trip quoting"}</span>
              <Link href={`/${lang}/tools/llm-vram-calculator`} style={{ textDecoration: "underline" }}>
                {zh ? "测算本地模型显存 →" : "Check local LLM VRAM →"}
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
