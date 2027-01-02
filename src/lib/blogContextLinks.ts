import type { BlogPost } from "./blog";
import { getCatalogProduct, type Locale } from "./catalog";
import { getComparison, getComparisonHref } from "./comparisons";
import { getMarkdownUseCase, getMarkdownUseCaseHref } from "./markdownUseCases";

export interface BlogContextLink {
  label: string;
  href: string;
  kind: "workflow" | "comparison";
}

function addDirectTool(list: BlogContextLink[], seen: Set<string>, slug: string, labelEn: string, labelZh: string, lang: Locale) {
  const href = `/${lang}/tools/${slug}`;
  if (seen.has(href)) return;
  seen.add(href);
  list.push({ label: lang === "zh" ? labelZh : labelEn, href, kind: "workflow" });
}

function addUseCase(list: BlogContextLink[], seen: Set<string>, slug: string, lang: Locale) {
  const entry = getMarkdownUseCase(slug);
  if (!entry) return;
  const href = getMarkdownUseCaseHref(slug, lang);
  if (seen.has(href)) return;
  seen.add(href);
  list.push({ label: entry[lang].heroTitle, href, kind: "workflow" });
}

function addComparison(list: BlogContextLink[], seen: Set<string>, pairId: string, lang: Locale) {
  const pair = getComparison(pairId);
  if (!pair) return;
  const href = getComparisonHref(pair.id, lang);
  if (seen.has(href)) return;
  if (pair.kind === "model") {
    seen.add(href);
    list.push({ label: `${pair.left.name} vs ${pair.right.name}`, href, kind: "comparison" });
    return;
  }
  const left = getCatalogProduct(lang, pair.leftSlug);
  const right = getCatalogProduct(lang, pair.rightSlug);
  if (!left || !right) return;
  seen.add(href);
  list.push({ label: `${left.name} vs ${right.name}`, href, kind: "comparison" });
}

/**
 * Connects blog articles to the highest-intent browser-local tool landing pages
 * and head-to-head comparisons using strict word boundaries so topical authority
 * flows cleanly without false substring matches (e.g. "rag" in "storage").
 */
