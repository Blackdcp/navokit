"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Gauge } from "lucide-react";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import ToolPageContent from "./ToolPageContent";
import type { ToolPageContentData } from "../types/toolPageContent";
import "./tool-studio.css";

type PlanId = "pro" | "max" | "ultra";
type WorkloadId = "light" | "coding" | "heavy_agent";

const PLANS: Record<
  PlanId,
  {
    name: string;
    monthlyUsd: number;
    weeklyMultiplier: number;
    fiveHourMultiplier: number | null; // null = no 5h cap for verified accounts
    apiCreditsUsd: number;
    noteEn: string;
    noteZh: string;
  }
> = {
  pro: {
    name: "Claude Pro",
    monthlyUsd: 20,
    weeklyMultiplier: 1,
    fiveHourMultiplier: 1,
    apiCreditsUsd: 0,
    noteEn: "1x baseline across both 5-hour session windows and 7-day weekly limits.",
    noteZh: "1x 基准额度，同时受 5 小时滚动窗口与 7 天每周上限约束。",
  },
  max: {
    name: "Claude Max",
    monthlyUsd: 100,
    weeklyMultiplier: 5,
    fiveHourMultiplier: 5,
    apiCreditsUsd: 100,
    noteEn: "5x Pro capacity on both 5-hour and weekly limits, plus $100/mo in API credits and priority access.",
    noteZh: "5 小时窗口与每周上限均为 Pro 的 5 倍，含 $100/月 API 额度与高峰期优先通道。",
  },
  ultra: {
    name: "Claude Ultra",
    monthlyUsd: 200,
    weeklyMultiplier: 10,
    fiveHourMultiplier: null,
    apiCreditsUsd: 200,
    noteEn: "10x Pro weekly limit, $200/mo in API credits, and no 5-hour session cap for verified accounts.",
    noteZh: "每周上限为 Pro 的 10 倍，含 $200/月 API 额度；已验证账号取消 5 小时滚动会话限流。",
  },
};

const WORKLOADS: Record<
  WorkloadId,
  { labelEn: string; labelZh: string; inputTokensPerTurn: number; outputTokensPerTurn: number; unitWeight: number }
> = {
  light: {
    labelEn: "Chat & Writing (~6K ctx)",
    labelZh: "日常写作/问答 (~6K 上下文)",
    inputTokensPerTurn: 6000,
    outputTokensPerTurn: 900,
    unitWeight: 1.0,
  },
  coding: {
    labelEn: "Claude Code / Repo (~30K ctx)",
    labelZh: "Claude Code / 仓库编程 (~30K)",
    inputTokensPerTurn: 30000,
    outputTokensPerTurn: 1800,
    unitWeight: 2.8,
  },
  heavy_agent: {
    labelEn: "Deep Research / Multi-Agent (~80K ctx)",
    labelZh: "深度研究 / 重度多步 Agent (~80K)",
    inputTokensPerTurn: 80000,
    outputTokensPerTurn: 3200,
    unitWeight: 5.5,
  },
};

