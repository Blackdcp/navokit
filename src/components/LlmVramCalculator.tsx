"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Cpu } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import {
  calculateVram,
  estimateTokensPerSec,
  HARDWARE_PROFILES,
  KV_PRECISION_BYTES,
  MODEL_PRESETS,
  QUANT_SPECS,
  type KvPrecisionId,
  type QuantId,
} from "../lib/vramCalculator";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

const CONTEXT_STOPS = [4096, 8192, 16384, 32768, 65536, 131072, 262144, 1000000];

function formatContext(tokens: number): string {
  if (tokens >= 1000000) return "1M";
  return `${Math.round(tokens / 1024)}K`;
}

export default function LlmVramCalculator({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [presetId, setPresetId] = useState(MODEL_PRESETS[0].id);
  const [customTotalB, setCustomTotalB] = useState(32);
  const [customActiveB, setCustomActiveB] = useState(32);
  const [quantId, setQuantId] = useState<QuantId>(MODEL_PRESETS[0].defaultQuant);
  const [kvPrecision, setKvPrecision] = useState<KvPrecisionId>("fp16");
  const [contextIdx, setContextIdx] = useState(3); // 32K
  const [batchSize, setBatchSize] = useState(1);

  const preset = useMemo(
    () => MODEL_PRESETS.find(m => m.id === presetId) ?? MODEL_PRESETS[0],
    [presetId],
  );

  const totalParamsB = preset.id === "custom" ? customTotalB : preset.totalParamsB;
  const activeParamsB = preset.id === "custom" ? Math.min(customTotalB, customActiveB) : preset.activeParamsB;
  const contextTokens = Math.min(preset.maxContext, CONTEXT_STOPS[contextIdx] ?? 32768);

  const est = useMemo(
    () =>
      calculateVram({
        preset,
        totalParamsB,
        activeParamsB,
        quantId,
        kvPrecision,
        contextTokens,
        batchSize,
      }),
    [activeParamsB, batchSize, contextTokens, kvPrecision, preset, quantId, totalParamsB],
  );

  const hardwareRows = useMemo(
    () =>
      HARDWARE_PROFILES.map(hw => {
        const headroom = hw.usableGb - est.totalGb;
        const status: "ok" | "tight" | "no" =
          headroom >= Math.max(2, est.totalGb * 0.08)
            ? "ok"
            : headroom >= 0
              ? "tight"
              : "no";
        const tps = estimateTokensPerSec(hw, est.activeWeightsGb);
        return { hw, headroom: Number(headroom.toFixed(1)), status, tps };
      }),
    [est.activeWeightsGb, est.totalGb],
  );

  const weightsPct = Math.min(100, (est.weightsGb / Math.max(0.1, est.totalGb)) * 100);
  const kvPct = Math.min(100 - weightsPct, (est.kvCacheGb / Math.max(0.1, est.totalGb)) * 100);
  const overheadPct = Math.max(0, 100 - weightsPct - kvPct);

  const bestFit = hardwareRows.find(r => r.status === "ok") ?? hardwareRows.find(r => r.status === "tight");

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
            <span aria-current="page">{zh ? "本地大模型 VRAM 显存计算器" : "LLM VRAM Calculator"}</span>
          </nav>
          <span className="tool-badge">{zh ? "本地大模型硬件测算" : "Local LLM Hardware"}</span>
          <h1>{zh ? "本地大模型 VRAM 显存与显卡配置计算器（含 DeepSeek V4.1）" : "LLM VRAM & GPU Requirements Calculator (With DeepSeek V4.1)"}</h1>
          <p>
            {zh
              ? "拆解开源大模型的权重显存、KV Cache（支持 GQA 与 DeepSeek MLA 压缩缓存）及运行时开销，实时匹配 NVIDIA 消费卡、H100/H200 集群与 Apple Mac Studio 统一内存配置并估算生成速度（tok/s）。"
              : "See how much GPU memory you really need to run DeepSeek-V4.1 Flash, Qwen, Llama, or any custom model locally. Breaks down model weights, KV cache, and runtime overhead across NVIDIA GPUs and Apple Silicon Macs."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Model & Quantization Inputs */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <Cpu size={15} aria-hidden="true" />
                <strong>{zh ? "选择模型与量化配置" : "Configure model & quantization"}</strong>
              </div>
              <span className="studio-meta-pill">
                {totalParamsB}B {activeParamsB < totalParamsB ? `(${activeParamsB}B ${zh ? "激活" : "active"} MoE)` : (zh ? "稠密" : "Dense")}
              </span>
            </div>

            <div className="studio-form-body">
              <div className="studio-field">
                <label htmlFor="vram-model">{zh ? "模型预设（含 2026–2027 热门开源模型）" : "Model preset"}</label>
                <select
                  id="vram-model"
                  className="studio-select"
                  value={presetId}
                  onChange={e => {
                    const next = MODEL_PRESETS.find(m => m.id === e.target.value);
                    setPresetId(e.target.value);
                    if (next) setQuantId(next.defaultQuant);
                  }}
                >
                  {MODEL_PRESETS.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              {preset.id === "custom" && (
                <div className="studio-field-grid">
                  <div className="studio-field">
                    <label htmlFor="vram-total-b">{zh ? "总参数量 (B)" : "Total parameters (B)"} <span>{customTotalB}B</span></label>
                    <input
                      id="vram-total-b"
                      type="number"
                      min={1}
                      max={2000}
                      className="studio-input"
                      value={customTotalB}
                      onChange={e => setCustomTotalB(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </div>
                  <div className="studio-field">
                    <label htmlFor="vram-active-b">{zh ? "激活参数量 (B · MoE)" : "Active parameters (B)"} <span>{customActiveB}B</span></label>
                    <input
                      id="vram-active-b"
                      type="number"
                      min={1}
                      max={customTotalB}
                      className="studio-input"
                      value={customActiveB}
                      onChange={e => setCustomActiveB(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </div>
                </div>
              )}

              <div className="studio-field">
                <label>{zh ? "权重量化精度（Quantization）" : "Weight quantization"}</label>
                <div className="studio-group" role="group">
                  {QUANT_SPECS.map(q => (
                    <button
                      key={q.id}
                      type="button"
                      className={`studio-chip${quantId === q.id ? " is-active" : ""}`}
                      onClick={() => setQuantId(q.id)}
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-field">
                <label htmlFor="vram-ctx">
                  {zh ? "上下文窗口长度（Context Length）" : "Context length"}
                  <span>{formatContext(contextTokens)} tokens</span>
                </label>
                <input
                  id="vram-ctx"
                  type="range"
                  className="studio-range"
                  min={0}
                  max={CONTEXT_STOPS.length - 1}
                  step={1}
                  value={contextIdx}
                  onChange={e => setContextIdx(Number(e.target.value))}
                />
              </div>

              <div className="studio-field-grid">
                <div className="studio-field">
                  <label htmlFor="vram-kv">{zh ? "KV Cache 精度" : "KV Cache precision"}</label>
                  <select
                    id="vram-kv"
                    className="studio-select"
                    value={kvPrecision}
                    onChange={e => setKvPrecision(e.target.value as KvPrecisionId)}
                  >
                    {(Object.keys(KV_PRECISION_BYTES) as KvPrecisionId[]).map(k => (
                      <option key={k} value={k}>{KV_PRECISION_BYTES[k].label}</option>
                    ))}
                  </select>
                </div>
                <div className="studio-field">
                  <label htmlFor="vram-batch">
                    {zh ? "并发请求数（Batch Size）" : "Concurrent batch size"}
                    <span>{batchSize}×</span>
                  </label>
                  <input
                    id="vram-batch"
                    type="range"
                    className="studio-range"
                    min={1}
                    max={16}
                    value={batchSize}
                    onChange={e => setBatchSize(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="studio-callout">
                <strong>{zh ? "架构说明：" : "Architecture note:"}</strong> {zh ? preset.noteZh : preset.noteEn}
              </div>
            </div>
          </div>

          {/* Panel 02: Memory Breakdown & GPU / Mac Compatibility Matrix */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong>{zh ? "显存占用拆解与推荐硬件" : "Memory breakdown & hardware fit"}</strong>
              </div>
              <span className="studio-meta-pill">
                {bestFit ? `${zh ? "最低推荐" : "Starts at"}: ${bestFit.hw.name}` : (zh ? "需多节点集群" : "Multi-node cluster")}
              </span>
            </div>

            <div className="checker-output-body">
              <div className="studio-kpi-grid">
                <div className="studio-kpi-card">
                  <small>{zh ? "总显存/内存需求" : "Total VRAM Needed"}</small>
                  <strong>{est.totalGb} GB</strong>
                  <span>{zh ? "含安全运行时余量" : "Includes runtime headroom"}</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? "模型权重占用" : "Model Weights"}</small>
                  <strong>{est.weightsGb} GB</strong>
                  <span>{QUANT_SPECS.find(q => q.id === quantId)?.label}</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? `KV 缓存 (${preset.kvMode.toUpperCase()})` : `KV Cache (${preset.kvMode.toUpperCase()})`}</small>
                  <strong>{est.kvCacheGb} GB</strong>
                  <span>{formatContext(contextTokens)} × {batchSize}</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? "CUDA / Metal 开销" : "Runtime Overhead"}</small>
                  <strong>{est.overheadGb} GB</strong>
                  <span>{zh ? "激活值与图缓存" : "Activations & graphs"}</span>
                </div>
              </div>

              <div>
                <div className="studio-bar-track" aria-label={zh ? "显存组成比例" : "Memory share bar"}>
                  <div className="studio-bar-seg" style={{ width: `${weightsPct}%`, background: "#0B1220" }} title="Weights" />
                  <div className="studio-bar-seg" style={{ width: `${kvPct}%`, background: "#2563EB" }} title="KV Cache" />
                  <div className="studio-bar-seg" style={{ width: `${overheadPct}%`, background: "#94A3B8" }} title="Overhead" />
                </div>
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11.5, color: "var(--color-navo-muted)", marginTop: 6 }}>
                  <span>■ {zh ? "权重" : "Weights"} ({weightsPct.toFixed(0)}%)</span>
                  <span style={{ color: "#2563EB" }}>■ KV Cache ({kvPct.toFixed(1)}%)</span>
                  <span>■ {zh ? "运行时开销" : "Overhead"} ({overheadPct.toFixed(0)}%)</span>
                </div>
              </div>

              <div className="studio-table-wrap" style={{ maxHeight: 330 }}>
                <table className="studio-data-table">
                  <thead>
                    <tr>
                      <th>{zh ? "硬件配置" : "Hardware Setup"}</th>
                      <th>{zh ? "可用显存" : "Usable"}</th>
                      <th>{zh ? "适配结论" : "Fit"}</th>
                      <th>{zh ? "理论速度*" : "Est. Speed*"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hardwareRows.map(({ hw, headroom, status, tps }) => (
                      <tr key={hw.id}>
                        <td><strong>{hw.name}</strong></td>
                        <td>{hw.usableGb} GB</td>
                        <td>
                          <span className={`studio-fit-badge studio-fit-badge--${status}`}>
                            {status === "ok"
                              ? (zh ? `充裕 (+${headroom} GB)` : `Fits (+${headroom} GB)`)
                              : status === "tight"
                                ? (zh ? `勉强 (+${headroom} GB)` : `Tight (+${headroom} GB)`)
                                : (zh ? `缺 ${Math.abs(headroom)} GB` : `Short ${Math.abs(headroom)} GB`)}
                          </span>
                        </td>
                        <td>{status === "no" ? "—" : `~${tps} tok/s`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p style={{ margin: 0, fontSize: 11.5, color: "var(--color-navo-muted)" }}>
                {zh
                  ? "* 理论解码速度按内存带宽受限模型估算（约 72% 峰值带宽 ÷ 激活参数权重体积），实测受推理引擎（llama.cpp / vLLM / MLX）及上下文长度影响。"
                  : "* Estimated speed assumes memory-bandwidth limits (~72% of peak bandwidth divided by active weight size). Real tok/s depends on your runtime (llama.cpp, vLLM, or MLX) and prompt length."}
              </p>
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
