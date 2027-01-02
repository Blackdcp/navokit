import type { Metadata } from "next";
import ChatGptToWord from "@/components/ChatGptToWord";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "ChatGPT / DeepSeek 公式与表格无损转 Word (.docx)"
      : "ChatGPT & DeepSeek to Word (.docx) — Editable Equations",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "免费在浏览器本地将 ChatGPT、DeepSeek 与 Claude 的 Markdown、LaTeX 数学公式和表格无损导出为 Word (.docx) 文档，原生可编辑 OMML 公式，无限次零水印零上传。"
      : "Convert ChatGPT, DeepSeek, and Claude replies with LaTeX math and tables into clean Word (.docx) files with editable equations. Free, local, and watermark-free.",
    158,
  );
  const path = "/tools/chatgpt-to-word";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/chatgpt-to-word", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/chatgpt-to-word"],
    },
  };
}

export default async function ChatGptToWordPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/chatgpt-to-word`;

  const answerFirst = zh
    ? "直接把 ChatGPT 或 DeepSeek 回复粘贴进 Microsoft Word 时，LaTeX 公式会变成满屏 $ 和 \\frac 代码、表格边框错位、还经常夹带 <think> 思考过程与零宽隐形字符。使用上方工具，点击 ChatGPT/DeepSeek 的复制按钮粘贴原文，即可在浏览器本地一键生成带原生可编辑 OMML 公式与标准边框表格的 .docx 文件——完全免费、不限次数、无水印、绝不上传服务器。"
    : "Pasting ChatGPT or DeepSeek directly into Microsoft Word turns math formulas into raw dollar signs, breaks table borders, and leaves behind hidden characters. Click Copy in ChatGPT, DeepSeek, or Claude, paste the Markdown above, and download a clean .docx file right from your browser. Every formula becomes a real editable Word equation (OMML), with no daily limits and no watermarks.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "三步把 ChatGPT / DeepSeek 公式和表格无损导进 Word。" : "Export ChatGPT & DeepSeek formulas to Word in three steps.",
    facts: zh
      ? [
          { label: "核心任务", value: "将 ChatGPT、DeepSeek 与 Claude 的 Markdown + LaTeX 公式无损转为 .docx Word 文档。" },
          { label: "公式兼容", value: "行内 $...$ / \\(...\\) 与块级 $$...$$ / \\[...\\] 均转换为原生 Word 可编辑 OMML 公式。" },
          { label: "额外清理", value: "支持一键滤除 DeepSeek <think> 思考块、清理零宽隐形字符与替换 AI 破折号。" },
          { label: "费用与隐私", value: "100% 浏览器本地打包生成 .docx，完全免费、不限每日次数、不加页脚水印、零服务器上传。" },
        ]
      : [
          { label: "What it does", value: "Turns ChatGPT, DeepSeek, and Claude replies with math and tables into clean Word (.docx) files." },
          { label: "Real equations", value: "Converts inline ($...$, \\(...\\)) and block ($$...$$, \\[...\\]) LaTeX into editable Word OMML equations." },
          { label: "Built-in cleanup", value: "Can remove DeepSeek <think> blocks, invisible Unicode spaces, and repetitive em-dashes on export." },
          { label: "Privacy & limits", value: "Everything builds locally in your browser. Unlimited exports, zero watermarks, and zero uploads." },
        ],
    steps: zh
      ? [
          { title: "点 AI 自带复制图标", text: "在 ChatGPT、DeepSeek 或 Claude 回答底部点「复制」按钮，保留完整 Markdown 与 LaTeX 源码。" },
          { title: "预览公式与表格", text: "粘贴到左侧，右侧即时渲染公式和表格效果，可按需开启滤除 <think> 块或切换论文衬线字体。" },
          { title: "下载可编辑 .docx", text: "点击「下载 Word (.docx)」，在 Microsoft Word、WPS 或 Google Docs 中打开即可直接双击编辑公式。" },
        ]
      : [
          { title: "Click Copy in your AI chat", text: "Use the Copy button below any ChatGPT, DeepSeek, or Claude message so formulas and tables keep their Markdown formatting." },
          { title: "Check the live preview", text: "Review your math and tables on the right. Toggle <think> block removal, hidden-character cleanup, or Georgia serif font." },
          { title: "Download your .docx file", text: "Save the Word document and open it in Microsoft Word, Google Docs, or WPS Office with editable equations." },
        ],
    useCases: zh
      ? [
          { title: "学术论文与作业推导", text: "把 DeepSeek 或 ChatGPT 推导的积分、矩阵与统计公式直接变成 Word 原生公式，免去手动重敲。" },
          { title: "金融与咨询报告", text: "完整保留对比表格、表头底色、加粗层级与代码块，交付给客户前零水印更专业。" },
          { title: "技术设计文档与 RFC", text: "中英双语自动匹配 Calibri + 微软雅黑，兼顾代码块灰底左边框与章节大纲级别。" },
          { title: "DeepSeek 长推理归档", text: "一键剥离 <think> 思考过程，只导出结构清晰的正文结论。" },
        ]
      : [
          { title: "Math papers & homework", text: "Turn fractions, roots, integrals, Greek letters, and matrices into real Word equations without retyping." },
          { title: "Client & business reports", text: "Keep clean bordered tables, bold headings, and neat spacing with zero footer watermarks." },
          { title: "Technical specs & notes", text: "Keep code blocks, inline code, and real Word Heading 1–4 styles ready for your document outline." },
          { title: "Clean DeepSeek exports", text: "Remove <think> reasoning tags in one click so only the final answer lands in your Word file." },
        ],
    examples: [
      {
        title: zh ? "LaTeX 块级公式 + GFM 表格 → 原生 Word OMML (.docx)" : "LaTeX Math + Markdown Table → Editable Word File (.docx)",
        inputLabel: zh ? "ChatGPT / DeepSeek 原始复制内容" : "Markdown copied from ChatGPT or DeepSeek",
        input: "$$\\text{Attention}(Q,K,V)=\\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V$$\n| Layer | Complexity |\n| --- | --- |\n| Self-Attention | $O(n^2 \\cdot d)$ |",
        outputLabel: zh ? "导出的 .docx 内部结构" : "What you get inside the .docx file",
        output: zh
          ? "• 块级公式转为 <m:oMathPara><m:oMath> 原生公式对象（支持在 Word 公式编辑器中直接修改分子分母与根号）\n• 表格转为带 #F1F5F9 表头底色、#CBD5E1 边框与自动跨页重复表头的 <w:tbl>\n• 单元格内的 $O(n^2 \\cdot d)$ 同步转为行内可编辑 OMML 公式"
          : "• Block math exports as native Word OMML (<m:oMathPara>) you can click and edit in Word's Equation Editor\n• Tables export as real Word tables (<w:tbl>) with clean borders and shaded repeating headers\n• Inline formulas inside table cells (like $O(n^2 \\cdot d)$) stay native and editable too",
      },
    ],
    limitations: zh
      ? [
          { title: "复杂自定义 LaTeX 宏包", text: "标准数学公式（分数、根号、求和、积分、矩阵、上下标、希腊字母）均可原生转 OMML；极少数非标准 LaTeX 扩展宏会自动降级为纯文本保留，不丢失信息。" },
          { title: "远程外链图片", text: "纯本地打包不会抓取外部 URL 图片，适合以文字、公式、表格和代码为主的 AI 文档导出。" },
        ]
      : [
          { title: "Rare custom LaTeX macros", text: "Standard math (fractions, roots, sums, integrals, matrices, subscripts, superscripts, and Greek letters) converts to native Word equations. Rare custom macros fall back to clean math text so nothing gets lost." },
          { title: "External image URLs", text: "To stay 100% browser-local with zero external requests, remote image links are saved as clean text links instead of fetched images." },
        ],
    privacy: zh
      ? "所有 Markdown 解析、LaTeX 转 MathML/OMML 与 .docx ZIP 打包均在你的浏览器内存中完成，NavoKit 绝不上传、存储或记录你粘贴的任何论文、代码或商业文档。"
      : "All parsing, equation conversion, and .docx file creation happen inside your browser. NavoKit never uploads, logs, or saves your text.",
    faqs: zh
      ? [
          { title: "为什么直接复制 ChatGPT / DeepSeek 到 Word 会公式乱码？", text: "因为 AI 网页使用 LaTeX 语法（$...$、$$...$$、\\(...\\)）配合网页公式引擎渲染，而 Word 只识别微软原生的 OMML（Office Math Markup Language）XML 格式。本工具在本地直接把 LaTeX 编译成 Word 原生 OMML。" },
          { title: "导出后的公式在 Word 和 WPS 里可以继续编辑吗？", text: "可以。导出的是标准 OMML 原生公式对象而非截图，在 Microsoft Word（Windows/Mac）与 WPS 中双击即可修改字符与排版。" },
          { title: "每天有导出次数限制或会加页脚水印吗？", text: "完全没有。NavoKit 坚持纯本地零成本架构，免费无限次导出、无字数上限、文档内不插入任何推广页脚。" },
          { title: "只想把 ChatGPT 里的多张表格导成 Excel 怎么办？", text: "可以直接使用我们配套的免费工具「ChatGPT 表格转 Excel (.xlsx)」，自动将回复里的多张表分别生成独立工作表。" },
        ]
      : [
          { title: "Why do ChatGPT and DeepSeek formulas break when pasted into Word?", text: "AI chats write math in LaTeX ($...$, $$...$$, \\(...\\), \\[...\\]), but Microsoft Word uses its own native equation format called OMML. NavoKit converts LaTeX into real Word OMML equations right in your browser." },
          { title: "Can I edit the formulas after opening the file in Word?", text: "Yes. Every formula is saved as a native Word equation object, not an image. Just double-click any formula in Microsoft Word or WPS Office to edit it." },
          { title: "Are there daily limits or footer watermarks?", text: "No. Everything runs locally in your browser with no sign-up, no daily cap, no character limit, and zero watermarks." },
          { title: "Does it clean up DeepSeek <think> reasoning tags?", text: "Yes. Keep 'Strip <think> blocks' checked to remove internal reasoning automatically while keeping the final text, formulas, and tables." },
        ],
    related: [
      {
        title: zh ? "ChatGPT 表格转 Excel (.xlsx)" : "ChatGPT Table to Excel (.xlsx)",
        description: zh ? "自动提取 AI 回复中的多张表格，一键导出多 Sheet 无水印 .xlsx 或 CSV。" : "Auto-extract multiple AI tables into separate Excel sheets or CSV with zero watermarks.",
        href: `/${lang}/tools/chatgpt-table-to-excel`,
      },
      {
        title: zh ? "AI 隐形字符与 Markdown 净化器" : "AI Watermark & Markdown Cleaner",
        description: zh ? "本地 X 光透视并清理零宽空格、破折号与多余 Markdown 星号。" : "Inspect invisible Unicode characters, strip Markdown syntax, and replace em-dashes locally.",
        href: `/${lang}/tools/ai-text-cleaner`,
      },
      {
        title: zh ? "Markdown 表格转高清图片" : "Markdown Table to Image",
        description: zh ? "把对比表格导出成 2x/3x 高清 PNG，方便发到 X、LinkedIn 或 PPT。" : "Render crisp 2x/3x PNG table cards for X, LinkedIn, Slack, or slide decks.",
        href: `/${lang}/tools/markdown-to-image/markdown-table-to-image`,
      },
    ],
    guide: {
      title: zh ? "为什么 ChatGPT 与 DeepSeek 的公式和表格粘进 Word 会乱码（彻底修复指南）" : "Why ChatGPT & DeepSeek Formulas Break in Word (And How to Fix It Locally)",
      description: zh ? "拆解 LaTeX 与 Word OMML 格式差异，对比 3 种导出方案的真实还原度。" : "Understand why LaTeX fails on paste and how native OMML export preserves editable equations.",
      href: `/${lang}/blog/why-chatgpt-deepseek-formulas-break-in-word`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "ChatGPT / DeepSeek 公式与表格转 Word (.docx)" : "ChatGPT & DeepSeek to Word (.docx) Converter",
    appName: zh ? "ChatGPT / DeepSeek 转 Word" : "ChatGPT & DeepSeek to Word",
    description: answerFirst,
    applicationCategory: "BusinessApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "ChatGPT / DeepSeek 转 Word" : "ChatGPT & DeepSeek to Word", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <ChatGptToWord lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