function addHoursFormatted(timeStr: string, hoursToAdd: number): string {
  const [hRaw, mRaw] = timeStr.split(":").map(Number);
  const h = Number.isFinite(hRaw) ? hRaw : 9;
  const m = Number.isFinite(mRaw) ? mRaw : 0;
  const totalMin = (h * 60 + m + hoursToAdd * 60) % (24 * 60);
  const nextDay = h * 60 + m + hoursToAdd * 60 >= 24 * 60;
  const nh = Math.floor(totalMin / 60);
  const nm = totalMin % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}${nextDay ? " (+1d)" : ""}`;
}

export default function ClaudeLimitCalculator({
  lang,
  content,
  answerFirst,
}: {
  lang: "en" | "zh";
  content: ToolPageContentData;
  answerFirst: string;
}) {
  const zh = lang === "zh";
  const [plan, setPlan] = useState<PlanId>("max");
  const [workload, setWorkload] = useState<WorkloadId>("coding");
  const [turnsPerSession, setTurnsPerSession] = useState(25);
  const [sessionsPerDay, setSessionsPerDay] = useState(2);
  const [daysPerWeek, setDaysPerWeek] = useState(5);
  const [opusSharePct, setOpusSharePct] = useState(35);
  const [cacheHitPct, setCacheHitPct] = useState(70);
  const [sessionStart, setSessionStart] = useState("09:00");

  const calc = useMemo(() => {
    const wl = WORKLOADS[workload];
    const opusFrac = opusSharePct / 100;
    const sonnetFrac = 1 - opusFrac;
    // Opus 5.6 is 2x the token cost of Sonnet 5.6 ($4/$20 vs $2/$10)
    const modelBurnFactor = sonnetFrac * 1 + opusFrac * 2.1;

    // Planning baseline calibrated around typical Pro 1x (~45 light-chat units per 5h window, ~450 units/week)
    const proFiveHourBudget = 45;
    const proWeeklyBudget = 450;

    const sessionUnits = turnsPerSession * wl.unitWeight * modelBurnFactor;
    const weeklyUnits = sessionUnits * sessionsPerDay * daysPerWeek;

    const planEval = (id: PlanId) => {
      const p = PLANS[id];
      const fiveHourPct = p.fiveHourMultiplier === null
        ? 0
        : Math.round((sessionUnits / (proFiveHourBudget * p.fiveHourMultiplier)) * 100);
      const weeklyPct = Math.round((weeklyUnits / (proWeeklyBudget * p.weeklyMultiplier)) * 100);
      const status: "ok" | "tight" | "no" =
        fiveHourPct > 100 || weeklyPct > 100
          ? "no"
          : fiveHourPct >= 75 || weeklyPct >= 75
            ? "tight"
            : "ok";
      return { id, p, fiveHourPct, weeklyPct, status };
    };

    const evals = (["pro", "max", "ultra"] as PlanId[]).map(planEval);
    const selected = evals.find(e => e.id === plan) ?? evals[1];

    // Official Dec 2026 API rates: Opus 5.6 ($4/$20, cache read $0.20), Sonnet 5.6 ($2/$10, cache read $0.10)
    const monthlyTurns = turnsPerSession * sessionsPerDay * daysPerWeek * 4.33;
    const totalInputM = (monthlyTurns * wl.inputTokensPerTurn) / 1_000_000;
    const totalOutputM = (monthlyTurns * wl.outputTokensPerTurn) / 1_000_000;
    const cacheFrac = cacheHitPct / 100;

    const blendedInputRate = opusFrac * (4 * (1 - cacheFrac) + 0.2 * cacheFrac) + sonnetFrac * (2 * (1 - cacheFrac) + 0.1 * cacheFrac);
    const blendedOutputRate = opusFrac * 20 + sonnetFrac * 10;
    const monthlyApiCostUsd = Number((totalInputM * blendedInputRate + totalOutputM * blendedOutputRate).toFixed(0));

    const recommended: PlanId | "api_overflow" =
      evals[0].status === "ok"
        ? "pro"
        : evals[1].status !== "no"
          ? "max"
          : evals[2].status !== "no"
            ? "ultra"
            : "api_overflow";

    const resetTime1 = addHoursFormatted(sessionStart, 5);
    const resetTime2 = addHoursFormatted(sessionStart, 10);

    return { evals, selected, monthlyApiCostUsd, recommended, resetTime1, resetTime2, monthlyTurns: Math.round(monthlyTurns) };
  }, [cacheHitPct, daysPerWeek, opusSharePct, plan, sessionStart, sessionsPerDay, turnsPerSession, workload]);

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
            <span aria-current="page">{zh ? "Claude 限额与套餐计算器" : "Claude Limit Calculator"}</span>
          </nav>
          <span className="tool-badge">{zh ? "Claude 额度与重置规划" : "Claude Usage & Plan Planner"}</span>
          <h1>{zh ? "Claude 每周限额、5 小时重置窗口与 Pro / Max / Ultra 计算器" : "Claude Weekly Limit, 5-Hour Reset & Pro / Max / Ultra Calculator"}</h1>
          <p>
            {zh
              ? "输入你的日常对话与 Claude Code 编程强度、Opus 5.6 / Sonnet 5.6 比例与开工时间，实时推算 5 小时滚动窗口重置时刻、7 天周限额压力，并对照 Pro ($20)、Max ($100)、Ultra ($200) 与 API 按量计费的盈亏平衡点。"
              : "Estimate your 5-hour reset times and 7-day weekly usage across Claude web and Claude Code. Compare Claude Pro ($20), Max ($100 / 5x), Ultra ($200 / 10x, no 5-hour cap), and pay-as-you-go API costs."}
          </p>
        </header>

        <section className="studio-workspace tool-container">
          {/* Panel 01: Workload Inputs */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <Gauge size={15} aria-hidden="true" />
                <strong>{zh ? "设置你的使用习惯与方案" : "Model your Claude usage"}</strong>
              </div>
              <span className="studio-meta-pill">{zh ? "政策核验 2027-01-02" : "Checked 2027-01-02"}</span>
            </div>

            <div className="studio-form-body">
              <div className="studio-field">
                <label>{zh ? "当前或目标订阅档位" : "Subscription tier to evaluate"}</label>
                <div className="studio-group" role="group">
                  {(["pro", "max", "ultra"] as PlanId[]).map(id => (
                    <button
                      key={id}
                      type="button"
                      className={`studio-chip${plan === id ? " is-active" : ""}`}
                      onClick={() => setPlan(id)}
                    >
                      {PLANS[id].name} (${PLANS[id].monthlyUsd})
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-field">
                <label>{zh ? "典型单轮上下文重量" : "Typical turn & context weight"}</label>
                <div className="studio-group" role="group">
                  {(Object.keys(WORKLOADS) as WorkloadId[]).map(id => (
                    <button
                      key={id}
                      type="button"
                      className={`studio-chip${workload === id ? " is-active" : ""}`}
                      onClick={() => setWorkload(id)}
                    >
                      {zh ? WORKLOADS[id].labelZh : WORKLOADS[id].labelEn}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-field-grid">
                <div className="studio-field">
                  <label htmlFor="cl-turns">{zh ? "单次 5h 会话提问轮数" : "Turns per 5-hour session"} <span>{turnsPerSession}</span></label>
                  <input id="cl-turns" type="range" className="studio-range" min={5} max={120} step={5} value={turnsPerSession} onChange={e => setTurnsPerSession(Number(e.target.value))} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cl-sessions">{zh ? "每天工作几个窗口" : "Active windows per day"} <span>{sessionsPerDay}</span></label>
                  <input id="cl-sessions" type="range" className="studio-range" min={1} max={4} step={1} value={sessionsPerDay} onChange={e => setSessionsPerDay(Number(e.target.value))} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cl-days">{zh ? "每周使用天数" : "Active days per week"} <span>{daysPerWeek}d</span></label>
                  <input id="cl-days" type="range" className="studio-range" min={1} max={7} step={1} value={daysPerWeek} onChange={e => setDaysPerWeek(Number(e.target.value))} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cl-opus">{zh ? "Opus 5.6 占比（其余 Sonnet 5.6）" : "Opus 5.6 share (rest Sonnet 5.6)"} <span>{opusSharePct}%</span></label>
                  <input id="cl-opus" type="range" className="studio-range" min={0} max={100} step={5} value={opusSharePct} onChange={e => setOpusSharePct(Number(e.target.value))} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cl-cache">{zh ? "API 提示词缓存命中率（估算）" : "API prompt cache hit rate"} <span>{cacheHitPct}%</span></label>
                  <input id="cl-cache" type="range" className="studio-range" min={0} max={90} step={5} value={cacheHitPct} onChange={e => setCacheHitPct(Number(e.target.value))} />
                </div>
                <div className="studio-field">
                  <label htmlFor="cl-start">
                    <span><Clock size={12} style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }} aria-hidden="true" />{zh ? "首条消息发送时间" : "First message start time"}</span>
                  </label>
                  <input id="cl-start" type="time" className="studio-input" value={sessionStart} onChange={e => setSessionStart(e.target.value)} />
                </div>
              </div>

              <div className="studio-callout">
                <strong>{PLANS[plan].name}：</strong> {zh ? PLANS[plan].noteZh : PLANS[plan].noteEn}
              </div>
            </div>
          </div>

          {/* Panel 02: Limit Forecast, Reset Planner & Plan Matrix */}
          <div className="studio-panel">
            <div className="studio-panel__header">
              <div className="studio-panel__title">
                <strong>{zh ? "限额压力、重置时间与方案对比" : "Limit forecast, reset clock & tier comparison"}</strong>
              </div>
              <span className="studio-meta-pill">
                {calc.recommended === "api_overflow"
                  ? (zh ? "超出个人订阅 → Ultra + API 按量扩容" : "Exceeds solo caps → Ultra + API overflow")
                  : (zh ? `建议档位：${PLANS[calc.recommended].name}` : `Best fit: ${PLANS[calc.recommended].name}`)}
              </span>
            </div>

            <div className="checker-output-body">
              <div className="studio-kpi-grid">
                <div className="studio-kpi-card">
                  <small>{zh ? "5 小时窗口估算占用" : "5-Hour Window Load"}</small>
                  <strong>{calc.selected.p.fiveHourMultiplier === null ? (zh ? "免限流" : "Removed*") : `${calc.selected.fiveHourPct}%`}</strong>
                  <span>{calc.selected.p.fiveHourMultiplier === null ? (zh ? "Ultra 已验证账号取消" : "Verified Ultra accounts") : `${zh ? "重置时刻" : "Resets"} ${calc.resetTime1}`}</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? "7 天每周上限占用" : "7-Day Weekly Cap"}</small>
                  <strong>{calc.selected.weeklyPct}%</strong>
                  <span>{zh ? `约 ${calc.monthlyTurns} 轮/月` : `~${calc.monthlyTurns} turns/mo`}</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? "等效 API 按量费用" : "Equiv. Direct API"}</small>
                  <strong>${calc.monthlyApiCostUsd}/mo</strong>
                  <span>{zh ? `按 ${cacheHitPct}% 缓存命中算` : `At ${cacheHitPct}% cache hit`}</span>
                </div>
                <div className="studio-kpi-card">
                  <small>{zh ? "今日滚动重置节奏" : "Rolling Reset Slots"}</small>
                  <strong>{calc.resetTime1}</strong>
                  <span>{zh ? `下个窗口 ${calc.resetTime2}` : `Next slot ${calc.resetTime2}`}</span>
                </div>
              </div>

              <div className="studio-table-wrap">
                <table className="studio-data-table">
                  <thead>
                    <tr>
                      <th>{zh ? "套餐" : "Tier"}</th>
                      <th>{zh ? "月费" : "Price"}</th>
                      <th>{zh ? "5h 窗口压力" : "5h Window"}</th>
                      <th>{zh ? "周上限压力" : "Weekly Cap"}</th>
                      <th>{zh ? "适配判断" : "Verdict"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calc.evals.map(({ id, p, fiveHourPct, weeklyPct, status }) => (
                      <tr key={id}>
                        <td><strong>{p.name}</strong></td>
                        <td>${p.monthlyUsd}/mo</td>
                        <td>{p.fiveHourMultiplier === null ? (zh ? "无 5h 限制*" : "No 5h cap*") : `${fiveHourPct}%`}</td>
                        <td>{weeklyPct}%</td>
                        <td>
                          <span className={`studio-fit-badge studio-fit-badge--${status}`}>
                            {status === "ok"
                              ? (zh ? "充裕" : "Comfortable")
                              : status === "tight"
                                ? (zh ? "接近上限" : "Near cap")
                                : (zh ? "大概率触顶" : "Likely capped")}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="studio-callout studio-callout--warn">
                <strong>{zh ? "透明口径声明：" : "How these estimates work:"}</strong>{" "}
                {zh
                  ? "Anthropic 动态计量实际消耗（受对话长度、附件大小、Claude Code 工具调用及高峰负载影响），未公开固定精确消息条数。以上百分比基于公开档位倍数（Pro 1x / Max 5x / Ultra 10x）与官方 API 价格（Opus 5.6 $4/$20、Sonnet 5.6 $2/$10）建模，供选档与排班规划参考。"
                  : "Anthropic adjusts limits based on message length, attachments, and peak demand rather than a fixed message count. These estimates use published plan multipliers (Pro 1x, Max 5x, Ultra 10x) and official Opus 5.6 ($4/$20) and Sonnet 5.6 ($2/$10) API prices to help you plan."}
              </div>
            </div>

            <div className="studio-panel__footer">
              <Link href={`/${lang}/compare/claude-max-vs-ultra`} style={{ textDecoration: "underline" }}>
                {zh ? "阅读 Claude Max vs Ultra 深度对比 →" : "Read Claude Max vs Ultra comparison →"}
              </Link>
              <Link href={`/${lang}/compare/opus-5-6-vs-sonnet-5-6`} style={{ textDecoration: "underline" }}>
                {zh ? "对比 Opus 5.6 vs Sonnet 5.6 →" : "Compare Opus 5.6 vs Sonnet 5.6 →"}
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
