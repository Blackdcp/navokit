import type { Metadata } from "next";
import ClaudeMdGenerator from "@/components/ClaudeMdGenerator";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "CLAUDE.md & AGENTS.md 生成器 — 一键导出编程 Agent 规范"
      : "CLAUDE.md & AGENTS.md Generator — Plus .cursorrules",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "免费浏览器本地 AI 编程 Agent 配置生成器：填一次项目技术栈、构建测试命令与禁区路径，同步导出 CLAUDE.md、AGENTS.md 与 .cursorrules，并可选一键注入反 AI 客套与废话规则，绝不上传仓库结构。"
      : "Build matching CLAUDE.md, AGENTS.md, and .cursorrules project files in seconds right in your browser. Includes test commands, safe path limits, and no-filler rules.",
    158,
  );
  const path = "/tools/claude-md-generator";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/claude-md-generator", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/claude-md-generator"],
    },
  };
}

export default async function ClaudeMdGeneratorPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/claude-md-generator`;

  const answerFirst = zh
    ? "现代研发团队常同时使用 Claude Code（读取 CLAUDE.md）、OpenAI Codex / 多代理工具（读取 AGENTS.md）与 Cursor（读取 .cursorrules）。不用维护三份互相冲突的手工文档——在上方配置一次项目技术栈、构建/测试命令与禁区路径，即可在本地同步生成格式克制、低 Token 消耗的三端指令文件，并一键注入反 AI 废话与严格自测纪律。"
    : "Many engineering teams use Claude Code (CLAUDE.md), OpenAI Codex and open agents (AGENTS.md), and Cursor (.cursorrules) side by side. Fill in your stack, lint/test/build commands, and off-limits folders once above to export matching, concise files for all three. Everything builds locally in your browser, with optional rules to stop AI filler.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "一次填写，同步生成三端 AI 编程代理规范文件。" : "Configure once, export CLAUDE.md, AGENTS.md, and .cursorrules together.",
    facts: zh
      ? [
          { label: "核心任务", value: "生成高信噪比、低上下文占用的 CLAUDE.md、AGENTS.md 与 .cursorrules。" },
          { label: "内置预设", value: "支持 Next.js + TypeScript、Python + FastAPI、Go 与 Rust Cargo 一键模板。" },
          { label: "独家纪律块", value: "内置最小 Diff 约束、禁止打印 .env 密钥、提交前强制跑测试以及反 AI 废话规则。" },
          { label: "隐私保障", value: "纯浏览器本地拼装，私有仓库架构说明与命令绝不上传服务器。" },
        ]
      : [
          { label: "What it does", value: "Generates short, clear CLAUDE.md, AGENTS.md, and .cursorrules files from one form." },
          { label: "Starter presets", value: "One-click defaults for Next.js + TypeScript, Python + FastAPI, Go, and Rust." },
          { label: "Built-in guardrails", value: "Small focused diffs, required test runs, no printing secrets, and direct no-filler replies." },
          { label: "Privacy", value: "Runs 100% locally in your browser. Your project setup and file paths stay private." },
        ],
    steps: zh
      ? [
          { title: "选择技术栈预设", text: "点击上方 Next.js、Python、Go 或 Rust 预设快速填充常见命令与架构约定。" },
          { title: "微调命令与禁区路径", text: "填好真实的 lint / test / build 命令以及绝不允许 AI 改动的路径（如生产迁移脚本）。" },
          { title: "切换标签复制或下载", text: "分别下载 CLAUDE.md、AGENTS.md 与 .cursorrules 放进项目根目录即可生效。" },
        ]
      : [
          { title: "Pick a starter preset", text: "Choose Next.js, Python FastAPI, Go, or Rust to pre-fill common commands and conventions." },
          { title: "Add your real commands & limits", text: "Enter your exact lint, test, and build scripts plus any folders agents must not touch." },
          { title: "Copy or download all three", text: "Switch between CLAUDE.md, AGENTS.md, and .cursorrules tabs and save them to your repo root." },
        ],
    useCases: zh
      ? [
          { title: "Claude Code + Codex 双引擎协作", text: "保持 CLAUDE.md 与 AGENTS.md 架构规则和验证命令完全同步，避免两套代理打架。" },
          { title: "压低长对话系统指令 Token", text: "拒绝动辄几千字的模板水文，只留真正决定代码质量的命令、架构边界和验收清单。" },
          { title: "关闭 AI 终端客套废话", text: "勾选反 AI 废话规则，让编程 Agent 直接输出改了哪些文件与测试结果。" },
          { title: "新仓库 30 秒冷启动", text: "新建开源或内部项目时快速落盘标准化协作规范。" },
        ]
      : [
          { title: "Multi-agent repos", text: "Keep CLAUDE.md, AGENTS.md, and .cursorrules in sync so Claude Code, Codex, and Cursor all run the same checks." },
          { title: "Short, easy-to-follow rules", text: "Skip bloated templates. Keep only the exact commands and rules that actually guide good code." },
          { title: "Stop terminal filler", text: "Turn on No-Filler rules so agents skip 'Great question!' and report what changed and what passed." },
          { title: "30-second new repo setup", text: "Create clean coding-agent rules whenever you start a new app, API, or package." },
        ],
    examples: [
      {
        title: zh ? "Next.js 仓库配置 → 同步生成 CLAUDE.md 与 AGENTS.md" : "Next.js Project Setup → Matching CLAUDE.md & AGENTS.md",
        inputLabel: zh ? "表单关键字段" : "Profile settings",
        input: "Stack: Next.js 16 + TypeScript 5\nLint: npm run lint\nBuild: npm run build\nGuardrails: Small diffs + No filler + Protect .env",
        outputLabel: zh ? "导出文件结构" : "Generated file sections",
        output: "1. Project Overview & Stack\n2. Exact Setup, Lint, Test & Build Commands\n3. Architecture & Coding Rules\n4. Restricted Paths & No-Filler Output Style",
      },
    ],
    limitations: zh
      ? [
          { title: "保持文件简短更有效", text: "实测显示超过 300 行的巨型 CLAUDE.md 反而会让模型遗漏关键规则；建议将根目录规范控制在 60–120 行以内，模块专属规则放到子目录。" },
        ]
      : [
          { title: "Shorter files work better", text: "Keep your root CLAUDE.md and AGENTS.md around 50 to 120 lines. Put deep module notes in separate docs so agents reliably follow top-level rules." },
        ],
    privacy: zh
      ? "配置文件完全在你的浏览器本地内存中拼接生成，NavoKit 不会收集、上传或存储你填写的任何仓库信息。"
      : "Every config file builds locally inside your browser. NavoKit never collects or stores your project details.",
    faqs: zh
      ? [
          { title: "CLAUDE.md 和 AGENTS.md 有什么区别，需要两个都放吗？", text: "CLAUDE.md 是 Anthropic Claude Code 默认自动读取的规范文件；AGENTS.md 是 OpenAI Codex 与越来越多开源编程代理遵循的跨平台开放规范（agents.md）。如果团队同时使用多种 AI 编程工具，建议两个文件保持同步，或在 CLAUDE.md 里引用 AGENTS.md。" },
          { title: "写 CLAUDE.md / AGENTS.md 最容易踩的坑是什么？", text: "最常见的坑是写满空洞的“请写出优雅高质量代码”，却没写具体的 lint、测试、构建命令和禁止触碰的目录。明确的可执行命令和反面边界最能减少返工。" },
          { title: "怎么让 Claude Code 少说废话、直接给改动结果？", text: "勾选「注入反 AI 客套/废话纪律」即可自动写入 Output Style 约束，也可以结合站内「AI 味/套话检测器」自定义禁用词列表。" },
          { title: "生成私有项目配置安全吗？", text: "完全安全，纯前端无联网请求。" },
        ]
      : [
          { title: "What is the difference between CLAUDE.md and AGENTS.md?", text: "Claude Code reads CLAUDE.md automatically, while OpenAI Codex and many open coding agents read AGENTS.md. Keeping both in sync ensures every tool follows the same commands and rules." },
          { title: "What makes a CLAUDE.md or AGENTS.md file actually useful?", text: "Real runnable commands (lint, test, build), concrete architecture notes, and clear off-limits folders work much better than vague advice like 'write clean code'." },
          { title: "Can I use this with Cursor or GitHub Copilot too?", text: "Yes. Switch to the .cursorrules tab for Cursor, or copy the AGENTS.md output into .github/copilot-instructions.md for Copilot." },
          { title: "Are my repository details uploaded anywhere?", text: "No. Everything runs 100% locally in your browser." },
        ],
    related: [
      {
        title: zh ? "AI 味/套话检测器" : "AI Buzzword & Cliché Checker",
        description: zh ? "扫描草稿里的 77 条 Claude / ChatGPT 高频套话并一键改写。" : "Detect and replace 77 overused Claude & ChatGPT buzzwords locally.",
        href: `/${lang}/tools/ai-word-checker`,
      },
      {
        title: zh ? "Claude 限额与套餐计算器" : "Claude Weekly Limit & Plan Calculator",
        description: zh ? "规划 5 小时窗口与周限额，对比 Pro、Max 与 Ultra 档位。" : "Estimate 5-hour rolling and weekly limits across Pro, Max, and Ultra.",
        href: `/${lang}/tools/claude-limit-calculator`,
      },
      {
        title: zh ? "JSON 转 TOON 省 Token 转换器" : "JSON to TOON Converter",
        description: zh ? "把喂给 Agent 的 JSON 结构压成省 Token 的 TOON 格式。" : "Cut LLM context token usage by encoding structured JSON as TOON.",
        href: `/${lang}/tools/json-to-toon`,
      },
    ],
    guide: {
      title: zh ? "Claude 高频“AI 味”禁用词清单（2026）" : "Claude Overused Words & Buzzwords List (2026)",
      description: zh ? "配合 CLAUDE.md 规则从源头杜绝 Claude 腔调与模板废话。" : "Pair CLAUDE.md rules with our complete anti-cliché replacement table.",
      href: `/${lang}/blog/how-to-stop-claude-from-saying-ai-words`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
    appName: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
    description: answerFirst,
    applicationCategory: "DeveloperApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <ClaudeMdGenerator lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
