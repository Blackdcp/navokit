import type { Metadata } from "next";
import JsonToToon from "@/components/JsonToToon";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "JSON 转 TOON 双向转换器 — 在线省 LLM Token 序列化工具"
      : "JSON to TOON Converter — Cut LLM Prompt Tokens Online",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "免费浏览器本地 JSON ↔ TOON (Token-Oriented Object Notation) 双向转换器，将重复键名的 JSON 数组压缩为紧凑表头格式，实时测算 LLM Token 节省率且零上传。"
      : "Convert JSON to TOON (Token-Oriented Object Notation) and back right in your browser with live LLM token savings. Free, private, and safe for API data.",
    158,
  );
  const path = "/tools/json-to-toon";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/json-to-toon", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/json-to-toon"],
    },
  };
}

export default async function JsonToToonPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/json-to-toon`;

  const answerFirst = zh
    ? "TOON（Token-Oriented Object Notation）是一种专为大模型上下文设计的紧凑序列化格式：它用缩进取代 JSON 的花括号，并把结构一致的对象数组声明为一次性的表头（如 `users[4]{id,name,role}:`），从而避免每行重复发送相同字段名与引号。把任意 JSON 粘贴到上方即可在本地实时转为 TOON（或反向还原为标准 JSON）并查看估算的 Token 节省百分比。"
    : "TOON (Token-Oriented Object Notation) is a compact text format made for LLM prompts. It replaces JSON braces with clean indentation and writes shared object keys once in a header (like `users[4]{id,name,role}:`), cutting out repeated keys and quotes. Paste any JSON above to convert to TOON (or back to JSON) locally and see how many tokens you save.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "把喂给大模型的冗长 JSON 压缩成更省 Token 的 TOON。" : "Turn repetitive JSON into compact TOON for LLM prompts.",
    facts: zh
      ? [
          { label: "核心任务", value: "在浏览器本地实现 JSON ↔ TOON 双向转换与实时 Token 节省率对比。" },
          { label: "表格数组压缩", value: "自动识别结构一致的 JSON 对象数组，提取一次字段头并按紧凑行输出。" },
          { label: "类型安全还原", value: "含逗号、冒号或数字外观的字符串自动安全加引号，确保 TOON → JSON 往返不丢类型。" },
          { label: "隐私安全", value: "纯浏览器本地计算，真实生产 API 载荷与数据库查询结果绝不上传服务器。" },
        ]
      : [
          { label: "What it does", value: "Converts JSON to TOON and back in real time, with live character and token savings." },
          { label: "Table arrays", value: "Detects uniform lists of objects and writes one header (`items[N]{a,b}:`) followed by compact rows." },
          { label: "Safe round-trips", value: "Automatically quotes strings with commas, colons, or numbers so converting back keeps exact types." },
          { label: "Privacy", value: "Runs 100% locally in your browser. Production API responses never leave your tab." },
        ],
    steps: zh
      ? [
          { title: "粘贴 JSON 或 TOON", text: "将 API 返回的 JSON 数组、工具调用结果或数据库记录粘入左侧。" },
          { title: "查看 Token 节省比例", text: "右侧即时生成紧凑 TOON，并在顶部显示估算 Token 与字符缩减百分比。" },
          { title: "一键切换反向验证", text: "点击「TOON → JSON」即可立刻反向解析还原，确认数据结构完整无损。" },
        ]
      : [
          { title: "Paste JSON or pick a sample", text: "Drop in an API response, database list, or tool-call output on the left." },
          { title: "Check your token savings", text: "Review the TOON output and estimated token reduction percentage on the right." },
          { title: "Test round-trip or copy", text: "Click TOON → JSON to verify clean parsing back to JSON, or copy straight into your prompt." },
        ],
    useCases: zh
      ? [
          { title: "压缩 RAG 与数据库检索结果", text: "把几十条结构一致的检索记录以 TOON 喂给模型，大幅降低每轮输入 Token 账单。" },
          { title: "AI Agent / MCP 工具返回瘦身", text: "减少工具调用返回给 Claude / Codex / Gemini 的冗余键名占用，延长多步任务续航。" },
          { title: "快速验证 TOON 语法", text: "上线 Python / TypeScript 序列化库前，先用网页直观对比实际业务样本的压缩率。" },
          { title: "可读性优于纯压缩 JSON", text: "相比去掉换行的 minified JSON，TOON 既更省 Token 又方便人类快速肉眼排查数据。" },
        ]
      : [
          { title: "Shrink RAG & SQL prompt data", text: "Pass dozens of uniform records into an LLM prompt without paying for repeated key names." },
          { title: "Trim MCP & tool outputs", text: "Cut context bloat across multi-step Claude Code, Codex, or Gemini agent loops." },
          { title: "Test savings before coding", text: "Try your real JSON shapes locally to measure token savings before adding a library to your backend." },
          { title: "Readable and compact", text: "Easier for humans to scan than minified JSON, yet smaller in tokens than pretty JSON." },
        ],
    examples: [
      {
        title: zh ? "均匀用户数组 JSON → 紧凑 TOON（节省 ~45% Token）" : "Users JSON Array → Compact TOON (~45% Fewer Tokens)",
        inputLabel: "JSON",
        input: '{\n  "users": [\n    { "id": 101, "name": "Alice", "role": "engineer" },\n    { "id": 102, "name": "Bob", "role": "designer" }\n  ]\n}',
        outputLabel: "TOON",
        output: "users[2]{id,name,role}:\n  101,Alice,engineer\n  102,Bob,designer",
      },
    ],
    limitations: zh
      ? [
          { title: "深度异构嵌套 JSON 节省幅度较小", text: "TOON 在“同构对象数组（如 API 列表、表格记录）”上省 Token 效果最明显（常达 35%–55%）；如果 JSON 本身字段不重复且嵌套极深，节省幅度会相对温和。" },
        ]
      : [
          { title: "Irregular nested JSON saves less", text: "TOON saves the most tokens (35%–55%) on uniform lists of objects. Irregular, deeply nested JSON with unique keys sees smaller gains." },
        ],
    privacy: zh
      ? "JSON 解析、TOON 编码与 Token 估算 100% 在你的浏览器本地内存执行，绝不上传任何业务数据。"
      : "All parsing, conversion, and token checks run locally in your browser with zero uploads.",
    faqs: zh
      ? [
          { title: "什么是 TOON（Token-Oriented Object Notation）？", text: "TOON 是一种面向大语言模型输入的轻量文本序列化格式，结合了缩进式对象与类似 CSV 的单次声明表头，专治 JSON 重复键名浪费大量 Token 的痛点。" },
          { title: "主流大模型（Claude、GPT、Gemini、DeepSeek）能直接看懂 TOON 吗？", text: "可以。由于 TOON 采用显式长度标注 `[N]` 与表头字段 `{col1,col2}`，主流前沿模型无需额外微调即可准确解析，必要时在 System Prompt 里附一句格式说明效果更稳。" },
          { title: "JSON 转成 TOON 后还能无损转回 JSON 吗？", text: "可以。点击工具栏上的「TOON → JSON」即可立刻反向还原，数字、布尔值、null 与含逗号的带引号字符串均能保留原类型。" },
          { title: "这里的 Token 节省率是如何估算的？", text: "前端使用轻量的词元切分估算器对比输入与输出的估算 Token 数；不同模型分词器（cl100k、o200k 等）略有差异，但百分比趋势高度一致。" },
        ]
      : [
          { title: "What is TOON (Token-Oriented Object Notation)?", text: "TOON is a compact data format made for LLM prompts. It uses clean indentation for objects and CSV-style headers for uniform lists so repeated keys do not waste tokens." },
          { title: "Can models like Claude, GPT, and Gemini read TOON reliably?", text: "Yes. Because TOON shows the item count `[N]` and column names `{id,name,role}` right above the rows, modern LLMs read it accurately out of the box." },
          { title: "Can I convert TOON back to JSON without losing data?", text: "Yes for standard JSON values (strings, numbers, booleans, null, arrays, and objects). Strings containing commas, colons, or numbers are quoted automatically so types stay intact." },
          { title: "Is my JSON sent to a server?", text: "No. Everything runs locally in your browser with zero network requests." },
        ],
    related: [
      {
        title: zh ? "本地大模型 VRAM 显存计算器" : "LLM VRAM & GPU Calculator",
        description: zh ? "算清开源大模型与长上下文 KV Cache 显存占用。" : "Size local GPU VRAM and KV cache for DeepSeek V4.1, Qwen, and Llama.",
        href: `/${lang}/tools/llm-vram-calculator`,
      },
      {
        title: zh ? "ChatGPT 表格转 Excel (.xlsx)" : "ChatGPT Table to Excel (.xlsx)",
        description: zh ? "把 AI 回复中的多张 Markdown 表格导出为无水印多 Sheet Excel。" : "Export multiple AI Markdown tables into multi-sheet .xlsx locally.",
        href: `/${lang}/tools/chatgpt-table-to-excel`,
      },
      {
        title: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
        description: zh ? "生成精炼低 Token 的编程代理规范文件。" : "Create token-efficient CLAUDE.md and AGENTS.md project rules.",
        href: `/${lang}/tools/claude-md-generator`,
      },
    ],
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "JSON 转 TOON 双向转换器" : "JSON to TOON Converter",
    appName: zh ? "JSON 转 TOON 转换器" : "JSON to TOON Converter",
    description: answerFirst,
    applicationCategory: "DeveloperApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "JSON 转 TOON 转换器" : "JSON to TOON Converter", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <JsonToToon lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
