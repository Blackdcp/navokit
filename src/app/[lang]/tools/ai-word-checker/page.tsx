import type { Metadata } from "next";
import AiWordChecker from "@/components/AiWordChecker";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = zh
    ? "AI 腔调与高频套话检测器 — 免费去 Claude AI 味 | NavoKit"
    : "AI Buzzword & Claudisms Checker — Clean Claude Clichés | NavoKit";
  const description = zh
    ? "用 NavoKit 在浏览器本地检查 Claude 和 ChatGPT 草稿中的中英文套话。查看“深入探讨”“不可否认”和 delve 等高频表达的高亮位置，逐条选择替换建议，或根据本次命中词生成系统提示词与 CLAUDE.md 写作规则。"
    : "Free browser-local tool to spot Claudisms & Claude/ChatGPT overused words (delve, tapestry, honest take), clean drafts, and export CLAUDE.md prompts.";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, "/tools/ai-word-checker"),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}/tools/ai-word-checker`,
      type: "website",
      images: [
        {
          url: "/og/tool/ai-word-checker",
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
      images: ["/og/tool/ai-word-checker"],
    },
  };
}

export default async function AiWordCheckerPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/ai-word-checker`;

  const answerFirst = zh
    ? "想快速去掉 Claude 或 ChatGPT 写出来的“AI 腔调”？直接把中英文草稿粘贴到上方编辑器，工具会在浏览器本地即时标出所有高频套话（如深入探讨、老实说、不可否认、Delve、Honest take、Load-bearing 等），点击任意高亮词即可替换成自然人话，并可一键复制针对本篇命中词自动生成的 Claude Projects 系统提示词或 CLAUDE.md 配置。"
    : "Paste any Claude or ChatGPT draft above to spot and clean recognizable AI clichés right in your browser. NavoKit checks your writing against 77 overused English and Chinese buzzwords ('delve', 'honest take', 'load-bearing', 'tapestry', 'crucial'), replaces them in one click, and creates a custom System Prompt or CLAUDE.md rule block to keep future replies clean.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "三步把机械“AI 味”草稿改成自然人话。" : "Clean up recognizable AI clichés in three steps.",
    facts: zh
      ? [
          { label: "核心任务", value: "检测并替换 Claude / ChatGPT 高频中英文套话，自动生成反套话系统提示词。" },
          { label: "检测原理", value: "纯规则词库匹配（明确列出命中词与替换建议），非黑盒概率“AI 查重器”。" },
          { label: "额外输出", value: "一键复制清理后文案、定制 Claude Projects 提示词、以及 Claude Code 的 CLAUDE.md 规则。" },
          { label: "隐私保障", value: "100% 浏览器本地运行，你的未发布稿件或公司文档不会上传任何服务器。" },
        ]
      : [
          { label: "What it does", value: "Highlights overused Claude and ChatGPT buzzwords, suggests plain edits, and builds custom anti-cliché prompts." },
          { label: "How it works", value: "Checks your text against a transparent word list across 5 cliché categories, not a guessing AI detector." },
          { label: "Outputs", value: "Cleaned plain-English draft, custom Claude Projects prompt, and CLAUDE.md rules." },
          { label: "Privacy", value: "Runs 100% locally in your browser. Your drafts are never uploaded, logged, or stored." },
        ],
    steps: zh
      ? [
          { title: "粘贴中英文草稿", text: "粘贴 Claude、ChatGPT 回答或自己的博客/邮件初稿，右侧实时高亮所有高频套话。" },
          { title: "点击逐条或一键改写", text: "点任意红色高亮标签替换为平实表达，或点击「一键去 AI 味」（支持随时撤销）。" },
          { title: "复制定制反套话提示词", text: "把自动生成的系统提示词贴进 Claude Projects 或 CLAUDE.md，从源头杜绝套话。" },
        ]
      : [
          { title: "Paste your draft", text: "Drop in a Claude response, blog post, or LinkedIn draft—every overused buzzword highlights immediately." },
          { title: "Click to replace or auto-clean", text: "Click any highlighted phrase for a plain replacement, or use Auto-clean all with instant Undo." },
          { title: "Copy your custom prompt", text: "Copy the tailored System Prompt or CLAUDE.md block so future responses skip those exact clichés." },
        ],
    useCases: zh
      ? [
          { title: "公众号与技术博客终审", text: "发布前 10 秒扫掉“深入探讨、不可否认、至关重要、综上所述”等典型 AI 词。" },
          { title: "英文出海文案润色", text: "清掉 Delve、Tapestry、Honest take、Seamless 等一眼露馅的英文模型套话。" },
          { title: "Claude Code 去废话", text: "一键复制 CLAUDE.md 规则，关闭终端里的客套赞美与冗余总结。" },
          { title: "团队写作风格卡", text: "把定制提示词丢进 Markdown 转图片工具，做成团队写作规范卡片分享。" },
        ]
      : [
          { title: "Pre-publish blog & newsletter polish", text: "Catch 'delve', 'tapestry', 'nuanced', and 'in conclusion' before hitting publish." },
          { title: "B2B LinkedIn & X editing", text: "Strip inflated adjectives ('crucial', 'seamless', 'robust') and replace them with real facts." },
          { title: "Claude Code flavor-text cleanup", text: "Generate a crisp CLAUDE.md Output Style block to stop cheerleading openers." },
          { title: "Team prompt standards", text: "Pair with Markdown to Image to share your team's anti-buzzword rules visually." },
        ],
    examples: [
      {
        title: zh ? "典型 Claude 草稿 → 一键替换自然人话" : "Typical Claude Draft → Plain Human Rewrite",
        inputLabel: zh ? "清理前（命中 6 处 AI 味套话）" : "Before (6 flagged Claudisms)",
        input: zh
          ? "老实说，不可否认这是一次至关重要的范式转移。让我们深入探讨如何无缝衔接这一极具韧性的工作流。"
          : "Here's my honest take: let's delve into the nuanced tapestry of this crucial, load-bearing workflow.",
        outputLabel: zh ? "清理后（0 处套话）" : "After (0 buzzwords)",
        output: zh
          ? "这是一次关键变化。下面直接拆解如何把这套稳定的工作流接进现有流程。"
          : "Here is how this core workflow actually operates in practice.",
        note: zh ? "提示：如同时怀疑存在零宽空格或 Markdown 星号，可配合站内「AI 隐形字符与 Markdown 净化器」先清理再检测。" : "Tip: Strip hidden Unicode spaces or raw Markdown first with our companion AI Text & Watermark Cleaner.",
      },
    ],
    limitations: zh
      ? [
          { title: "不是“AI 查重/学术抄袭检测器”", text: "本工具只做透明的套话词库匹配，用于提升行文质感，不能也不声称能以概率判定某篇文章是否由 AI 撰写。" },
          { title: "一键清理后仍建议通读一遍", text: "删除部分过渡词后，个别句子的标点或衔接可能需要手动微调一下语气。" },
        ]
      : [
          { title: "Not an AI plagiarism detector", text: "This tool flags specific overused words and stock phrases to help you edit faster. It does not guess or score whether a piece was written by AI." },
          { title: "Give it a quick read after Auto-clean", text: "Removing filler phrases can sometimes leave a sentence slightly abrupt, so a fast human read-through always helps." },
        ],
    privacy: zh
      ? "所有文本扫描、替换与提示词生成均在你的浏览器本地内存完成，NavoKit 不会向后端发送或保存你输入的任何文字。"
      : "All lexical scanning, replacements, and prompt generation run locally in your browser. NavoKit never transmits or stores your draft.",
    faqs: zh
      ? [
          { title: "Claude 最常滥用的词有哪些？", text: "英文最常见的是 delve、honest take、load-bearing、tapestry、crucial、nuanced、undeniably、it's important to note；中文最常见的是深入探讨、老实说、不可否认、至关重要、值得注意、综上所述等。" },
          { title: "这个工具和传统“AI 内容检测器”有什么区别？", text: "传统 AI 检测器只给一个黑盒百分比且误报率极高；本工具采用完全透明的高频套话词库，直接告诉你具体哪几个词读起来像 AI、为什么别扭、以及怎么改成自然人话。" },
          { title: "怎么让 Claude Code 不再输出“好问题！”等废话？", text: "切换到右下角的「CLAUDE.md」标签，一键复制规则并粘贴到你项目根目录的 CLAUDE.md 文件即可。" },
          { title: "粘贴未发布文章进去安全吗？", text: "完全安全。工具纯前端运行，断网也能正常工作，文本绝不离开你的浏览器。" },
        ]
      : [
          { title: "What are 'Claudisms' and what words does Claude overuse?", text: "Claudisms are recognizable Claude sayings and clichés—such as 'delve', 'honest take', 'load-bearing', 'tapestry', 'nuanced', 'crucial', 'robust', 'undeniably', and cheerleading openers like 'Great question!' or 'You're absolutely right'." },
          { title: "How is this different from a standard AI detector?", text: "Standard AI detectors return opaque percentage scores with high false-positive rates. This tool uses an open word list to show exact overused clichés and plain-English replacements." },
          { title: "How do I disable flavor text in Claude Code?", text: "Switch the prompt panel to the CLAUDE.md tab, click Copy prompt, and paste the Output Style block into your project or global CLAUDE.md file." },
          { title: "Is my unpublished draft sent to a server?", text: "No. Everything runs 100% locally in your browser with zero API calls and zero storage." },
        ],
    related: [
      {
        title: zh ? "AI 隐形字符与 Markdown 净化器" : "AI Watermark & Markdown Cleaner",
        description: zh ? "本地 X 光透视零宽空格、异常空格、破折号（—）并一键去 Markdown 格式。" : "X-ray hidden Unicode characters, strip Markdown syntax, and replace em-dashes locally.",
        href: `/${lang}/tools/ai-text-cleaner`,
      },
      {
        title: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
        description: zh ? "一次配置同步导出 CLAUDE.md、AGENTS.md 与 .cursorrules，内置反 AI 废话规则。" : "Export synchronized CLAUDE.md, AGENTS.md, and .cursorrules with anti-cliché rules.",
        href: `/${lang}/tools/claude-md-generator`,
      },
      {
        title: zh ? "Markdown 转图片" : "Markdown to Image",
        description: zh ? "把整理好的团队反套话提示词导出成 2x/3x 高清分享卡片。" : "Turn your custom anti-buzzword system prompt into a crisp 2x/3x PNG card.",
        href: `/${lang}/tools/markdown-to-image/claude-to-image`,
      },
    ],
    guide: {
      title: zh ? "Claude 高频“AI 味”禁用词清单（2026）" : "Claude Overused Words & Buzzwords List (2026)",
      description: zh ? "查看完整禁用词对照表与 Claude Projects / Claude Code 去废话实战指南。" : "See the complete buzzword replacement table and Claude Projects / Claude Code setup guide.",
      href: `/${lang}/blog/how-to-stop-claude-from-saying-ai-words`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "AI 腔调与高频套话检测器" : "AI Buzzword & Cliché Checker",
    appName: zh ? "AI 味/套话检测器" : "AI Buzzword Checker",
    description: answerFirst,
    applicationCategory: "UtilitiesApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "AI 味/套话检测器" : "AI Buzzword Checker", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <AiWordChecker lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
