import type { Metadata } from "next";
import AiTextCleaner from "@/components/AiTextCleaner";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "AI 隐形字符、水印透视与去除 Markdown 格式工具"
      : "AI Watermark Remover, Invisible Unicode & Markdown Cleaner",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "纯浏览器本地 X 光透视并清除 ChatGPT、DeepSeek 与 Claude 文本中的零宽 Unicode 隐形字符（U+200B、U+00A0）、异常空格、破折号（—）与 Markdown 格式符号，零上传并诚实区分字符级与统计词频水印。"
      : "Spot and remove hidden zero-width Unicode characters (U+200B, U+00A0), strip Markdown formatting, and replace AI em-dashes locally in your browser. Zero uploads.",
    158,
  );
  const path = "/tools/ai-text-cleaner";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/ai-text-cleaner", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/ai-text-cleaner"],
    },
  };
}

export default async function AiTextCleanerPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/ai-text-cleaner`;

  const answerFirst = zh
    ? "从 ChatGPT、Claude 或网页复制文本到文档、代码库或投稿后台时，常会带入肉眼不可见的零宽空格（U+200B）、不换行空格（U+00A0）、窄空格（U+202F）、多余的 Markdown 星号/井号与密集破折号（—）。粘贴到上方即可在本地精确透视每一个 Unicode 码位并一键输出干净文本；同时我们如实说明：删字符工具只能清除隐形 Unicode 字符，不能也不应声称能去除 Claude 或 SynthID 的统计词频水印。"
    : "Text copied from ChatGPT, Claude, or web pages often carries hidden Unicode characters (such as U+200B zero-width spaces and U+00A0 non-breaking spaces), raw Markdown symbols, and heavy em-dashes (—). Paste your text above to reveal exact Unicode code points and clean the formatting right in your browser. We also keep the limits clear: character cleaners remove invisible symbols, not statistical watermarks like Claude's text watermark.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "先 X 光透视每一个隐藏码位，再按需一键净化。" : "See every hidden character first, then clean your text in one click.",
    facts: zh
      ? [
          { label: "隐形字符检测", value: "精准检出 U+200B–U+200F、U+2060、U+FEFF BOM、U+00AD 软连字符、U+00A0 与 U+202F。" },
          { label: "去 Markdown", value: "剥离 # 标题、**加粗**、*斜体*、`代码`、链接语法与表格竖线，同时保留清晰段落结构。" },
          { label: "诚实边界", value: "明确区分「剪贴板隐藏 Unicode 字符」与「Claude/SynthID 统计词频水印」，绝不夸大承诺。" },
          { label: "隐私安全", value: "100% 浏览器本地运行，零 API 调用、零上传、断网可用。" },
        ]
      : [
          { label: "Unicode X-Ray", value: "Finds U+200B–U+200F, U+2060, U+FEFF BOM, U+00AD soft hyphens, U+00A0 NBSP, and U+202F." },
          { label: "Remove Markdown", value: "Strips #, **bold**, *italic*, code fences, links, and table pipes while keeping clean paragraphs." },
          { label: "Honest scope", value: "Clearly explains the difference between hidden Unicode symbols and statistical AI watermarks." },
          { label: "Privacy", value: "Runs 100% inside your browser. Unpublished drafts never leave your device." },
        ],
    steps: zh
      ? [
          { title: "粘贴 AI 或富文本内容", text: "将 ChatGPT、Claude、网页或 PDF 复制的文本粘贴到左侧，上方实时显示检出数量。" },
          { title: "在 X 光视图核验码位", text: "右侧直接标注出每个隐藏字符的精确 Unicode 码位（如 ZWSP U+200B）及出现次数。" },
          { title: "切换净化视图并复制", text: "自由勾选去隐形符、去 Markdown 格式或替换破折号，一键复制干净纯文本。" },
        ]
      : [
          { title: "Paste your text", text: "Drop in text from ChatGPT, Claude, Notion, or any webpage. Every hidden character is counted right away." },
          { title: "Inspect exact code points", text: "Check each flagged character in X-Ray view (such as ZWSP U+200B or NBSP U+00A0) and see how often it appears." },
          { title: "Copy clean plain text", text: "Pick the cleanup options you need—hidden characters, Markdown removal, or em-dashes—and copy the clean result." },
        ],
    useCases: zh
      ? [
          { title: "清理 AI 复制带来的排版与字数异常", text: "解决粘进 CMS、邮件或代码 diff 时莫名报错、断行异常或字数统计虚高的问题。" },
          { title: "一键去除 Markdown 星号与井号", text: "把 ChatGPT / Claude 回复直接变成可发邮件、微信、工单或表单的清爽纯文本。" },
          { title: "批量替换高频 AI 破折号（—）", text: "将中文或英文草稿中过密的 Em-dash 破折号快速替换为自然逗号或短横线。" },
          { title: "串联 AI 味套话检测", text: "清完格式后一键跳转到站内 AI 味检测器，彻底打磨自然人话。" },
        ]
      : [
          { title: "Fix broken pastes & code diffs", text: "Remove hidden zero-width characters and odd spaces that break code diffs, CSV imports, and form fields." },
          { title: "Remove Markdown formatting fast", text: "Turn ChatGPT or Claude replies into clean plain text for email, Slack, Jira, or web forms." },
          { title: "Clean up repetitive em-dashes (—)", text: "Replace stacked em-dashes and curly quotes with normal punctuation." },
          { title: "Pair with AI Buzzword Checker", text: "Clean formatting first, then run our 77-word buzzword checker to make drafts sound natural." },
        ],
    examples: [
      {
        title: zh ? "剪贴板隐藏字符 + Markdown 符号 → 干净纯文本" : "Hidden Unicode + Markdown Syntax → Clean Plain Text",
        inputLabel: zh ? "原始复制文本" : "Raw pasted text",
        input: "## Summary\\u200B\nHere is the **cleaned\\u00A0brief** — ready for “review”.",
        outputLabel: zh ? "X 光检出 + 净化结果" : "X-Ray findings + Cleaned output",
        output: zh
          ? "检出：U+200B (Zero-Width Space ×1)、U+00A0 (NBSP ×1)、U+2014 (Em Dash ×1)、U+201C/201D (弯引号 ×2)\n输出：Summary\nHere is the cleaned brief, ready for \"review\"."
          : "Detected: U+200B (ZWSP ×1), U+00A0 (NBSP ×1), U+2014 (Em Dash ×1), U+201C/201D (Smart Quotes ×2)\nCleaned: Summary\nHere is the cleaned brief, ready for \"review\".",
      },
    ],
    limitations: zh
      ? [
          { title: "无法去除统计词频水印（如 Claude 官方水印 / SynthID）", text: "根据 Anthropic 公开技术说明，现代模型文本水印通过采样阶段微调词元分布实现，不存在可删除的隐藏字符；本工具如实告知边界，绝不编造“100% 绕过检测”的虚假承诺。" },
        ]
      : [
          { title: "Cannot remove statistical AI watermarks", text: "Modern statistical watermarks (like Claude's text watermark and Google SynthID) work through word selection rather than hidden characters. Character cleaning removes hidden Unicode and formatting artifacts only." },
        ],
    privacy: zh
      ? "所有字符码位扫描、X 光标注与 Markdown 剥离均在你的浏览器本地完成，NavoKit 绝不上传、记录或存储你粘贴的任何文本。"
      : "All Unicode checks and Markdown cleanup run locally in your browser. NavoKit never uploads, logs, or saves your text.",
    faqs: zh
      ? [
          { title: "Claude 或 ChatGPT 输出里真的有隐藏字符水印吗？", text: "正常网页复制中偶尔会出现 U+200B、U+00A0、U+202F（窄不换行空格）等排版字符导致 diff 或排版异常；而 Anthropic 自 2026 年 8 月起采用的 Claude 文本水印属于统计词频水印，并非零宽字符。本工具可清除所有隐形 Unicode 与格式杂质，同时如实说明两层机制的区别。" },
          { title: "去除 Markdown 格式时会不会把所有换行全粘成一团？", text: "不会。工具专门保留段落空行与列表缩进层级，只剥离 **、*、#、``、`[文字](链接)` 等语法符号，让结果直接可读。" },
          { title: "为什么有的文本在代码编辑器里看着正常，粘进脚本却报错？", text: "通常是夹带了不可见的 U+200B（零宽空格）、U+FEFF（BOM）或 U+00A0（不换行空格），在 X 光模式下可以一眼定位并一键清除。" },
          { title: "处理长文章需要注册或付费吗？", text: "不需要。纯本地无字数限制、免登录且永久免费。" },
        ]
      : [
          { title: "Does Claude hide invisible characters as a watermark?", text: "Copied text often contains formatting characters like U+00A0 (NBSP), U+202F (narrow space), or U+200B (zero-width space) that break pastes and diffs. However, Anthropic's documented Claude text watermark is statistical—it works through word choice, not hidden characters. NavoKit cleans real Unicode clutter and explains that boundary honestly." },
          { title: "Will Remove Markdown Formatting mash my paragraphs together?", text: "No. It strips #, **bold**, *italic*, code fences, and link brackets while keeping clean paragraph breaks and readable bullet lists—and it protects underscores inside code and snake_case names." },
          { title: "Can I clean em-dashes (—) without breaking normal hyphens (-)?", text: "Yes. Em-dash cleanup targets long dashes (— and –) while leaving regular hyphens in everyday words untouched." },
          { title: "Is my text sent to a server or API?", text: "Never. Everything runs 100% locally in your browser tab." },
        ],
    related: [
      {
        title: zh ? "AI 味/套话检测器" : "AI Buzzword & Cliché Checker",
        description: zh ? "继续扫掉 77 条中英文高频 Claude / ChatGPT 套话并一键替换人话。" : "Spot and replace 77 overused Claude & ChatGPT buzzwords locally.",
        href: `/${lang}/tools/ai-word-checker`,
      },
      {
        title: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
        description: zh ? "从源头给 AI 编程助手立规矩，杜绝废话、客套与格式污染。" : "Generate coding-agent rules that stop filler and cliché habits at the source.",
        href: `/${lang}/tools/claude-md-generator`,
      },
      {
        title: zh ? "ChatGPT / DeepSeek 公式转 Word (.docx)" : "ChatGPT & DeepSeek to Word (.docx)",
        description: zh ? "带公式和表格的 AI 回复？一键导出原生可编辑 Word 文档。" : "Export formatted AI math and tables straight into clean .docx files.",
        href: `/${lang}/tools/chatgpt-to-word`,
      },
    ],
    guide: {
      title: zh ? "Claude 统计文本水印 vs 隐形 Unicode 字符：技术真相与清理边界" : "Claude Statistical Text Watermarks vs. Invisible Unicode Characters: What Can Actually Be Cleaned",
      description: zh ? "读懂 Anthropic 2026 文本水印原理、常见隐藏 Unicode 码位来源以及正确清理流程。" : "Understand Anthropic's statistical watermarking vs. clipboard Unicode artifacts without hype.",
      href: `/${lang}/blog/claude-text-watermark-vs-invisible-unicode-characters`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "AI 隐形字符、水印透视与去除 Markdown 格式工具" : "AI Watermark Remover, Invisible Unicode & Markdown Cleaner",
    appName: zh ? "AI 隐形字符与 Markdown 净化器" : "AI Text & Watermark Cleaner",
    description: answerFirst,
    applicationCategory: "UtilitiesApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "AI 隐形字符与 Markdown 净化器" : "AI Text & Watermark Cleaner", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <AiTextCleaner lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
