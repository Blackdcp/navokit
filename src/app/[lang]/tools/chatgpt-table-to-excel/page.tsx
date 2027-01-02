import type { Metadata } from "next";
import ChatGptTableToExcel from "@/components/ChatGptTableToExcel";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "ChatGPT 表格转 Excel (.xlsx & CSV) — 多 Sheet 免费无水印"
      : "ChatGPT Table to Excel (.xlsx & CSV) — Multi-Sheet Free",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "免费在线把 ChatGPT、DeepSeek 与 Claude 回复中的单张或多张 Markdown 表格一键转为真实多 Sheet Excel (.xlsx) 或 UTF-8 CSV。自动适配列宽、冻结表头、不限次数零水印。"
      : "Convert one or more ChatGPT, DeepSeek, or Claude tables into a multi-sheet Excel (.xlsx) file or CSV right in your browser. Free, unlimited, and watermark-free.",
    158,
  );
  const path = "/tools/chatgpt-table-to-excel";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/chatgpt-table-to-excel", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/chatgpt-table-to-excel"],
    },
  };
}

export default async function ChatGptTableToExcelPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/chatgpt-table-to-excel`;

  const answerFirst = zh
    ? "直接复制 ChatGPT 或 DeepSeek 生成的表格粘进 Excel，经常出现全部挤在第一列、数字变文本或夹杂 **星号** 的问题。把整段 AI 回复直接粘贴到上方左侧，NavoKit 会在浏览器本地自动忽略正文段落、识别全部表格，并按就近标题将每张表放进独立的 Excel 工作表（Multi-Sheet .xlsx），同时支持 UTF-8 CSV（中文不乱码）和一键复制进 Google Sheets——完全免费、无每日次数限制、零页脚水印。"
    : "Pasting a ChatGPT or DeepSeek table straight into Excel often crams columns together or leaves raw **bold** symbols behind. Paste the whole AI reply above instead. NavoKit skips regular text, puts each table into its own formatted Excel sheet (.xlsx) with frozen headers and real numbers, or copies clean TSV for Excel and Google Sheets. No limits and no watermarks.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "三步把 ChatGPT / DeepSeek 里的多张表格变成干净 Excel。" : "Turn ChatGPT & DeepSeek tables into clean Excel workbooks.",
    facts: zh
      ? [
          { label: "核心任务", value: "从整段 ChatGPT / DeepSeek / Claude 回复中自动提取所有表格并导出 .xlsx、CSV 或 TSV。" },
          { label: "多表支持", value: "单次回复包含 2 张、5 张甚至更多表格时，自动按上方标题命名为独立工作表（Sheet）。" },
          { label: "Excel 细节", value: "自动冻结首行表头、加粗浅灰底色、自适应中英文列宽、纯数字写入数值类型可直接求和。" },
          { label: "限制与隐私", value: "纯浏览器本地生成，不限次数、无页脚水印、零登录、财务与客户数据绝不上传。" },
        ]
      : [
          { label: "What it does", value: "Pulls one or more tables out of any AI reply and exports clean .xlsx, CSV, or TSV." },
          { label: "Multi-sheet", value: "Each table becomes its own Excel tab, automatically named from the heading above it." },
          { label: "Ready for formulas", value: "Freezes bold headers, fits column widths, cleans Markdown stars, and saves numbers as real Excel values." },
          { label: "Privacy & limits", value: "Runs locally in your browser. Unlimited exports, zero watermarks, and zero uploads." },
        ],
    steps: zh
      ? [
          { title: "粘贴整段 AI 回复", text: "无需手动小心框选表格，直接点 ChatGPT/DeepSeek 的复制图标把整条回复粘进左侧。" },
          { title: "切换预览每个 Sheet", text: "右侧会自动列出识别到的每一张表与行数，确认是否剥离 **加粗** 符号与自动识别数字。" },
          { title: "导出 .xlsx / CSV / 复制", text: "一键下载多 Sheet .xlsx 工作簿，或下载带 UTF-8 BOM 的 CSV，或直接复制 TSV 粘进表格软件。" },
        ]
      : [
          { title: "Paste the whole AI reply", text: "No need to highlight rows carefully. Click Copy in ChatGPT, DeepSeek, or Claude and paste everything on the left." },
          { title: "Check each sheet tab", text: "Switch between detected tables on the right. Choose whether to strip **bold** symbols and detect numbers automatically." },
          { title: "Download .xlsx, CSV, or copy", text: "Export a multi-sheet .xlsx workbook, save a UTF-8 CSV, or click Copy TSV to paste straight into Google Sheets." },
        ],
    useCases: zh
      ? [
          { title: "竞品与报价对比表", text: "把 AI 整理的产品价格与参数矩阵一键导出进 Excel 继续做公式汇总与筛选。" },
          { title: "多张财务/预算表打包", text: "同一条回复里生成了 Q1–Q4 多张表？一次导出自动分好 Sheet，免去来回复制。" },
          { title: "中文 CSV 零乱码", text: "导出的 CSV 自动附带 UTF-8 BOM，在 Windows 版 Excel 直接双击打开汉字绝不乱码。" },
          { title: "快速粘进飞书/Google Sheets", text: "点「复制进表格」输出干净制表符 TSV，直接 Ctrl+V 完美分列。" },
        ]
      : [
          { title: "Pricing & feature tables", text: "Move ChatGPT comparison tables straight into Excel to sort, filter, and run SUM or AVERAGE formulas." },
          { title: "Multi-table replies", text: "Turn an AI reply with 2 to 10 tables into one neat multi-sheet workbook in a single click." },
          { title: "Google Sheets & Notion paste", text: "Copy clean tab-separated text (TSV) without leftover Markdown stars or broken pipe symbols." },
          { title: "Clean UTF-8 CSV files", text: "Download CSV files with UTF-8 BOM so international text opens cleanly in desktop Excel." },
        ],
    examples: [
      {
        title: zh ? "含 2 张 Markdown 表格的 AI 回复 → 多 Sheet .xlsx 工作簿" : "AI Reply With 2 Tables → Multi-Sheet Excel File (.xlsx)",
        inputLabel: zh ? "原始 AI 回复片段" : "Sample AI reply",
        input: "## Model Pricing\n| Model | Input | Output |\n| --- | --- | --- |\n| Opus 5.6 | 4.00 | 20.00 |\n\n## Budget\n| Quarter | Total |\n| --- | --- |\n| Q1 | 19650 |",
        outputLabel: zh ? "导出的 Excel 工作簿结构" : "What you get inside the .xlsx file",
        output: zh
          ? "• 自动忽略正文废话，生成 2 个独立工作表：`Model Pricing` 与 `Budget`\n• 数值列（4.00、20.00、19650）直接按 Excel 数值单元格写入，可直接 SUM 求和\n• 首行自动加粗、浅灰底色并冻结窗格，列宽按中英文字符视觉宽度自动撑开"
          : "• Normal text is skipped; 2 clean Excel tabs are created: `Model Pricing` and `Budget`\n• Numbers (4.00, 20.00, 19650) save as real numeric cells ready for SUM and charts\n• Bold frozen headers, auto-fitted column widths, and zero watermark rows",
      },
    ],
    limitations: zh
      ? [
          { title: "合并单元格表格", text: "标准 Markdown 表格语法本身不支持跨行/跨列合并单元格；如需保留原始完整段落与公式，请使用站内「ChatGPT 转 Word (.docx)」。" },
        ]
      : [
          { title: "Merged cells", text: "Standard Markdown tables do not support merged cells. If you want full text, math formulas, and tables in one document, use our ChatGPT to Word (.docx) tool." },
        ],
    privacy: zh
      ? "表格解析、工作表构建与 .xlsx / CSV 文件打包 100% 在你的浏览器本地内存执行，NavoKit 不会上传或留存任何数据。"
      : "All table detection and .xlsx / CSV file creation run inside your browser. NavoKit never uploads or stores your data.",
    faqs: zh
      ? [
          { title: "一次回复里有好几张表格，会混在同一页吗？", text: "不会。工具会自动扫描整段文本中的每一张 Markdown 或 HTML 表格，每张表单独放进一个 Excel Sheet，并自动用表格上方最近的标题命名。" },
          { title: "导出的 Excel 里的数字可以直接用 SUM 公式计算吗？", text: "可以。开启「纯数字按数值格式写入」（默认开启）后，整数和小数会按原生数字类型写入单元格，打开 Excel 即可直接求和或画图。" },
          { title: "为什么有的同类网站每天限 2 次或加水印，你们完全免费？", text: "因为 NavoKit 把全部打包逻辑直接跑在你的浏览器本地，不需要为每次导出支付服务器算力费用，因此可以永久免费、不限次数、零水印。" },
          { title: "导出的 CSV 在 Windows Excel 打开中文会乱码吗？", text: "不会，我们在 CSV 头部自动写入 UTF-8 BOM 标记，确保 Windows 和 macOS 版 Excel 直接双击打开汉字清晰无乱码。" },
        ]
      : [
          { title: "What if one ChatGPT reply has several tables?", text: "NavoKit finds every table in the message and puts each one on its own named tab inside a single .xlsx workbook." },
          { title: "Can I use SUM or AVERAGE formulas on exported numbers right away?", text: "Yes. With 'Auto-detect numbers' turned on (default), plain numbers save as real Excel numbers instead of text, while leading-zero IDs like 00123 stay safe as text." },
          { title: "Are there daily limits or watermarks?", text: "No. Everything builds locally in your browser with no server costs, so exports are unlimited and watermark-free." },
          { title: "Does it work with Google Sheets and Apple Numbers?", text: "Yes. Both the .xlsx file and the one-click Copy TSV button work cleanly in Microsoft Excel, Google Sheets, Apple Numbers, and LibreOffice Calc." },
        ],
    related: [
      {
        title: zh ? "ChatGPT / DeepSeek 公式转 Word (.docx)" : "ChatGPT & DeepSeek to Word (.docx)",
        description: zh ? "需要导出完整文字、LaTeX 原生公式和表格？一键生成可编辑 .docx。" : "Export full AI replies with editable native Word OMML equations and bordered tables.",
        href: `/${lang}/tools/chatgpt-to-word`,
      },
      {
        title: zh ? "Markdown 表格转高清图片" : "Markdown Table to Image",
        description: zh ? "想把表格直接发到 X、LinkedIn 或 PPT？一键导出 2x/3x 高清 PNG。" : "Turn comparison tables into crisp 2x/3x PNG cards for X, LinkedIn, or slides.",
        href: `/${lang}/tools/markdown-to-image/markdown-table-to-image`,
      },
      {
        title: zh ? "JSON 转 TOON 省 Token 转换器" : "JSON to TOON Converter",
        description: zh ? "把表格化 JSON 数组转成紧凑 TOON 格式，大幅节省 LLM 提示词 Token。" : "Encode tabular JSON arrays into compact TOON format to cut LLM token costs.",
        href: `/${lang}/tools/json-to-toon`,
      },
    ],
    guide: {
      title: zh ? "为什么 ChatGPT 与 DeepSeek 的公式和表格粘进 Word 会乱码（彻底修复指南）" : "Why ChatGPT & DeepSeek Formulas Break in Word (And How to Fix It Locally)",
      description: zh ? "一站式解决 AI 公式、多表格导进 Word 与 Excel 错位和乱码问题。" : "Fix broken formulas and misaligned tables when moving ChatGPT or DeepSeek outputs to Office.",
      href: `/${lang}/blog/why-chatgpt-deepseek-formulas-break-in-word`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "ChatGPT 表格转 Excel (.xlsx & CSV)" : "ChatGPT Table to Excel (.xlsx & CSV) Converter",
    appName: zh ? "ChatGPT 表格转 Excel" : "ChatGPT Table to Excel",
    description: answerFirst,
    applicationCategory: "BusinessApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "ChatGPT 表格转 Excel" : "ChatGPT Table to Excel", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <ChatGptTableToExcel lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