export function getBlogContextLinks(post: BlogPost): BlogContextLink[] {
  const lang = post.language;
  const text = `${post.slug} ${post.title} ${(post.tags ?? []).join(" ")}`.toLowerCase();
  const links: BlogContextLink[] = [];
  const seen = new Set<string>();

  if (/(\bclaude\b|\bbuzzword|\bai-words\b|\banti-ai\b|\bcopywriting\b|\bauthentic-ai\b|套话|腔调|文案)/.test(text)) {
    addDirectTool(links, seen, "ai-word-checker", "AI Buzzword & Cliché Checker", "AI 味/套话检测器（免费本地）", lang);
  }
  if (/(\bwatermark|\bunicode\b|\binvisible\b|\bem-dash\b|\bstrip-markdown\b|水印|隐形字符|去格式|破折号)/.test(text)) {
    addDirectTool(links, seen, "ai-text-cleaner", "AI Invisible Character & Markdown Cleaner", "AI 隐形字符与 Markdown 净化器", lang);
  }
  if (/(\bclaude\.?md\b|\bagents\.?md\b|\bcursorrules\b|\bcoding-agent|\bclaude-code\b)/.test(text)) {
    addDirectTool(links, seen, "claude-md-generator", "CLAUDE.md & AGENTS.md Generator", "CLAUDE.md 与 AGENTS.md 配置生成器", lang);
  }
  if (/(\bword\b|\bdocx\b|\blatex\b|\bformula|\bequation|\bdeepseek\b|公式|转\s*word)/.test(text)) {
    addDirectTool(links, seen, "chatgpt-to-word", "ChatGPT & DeepSeek to Word (.docx)", "ChatGPT / DeepSeek 公式转 Word", lang);
  }
  if (/(\bexcel\b|\bxlsx\b|\bspreadsheet|\bcsv\b|\btable\b|表格)/.test(text)) {
    addDirectTool(links, seen, "chatgpt-table-to-excel", "ChatGPT Table to Excel (.xlsx)", "ChatGPT 表格转 Excel (.xlsx)", lang);
    addUseCase(links, seen, "markdown-table-to-image", lang);
  }
  if (/(\bmermaid\b|\bflowchart\b|\bsequence\b|\bdiagram|\bfigma\b|流程图|架构图|时序图)/.test(text)) {
    addDirectTool(links, seen, "mermaid-to-image", "Mermaid to PNG & SVG Studio", "Mermaid 流程图转高清 PNG / SVG", lang);
  }
  if (/(\bvram\b|\bgpu\b|\bquantization\b|\bkv-cache\b|\bdeepseek\b|\bgguf\b|\bon-device\b|\blocal-llm\b|\bbitnet\b|\bwebgpu\b|\bslm\b|显存|量化|本地部署|端侧)/.test(text)) {
    addDirectTool(links, seen, "llm-vram-calculator", "LLM VRAM & Local GPU Calculator", "本地大模型显存与 GPU 计算器", lang);
  }
  if (/(\bweekly-limit\b|\busage-limit\b|\bclaude-max\b|\bclaude-ultra\b|\bopus\b|\bsonnet\b|限额|套餐)/.test(text)) {
    addDirectTool(links, seen, "claude-limit-calculator", "Claude Weekly Limit & Plan Calculator", "Claude 限额与订阅划算度计算器", lang);
    addComparison(links, seen, "claude-max-vs-ultra", lang);
  }
  if (/(\bjson\b|\btoon\b|\bserialization\b|\btoken-efficiency\b|序列化|省\s*token)/.test(text)) {
    addDirectTool(links, seen, "json-to-toon", "JSON to TOON Token-Saving Converter", "JSON 转 TOON 省 Token 转换器", lang);
  }
  if (/(\bchatgpt\b|\bopenai\b|\bprompt-guide\b|提示词)/.test(text)) {
    addUseCase(links, seen, "chatgpt-to-image", lang);
  }
  if (/\bclaude\b/.test(text)) {
    addUseCase(links, seen, "claude-to-image", lang);
  }
  if (/\bobsidian\b/.test(text)) {
    addUseCase(links, seen, "obsidian-to-image", lang);
  }
  if (/(\blinkedin\b|\bcarousel\b|\bb2b\b|轮播|职场)/.test(text)) {
    addUseCase(links, seen, "linkedin-carousel", lang);
  }
  if (/(\bgithub\b|\breadme\b|\bgit-diff\b|\bchangelog\b|\bcode-to-pitch\b|更新日志|仓库)/.test(text)) {
    addUseCase(links, seen, "github-readme-card", lang);
  }
  if (/(\btwitter\b|\bon-x\b|\bcode-snippets\b|推文|代码片段)/.test(text)) {
    addUseCase(links, seen, "x-thread-card", lang);
  }
  if ((/(\bmarkdown\b|卡片|排版|转图)/.test(text) || post.relatedTools.includes("markdown-to-image")) && links.length < 3) {
    addUseCase(links, seen, "chatgpt-to-image", lang);
    addUseCase(links, seen, "linkedin-carousel", lang);
  }

  if (/(\bvideo\b|\bfoley\b|\bcinematic\b|\bstoryboard\b|\bshort-film\b|\blipsync\b|视频|分镜|镜头|音效)/.test(text) || post.relatedTools.includes("free-ai-video-generator")) {
    addComparison(links, seen, "flora-vs-krev", lang);
  }
  if (/(\brag\b|\bsearch\b|\bretrieval\b|\bvector\b|\blong-context\b|\blost-in-the-middle\b|\bgeo\b|生成式引擎|搜索|检索|上下文)/.test(text)) {
    addComparison(links, seen, "scira-vs-exa", lang);
    addComparison(links, seen, "undermind-vs-asta", lang);
  }
  if (/(\bagent\b|\bagentic\b|\bmcp\b|\bswarm\b|\bsandbox\b|\bworkflow\b|智能体|工作流|沙箱)/.test(text)) {
    addComparison(links, seen, "sim-vs-velozity", lang);
  }
  if (/(\bmemory\b|\bknowledge\b|\bnotes\b|\bmeeting\b|记忆|知识|笔记|会议)/.test(text)) {
    addComparison(links, seen, "granola-vs-tucky", lang);
  }
  if (/(\blocal\b|\bedge-ai\b|\bwebgpu\b|\bon-device\b|\bquantization\b|\bslm\b|本地|端侧|量化)/.test(text)) {
    addComparison(links, seen, "msty-vs-enconvo", lang);
  }
  if (/(\bvoice\b|\baudio\b|\bspeech\b|语音|音频|变声)/.test(text)) {
    addComparison(links, seen, "aqua-voice-vs-willow-voice", lang);
  }
  if (/(\bopus\b|\bsonnet\b)/.test(text)) {
    addComparison(links, seen, "opus-5-6-vs-sonnet-5-6", lang);
  }
  if (/(\bgemini\b|\bhelium\b|\bhydrogen\b)/.test(text)) {
    addComparison(links, seen, "gemini-hydrogen-vs-helium", lang);
  }

  return links.slice(0, 4);
}
