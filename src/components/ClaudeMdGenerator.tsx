"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, FileCode2 } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import {
  generateAgentsMd,
  generateClaudeMd,
  generateCursorRules,
  STACK_PRESETS,
  type AgentConfigProfile,
} from "../lib/agentConfigGenerator";
import { trackToolEvent } from "../lib/clientAnalytics";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

type OutputTab = "claude" | "agents" | "cursor";

export default function ClaudeMdGenerator({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [presetId, setPresetId] = useState(STACK_PRESETS[0].id);
  const [tab, setTab] = useState<OutputTab>("claude");
  const [profile, setProfile] = useState<AgentConfigProfile>({
    ...STACK_PRESETS[0].profile,
    includeAntiAiClichés: true,
    includeStrictVerification: true,
    includeMinimalDiff: true,
    includeNoSecrets: true,
    langPreference: lang,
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

  const outputs = useMemo(
    () => ({
      claude: { filename: "CLAUDE.md", text: generateClaudeMd(profile) },
      agents: { filename: "AGENTS.md", text: generateAgentsMd(profile) },
      cursor: { filename: ".cursorrules", text: generateCursorRules(profile) },
    }),
    [profile],
  );

  const active = outputs[tab];

  function applyPreset(id: string) {
    const found = STACK_PRESETS.find(p => p.id === id);
    if (!found) return;
    setPresetId(id);
    setProfile(prev => ({ ...prev, ...found.profile }));
  }

  function updateField<K extends keyof AgentConfigProfile>(key: K, value: AgentConfigProfile[K]) {
    setProfile(prev => ({ ...prev, [key]: value }));
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(active.text);
      showToast(zh ? `已复制 ${active.filename} 到剪贴板` : `Copied ${active.filename} to clipboard`);
      trackToolEvent("tool_claude_md_copy", { lang, file: active.filename, preset: presetId });
    } catch {
      showToast(zh ? "复制失败，请直接点击下载按钮" : "Clipboard blocked. Use the Download button instead.");
    }
  }

  function downloadFile() {
    const mime = active.filename.endsWith(".md") ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8";
    const blob = new Blob([active.text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = active.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    showToast(zh ? `已下载 ${active.filename}` : `Downloaded ${active.filename}`);
    trackToolEvent("tool_claude_md_download", { lang, file: active.filename, preset: presetId });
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
            <span aria-current="page">{zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator"}</span>
          </nav>
          <span className="tool-badge">{zh ? "AI 编程 Agent 配置" : "Coding Agent Config"}</span>
          <h1>{zh ? "CLAUDE.md / AGENTS.md / .cursorrules 三合一生成器" : "CLAUDE.md & AGENTS.md Generator (Plus .cursorrules)"}</h1>
          <p>
            {zh
              ? "填一次项目技术栈、验证命令与禁区路径，同步导出适配 Claude Code（CLAUDE.md）、Codex / 多代理通用规范（AGENTS.md）与 Cursor（.cursorrules）的干净指令文件，可选一键注入反 AI 客套与废话输出纪律。"
              : "Set up your tech stack, test commands, and off-limits folders once. Export matching CLAUDE.md, AGENTS.md (for Codex and open agents), and .cursorrules files right in your browser, with optional rules to stop AI filler."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Project Profile Builder */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong>{zh ? "配置项目规范与约束" : "Configure repository profile"}</strong>
              </div>
              <div className="studio-group" role="group" aria-label={zh ? "技术栈预设" : "Stack presets"}>
                {STACK_PRESETS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    className={`studio-chip${presetId === p.id ? " is-active" : ""}`}
                    onClick={() => applyPreset(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="studio-form-body" data-clarity-mask="true">
              <div className="studio-field-grid">
                <div className="studio-field">
                  <label htmlFor="cfg-name">{zh ? "项目名称" : "Project name"}</label>
                  <input id="cfg-name" className="studio-input" value={profile.projectName} onChange={e => updateField("projectName", e.target.value)} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cfg-pm">{zh ? "包管理器" : "Package manager"}</label>
                  <input id="cfg-pm" className="studio-input" value={profile.packageManager} onChange={e => updateField("packageManager", e.target.value)} />
                </div>
              </div>

              <div className="studio-field">
                <label htmlFor="cfg-summary">{zh ? "项目一句话说明" : "One-line project overview"}</label>
                <input id="cfg-summary" className="studio-input" value={profile.summary} onChange={e => updateField("summary", e.target.value)} />
              </div>

              <div className="studio-field">
                <label htmlFor="cfg-stack">{zh ? "核心技术栈" : "Tech stack"}</label>
                <input id="cfg-stack" className="studio-input" value={profile.stack} onChange={e => updateField("stack", e.target.value)} />
              </div>

              <div className="studio-field-grid">
                <div className="studio-field">
                  <label htmlFor="cfg-lint">{zh ? "Lint / 类型检查命令" : "Lint & typecheck command"}</label>
                  <input id="cfg-lint" className="studio-input" value={profile.lintCmd} onChange={e => updateField("lintCmd", e.target.value)} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cfg-test">{zh ? "测试命令" : "Test command"}</label>
                  <input id="cfg-test" className="studio-input" value={profile.testCmd} onChange={e => updateField("testCmd", e.target.value)} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cfg-dev">{zh ? "本地启动命令" : "Dev command"}</label>
                  <input id="cfg-dev" className="studio-input" value={profile.devCmd} onChange={e => updateField("devCmd", e.target.value)} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cfg-build">{zh ? "生产构建命令" : "Build command"}</label>
                  <input id="cfg-build" className="studio-input" value={profile.buildCmd} onChange={e => updateField("buildCmd", e.target.value)} />
                </div>
              </div>

              <div className="studio-field">
                <label htmlFor="cfg-arch">{zh ? "架构与编码约定" : "Architecture & coding conventions"}</label>
                <textarea
                  id="cfg-arch"
                  className="studio-input"
                  rows={3}
                  value={profile.architectureNotes}
                  onChange={e => updateField("architectureNotes", e.target.value)}
                />
              </div>

              <div className="studio-field">
                <label htmlFor="cfg-forbid">{zh ? "禁止改动路径（安全边界）" : "Restricted paths (do not modify)"}</label>
                <input id="cfg-forbid" className="studio-input" value={profile.forbiddenPaths} onChange={e => updateField("forbiddenPaths", e.target.value)} />
              </div>

              <div className="studio-toggle-row">
                <label className="studio-check-pill">
                  <input type="checkbox" checked={profile.includeAntiAiClichés} onChange={e => updateField("includeAntiAiClichés", e.target.checked)} />
                  <span>{zh ? "注入反 AI 客套/废话纪律" : "Add No-Filler / Anti-Cliché rules"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={profile.includeStrictVerification} onChange={e => updateField("includeStrictVerification", e.target.checked)} />
                  <span>{zh ? "强制汇报真实测试输出" : "Require tests before finishing"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={profile.includeMinimalDiff} onChange={e => updateField("includeMinimalDiff", e.target.checked)} />
                  <span>{zh ? "约束最小改动 Diff" : "Keep edits small and focused"}</span>
                </label>
                <label className="studio-check-pill">
                  <input type="checkbox" checked={profile.includeNoSecrets} onChange={e => updateField("includeNoSecrets", e.target.checked)} />
                  <span>{zh ? "禁止读取打印密钥" : "Never print .env or secrets"}</span>
                </label>
              </div>
            </div>
          </div>

          {/* Panel 02: Synchronized Output Tabs */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <FileCode2 size={15} aria-hidden="true" />
                <strong>{active.filename}</strong>
                <span className="studio-meta-pill">{active.text.split("\n").length} {zh ? "行" : "lines"}</span>
              </div>
              <div className="workspace-actions">
                <button type="button" className="button button--secondary button--small" onClick={copyOutput}>
                  <Copy size={13} aria-hidden="true" />
                  {zh ? "复制" : "Copy"}
                </button>
                <button type="button" className="button button--blue button--small" onClick={downloadFile}>
                  <Download size={13} aria-hidden="true" />
                  {zh ? `下载 ${active.filename}` : `Download ${active.filename}`}
                </button>
              </div>
            </div>

            <div className="studio-toolbar" role="tablist" aria-label={zh ? "配置文件格式" : "Output file format"}>
              <div className="studio-group">
                <button type="button" role="tab" aria-selected={tab === "claude"} className={`studio-chip${tab === "claude" ? " is-active" : ""}`} onClick={() => setTab("claude")}>
                  CLAUDE.md (Claude Code)
                </button>
                <button type="button" role="tab" aria-selected={tab === "agents"} className={`studio-chip${tab === "agents" ? " is-active" : ""}`} onClick={() => setTab("agents")}>
                  AGENTS.md (Codex / Open Standard)
                </button>
                <button type="button" role="tab" aria-selected={tab === "cursor"} className={`studio-chip${tab === "cursor" ? " is-active" : ""}`} onClick={() => setTab("cursor")}>
                  .cursorrules (Cursor)
                </button>
              </div>
            </div>

            {toast && (
              <div className="studio-toast" role="status">
                <Check size={14} aria-hidden="true" />
                <span>{toast}</span>
              </div>
            )}

            <div className="checker-output-body" data-clarity-mask="true">
              <pre className="checker-prompt-pre" style={{ maxHeight: 540, background: "#FFFFFF", border: "1px solid var(--color-navo-border)", borderRadius: 12 }}>
                {active.text}
              </pre>
            </div>

            <div className="studio-panel__footer">
              <span>{zh ? "纯浏览器本地拼装 · 不上传任何仓库结构" : "Runs locally in your browser · Your repo details stay private"}</span>
              <Link href={`/${lang}/tools/ai-word-checker`} style={{ textDecoration: "underline" }}>
                {zh ? "去检测草稿 AI 味 →" : "Check drafts for AI clichés →"}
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
