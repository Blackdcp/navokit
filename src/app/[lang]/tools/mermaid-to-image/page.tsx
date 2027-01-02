import type { Metadata } from "next";
import MermaidExporter from "@/components/MermaidExporter";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = zh
    ? "Mermaid 流程图转 4x 高清 PNG / Figma 矢量 SVG | NavoKit"
    : "Mermaid to PNG & SVG — 4x HD & Figma-Safe Local Studio | NavoKit";
  const description = zh
    ? "免费在浏览器本地将 Mermaid 流程图、时序图、架构图、状态机、ER 图与甘特图转为 2x–4x 透明底 PNG 与原生 Figma 兼容 SVG（不丢字），内置 4 套主题，免登录、零上传、无水印，适合技术文档与汇报。"
    : "Turn Mermaid flowcharts, sequence, state, ER, and Gantt diagrams into 2x–4x transparent PNGs or Figma-safe SVGs right in your browser. Free and zero uploads.";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, "/tools/mermaid-to-image"),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}/tools/mermaid-to-image`,
      type: "website",
      images: [
        {
          url: "/og/tool/mermaid-to-image",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/mermaid-to-image"],
    },
  };
}

export default async function MermaidToImagePage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/mermaid-to-image`;

  const answerFirst = zh
    ? "想把 ChatGPT、Claude 或技术文档里生成的 Mermaid 代码直接变成能放进 Figma、Keynote 或汇报 PPT 的高清图？粘贴代码即可在浏览器本地渲染为纯原生矢量 SVG（彻底避免 foreignObject 乱码），支持纸白/暖米/午夜/森绿 4 套主题、透明底导出、最高 4x 超清 PNG，以及一键复制 PNG 或 SVG 源码。"
    : "Paste any Mermaid diagram from ChatGPT, Claude, or your docs to turn it into a sharp image for Figma, Keynote, or slides. NavoKit renders pure SVG text right in your browser (so labels never disappear in Figma), with 4 themes, transparent PNGs up to 4x, and one-click Copy PNG or Copy SVG.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "从 Mermaid 文本到 Figma / PPT 级高清架构图。" : "From Mermaid syntax to slide- and Figma-ready diagrams.",
    facts: zh
      ? [
          { label: "核心任务", value: "将 Mermaid 文本语法渲染为纯原生矢量 SVG 或最高 4x 超清 PNG。" },
          { label: "支持图表", value: "架构图（含 Subgraph）、流程图、时序图、状态机、ER 图与甘特图。" },
          { label: "导出方式", value: "一键复制 PNG / SVG 源码、透明底 2x–4x PNG、以及 Figma 兼容矢量 SVG。" },
          { label: "隐私与安全", value: "纯浏览器本地渲染（strict 安全模式），私有系统架构图绝不上传服务器。" },
        ]
      : [
          { label: "What it does", value: "Turns Mermaid code into Figma-ready vector SVGs or 2x–4x sharp PNGs in your browser." },
          { label: "Supported diagrams", value: "Architecture with subgraphs, flowcharts, sequence diagrams, state machines, ER models, and Gantt charts." },
          { label: "Export options", value: "One-click Copy PNG, Copy SVG, transparent or themed 2x/3x/4x PNG, and clean vector SVG." },
          { label: "Privacy", value: "Runs 100% locally in strict security mode. Internal architecture diagrams never leave your device." },
        ],
    steps: zh
      ? [
          { title: "粘贴或选择图表模板", text: "从 ChatGPT / Claude / 文档复制 Mermaid 代码，或直接点击架构图、流程图、时序图、状态机、ER 图与甘特图模板。" },
          { title: "调整主题、透明底与 2x–4x 倍率", text: "右侧实时预览原生 SVG，可切换纸白/暖米/午夜/森绿 4 套主题、透明底开关与最高 4x 超清 PNG。" },
          { title: "一键复制或导出 Figma SVG", text: "点击「复制 PNG」直接粘进飞书/Slack/PPT，或复制/下载纯原生 `<text>` 矢量 SVG 直接拖进 Figma（不丢字）。" },
        ]
      : [
          { title: "Paste code or pick a template", text: "Paste Mermaid from ChatGPT, Claude, or docs, or start from Architecture, Flowchart, Sequence, State, ER, or Gantt presets." },
          { title: "Pick theme, transparency & 2x–4x scale", text: "Choose from 4 color themes, turn on a transparent background, and pick 2x, 3x, or 4x PNG resolution." },
          { title: "Copy PNG or Figma-ready SVG", text: "Copy a sharp PNG straight to Slack or slides, or download a native SVG that pastes into Figma with all labels intact." },
        ],
    useCases: zh
      ? [
          { title: "导出 AI 生成的流程图与时序图", text: "把 ChatGPT / Claude 输出的 Mermaid 流程图与时序图瞬间转成能贴进文档和汇报的 4x 高清图。" },
          { title: "解决 Figma 导入 Mermaid SVG 丢字（#6915）", text: "默认关闭 htmlLabels，导出纯原生 SVG 文本而非 foreignObject，拖进 Figma 文字完整可编辑。" },
          { title: "技术方案、RFC 与 GitHub README", text: "提供透明底 PNG 与矢量 SVG，轻松融入 Notion、Confluence、Keynote 或开源文档。" },
          { title: "零水印无限次免费导出", text: "无需登录、无 1x 低清限制、无每日次数上限，保密架构图完全留在本地浏览器。" },
        ]
      : [
          { title: "Export AI flowcharts & sequence diagrams", text: "Turn Mermaid blocks from ChatGPT or Claude into crisp 2x–4x transparent PNGs in one click." },
          { title: "Fix blank text in Figma (Issue #6915)", text: "Renders pure native SVG <text> (htmlLabels: false) instead of <foreignObject>, so labels stay intact in Figma." },
          { title: "RFCs, Keynote slides & GitHub READMEs", text: "Download transparent PNGs or lossless SVGs that stay sharp at any slide or retina zoom level." },
          { title: "No 1x paywall, no watermark", text: "Get full 2x–4x resolution and native SVG locally with zero sign-up and zero uploads." },
        ],
    examples: [
      {
        title: zh ? "Flowchart 流程图 → 原生 Figma 兼容 SVG + 4x 透明 PNG" : "Flowchart Syntax → Figma-Safe Native SVG + 4x Transparent PNG",
        inputLabel: zh ? "Mermaid 流程图源码" : "Mermaid Flowchart Source",
        input: "flowchart LR\n  A[\"ChatGPT / Claude\"] --> B[\"NavoKit Local Studio\"]\n  B -->|Native text| C[\"Figma SVG (No #6915 Bug)\"]\n  B -->|2x–4x| D[\"Transparent HD PNG\"]",
        outputLabel: zh ? "导出实测结果" : "Verified Export Output",
        output: zh
          ? "• 矢量 SVG：使用纯原生 SVG <text> 标签（关闭 foreignObject），直接粘进 Figma 节点文字 100% 保留可编辑\n• 高清 PNG：支持 2x / 3x / 4x 像素倍率与透明底开关，无模糊锯齿\n• 覆盖类型：在同一工作台直接切换架构图、流程图、时序图、状态机、ER 图与甘特图"
          : "• Vector SVG: Uses pure native SVG <text> nodes (no <foreignObject>), so pasting into Figma keeps every label editable\n• Ultra-HD PNG: 2x, 3x, and 4x Retina scaling with optional transparent background\n• All diagram types in one studio: Architecture, Flowchart, Sequence, State, ER Model, and Gantt",
        note: zh ? "遇到过 Mermaid 导进 Figma 节点变空白？点击下方排错指南了解 GitHub #6915 根因。" : "Hit blank boxes when importing Mermaid SVGs into Figma? Read our GitHub #6915 breakdown below.",
      },
    ],
    limitations: zh
      ? [
          { title: "超大型复杂图", text: "节点极多（如上百个节点）的图表建议优先导出 SVG 矢量图，缩放更清晰。" },
          { title: "严格安全模式", text: "为防 XSS，工具启用了 Mermaid strict 模式，节点内的原生 HTML 点击脚本不会被执行。" },
        ]
      : [
          { title: "Very large graphs", text: "For diagrams with dozens of nodes, download vector SVG so labels remain sharp at any zoom level." },
          { title: "Strict security mode", text: "Interactive click callbacks and raw HTML tags inside nodes are disabled for browser safety." },
        ],
    privacy: zh
      ? "所有 Mermaid 语法解析、SVG 渲染与 PNG 导出均在你的浏览器本地执行，NavoKit 不会上传、存储或记录你的图表代码。"
      : "All Mermaid parsing, SVG rendering, and PNG conversion run locally inside your browser. NavoKit never uploads or stores your diagram source.",
    faqs: zh
      ? [
          { title: "Mermaid 转 PNG 支持透明底和 4x 超清吗？", text: "支持。在预览区工具栏勾选「透明底」并选择 2x / 3x / 4x 清晰度，即可一键复制或下载高清 PNG，完全免费免登录。" },
          { title: "为什么其他工具导出的 Mermaid SVG 拖进 Figma 文字会消失？", text: "因为 Mermaid 默认使用 HTML foreignObject 包裹节点标签，而 Figma 长期不支持解析 SVG 内的 foreignObject（GitHub Issue #6915）。NavoKit 默认以纯原生 SVG <text> 渲染，导出或复制 SVG 后直接粘进 Figma 不会丢字。" },
          { title: "公司内部架构图用这个工具安全吗？", text: "安全。解析和绘图全部在你的本机浏览器（strict 安全模式）完成，图表源码绝不离开你的设备。" },
          { title: "为什么提示 Mermaid 语法错误？", text: "常见原因是节点文字包含未加引号的括号、冒号或特殊符号。用英文双引号将节点文案包起来（例如 A[\"步骤 (1)\"]）通常即可解决。" },
        ]
      : [
          { title: "Does it support transparent backgrounds and 2x–4x high-DPI PNG?", text: "Yes. Toggle Transparent in the preview toolbar and select 2x, 3x, or 4x resolution to copy or download crisp PNGs for free without sign-up." },
          { title: "Why do Mermaid SVGs lose text in Figma, and how does NavoKit fix it?", text: "Mermaid defaults to HTML <foreignObject> labels, which Figma strips on import (GitHub Issue #6915). NavoKit renders pure native SVG <text> (htmlLabels: false), so labels import cleanly into Figma and Keynote." },
          { title: "Is it safe for confidential architecture diagrams?", text: "Yes. Rendering happens 100% locally in your browser in strict security mode; your Mermaid code is never sent to NavoKit servers." },
          { title: "How do I fix a Mermaid syntax error?", text: "Most syntax errors come from unquoted special characters like parentheses or colons inside node labels. Wrap labels in double quotes—for example, A[\"Step (1)\"]." },
        ],
    related: [
      {
        title: zh ? "ChatGPT / DeepSeek 公式转 Word (.docx)" : "ChatGPT & DeepSeek to Word (.docx)",
        description: zh ? "把技术报告里的 LaTeX 公式和表格一键导成原生可编辑 Word 文档。" : "Export technical AI reports with native Word OMML equations and bordered tables.",
        href: `/${lang}/tools/chatgpt-to-word`,
      },
      {
        title: zh ? "Markdown 转图片" : "Markdown to Image",
        description: zh ? "把 Markdown 笔记、ChatGPT 回答和表格转成高清 PNG 卡片。" : "Turn Markdown notes, ChatGPT answers, and tables into clean PNG cards.",
        href: `/${lang}/tools/markdown-to-image`,
      },
      {
        title: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
        description: zh ? "为你的代码仓库生成统一、清晰的编程 Agent 规范文件。" : "Generate synchronized coding-agent rules for Claude Code, Codex, and Cursor.",
        href: `/${lang}/tools/claude-md-generator`,
      },
    ],
    guide: {
      title: zh ? "为什么 Mermaid SVG 拖进 Figma 文字会消失（GitHub #6915 彻底修复）" : "Why Mermaid SVG Text Disappears in Figma (GitHub Issue #6915 Fix)",
      description: zh ? "彻底搞懂 foreignObject 丢字根因，以及导出纯原生可编辑矢量图的最快方案。" : "Learn why <foreignObject> breaks Figma imports and how to export editable native SVG diagrams.",
      href: `/${lang}/blog/why-mermaid-svg-text-disappears-in-figma`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "Mermaid 流程图转高清 PNG / SVG" : "Mermaid to PNG & SVG Converter",
    appName: zh ? "Mermaid 转图片" : "Mermaid to Image",
    description: answerFirst,
    applicationCategory: "DeveloperApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "Mermaid 转图片" : "Mermaid to Image", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <MermaidExporter lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
