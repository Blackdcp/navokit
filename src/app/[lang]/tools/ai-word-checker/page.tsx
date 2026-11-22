import type { Metadata } from "next";
import AiWordChecker from "@/components/AiWordChecker";
import { breadcrumbList, pageIdentity, safeJsonLd } from "@/lib/schema";
import { localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = zh
    ? "AI 腔调与高频套话检测器 — 免费去 Claude / ChatGPT AI 味 | NavoKit"
    : "AI Buzzword & Cliché Checker — Spot Claude & ChatGPT Overused Words | NavoKit";
  const description = zh
    ? "免费纯本地检测 Claude 和 ChatGPT 文案里的中英文“AI 味”套话（深入探讨、不可否认、Delve、Honest take 等），一键替换为人话并生成定制反套话系统提示词与 CLAUDE.md 配置。"
    : "Free browser-local tool that highlights Claude and ChatGPT overused words ('delve', 'honest take', 'load-bearing', 'tapestry', 'crucial'), suggests plain replacements, and generates a custom anti-buzzword system prompt or CLAUDE.md block.";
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
    : "To remove recognizable AI writing clichés from a Claude or ChatGPT draft without sending your text to a third-party server, paste your text above. NavoKit runs a deterministic browser-local scan against 70+ overused English and Chinese AI words ('delve', 'honest take', 'load-bearing', 'tapestry', 'crucial'), lets you replace each cliché in one click, and builds a tailored anti-buzzword system prompt or CLAUDE.md block.";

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
          { label: "Task", value: "Highlight and replace overused Claude & ChatGPT buzzwords and generate tailored anti-cliché prompts." },
          { label: "Method", value: "Transparent deterministic lexicon scan across 5 cliché categories—not a black-box probabilistic AI detector." },
          { label: "Outputs", value: "Cleaned plain-English draft, custom Claude Projects system prompt, and CLAUDE.md flavor-text rules." },
          { label: "Privacy", value: "100% browser-local execution. Drafts are never uploaded, logged, or stored on NavoKit servers." },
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
    limitations: zh
      ? [
          { title: "不是“AI 查重/学术抄袭检测器”", text: "本工具只做透明的套话词库匹配，用于提升行文质感，不能也不声称能以概率判定某篇文章是否由 AI 撰写。" },
          { title: "一键清理后仍建议通读一遍", text: "删除部分过渡词后，个别句子的标点或衔接可能需要手动微调一下语气。" },
        ]
      : [
          { title: "Not a probabilistic AI-plagiarism detector", text: "This tool flags specific overused words and stock metaphors to help you edit faster. It does not claim to prove whether a text was written by an AI." },
          { title: "Review after Auto-clean", text: "Removing filler transitions can occasionally leave a short clause that benefits from a quick human read-through." },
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
          { title: "What words does Claude overuse most often?", text: "Common Claude favorites include 'delve', 'honest take', 'load-bearing', 'tapestry', 'nuanced', 'crucial', 'robust', 'undeniably', and openers like 'Great question!' or 'You're absolutely right'." },
          { title: "How is this different from a probabilistic AI detector?", text: "Probabilistic AI detectors output opaque scores with high false-positive rates. This tool uses a transparent editorial lexicon to show exact overused clichés and plain-English edits." },
          { title: "How do I disable flavor text in Claude Code?", text: "Switch the prompt panel to the CLAUDE.md tab, click Copy prompt, and paste the Output Style block into your project or global CLAUDE.md file." },
          { title: "Is my unpublished draft sent to a server?", text: "No. Everything runs 100% locally in your browser with zero API calls and zero storage." },
        ],
    related: [
      {
        title: zh ? "Markdown 转图片" : "Markdown to Image",
        description: zh ? "把整理好的团队反套话提示词导出成 2x/3x 高清分享卡片。" : "Turn your custom anti-buzzword system prompt into a crisp 2x/3x PNG card.",
        href: `/${lang}/tools/markdown-to-image/claude-to-image`,
      },
      {
        title: zh ? "Mermaid 流程图转图片" : "Mermaid to Image",
        description: zh ? "把技术架构图和流程图在本地导出为 Figma 兼容 SVG 或 4x PNG。" : "Render Mermaid diagrams locally as Figma-ready SVG or up to 4x PNG.",
        href: `/${lang}/tools/mermaid-to-image`,
      },
    ],
    guide: {
      title: zh ? "Claude 高频“AI 味”禁用词清单（2026）" : "Claude Overused Words & Buzzwords List (2026)",
      description: zh ? "查看完整禁用词对照表与 Claude Projects / Claude Code 去废话实战指南。" : "See the complete buzzword replacement table and Claude Projects / Claude Code setup guide.",
      href: `/${lang}/blog/how-to-stop-claude-from-saying-ai-words`,
    },
  };

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        ...pageIdentity(pageUrl, lang),
        name: zh ? "AI 腔调与高频套话检测器" : "AI Buzzword & Cliché Checker",
        description: answerFirst,
      },
      {
        "@type": "WebApplication",
        name: zh ? "AI 味/套话检测器" : "AI Buzzword Checker",
        url: pageUrl,
        description: answerFirst,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faqs.map(({ title, text }) => ({
          "@type": "Question",
          name: title,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
      breadcrumbList([
        { name: "NavoKit", url: `${SITE_URL}/${lang}` },
        { name: zh ? "工具" : "Tools", url: `${SITE_URL}/${lang}/tools` },
        { name: zh ? "AI 味/套话检测器" : "AI Buzzword Checker", url: pageUrl },
      ]),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <AiWordChecker lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
