import type { CatalogProduct, Locale, ProductCategory, ProductCategoryId } from "@/types/catalog";

const categories: Array<[ProductCategoryId, string, string, string, string]> = [
  ["assistants", "General assistants", "通用助手", "Conversational help for everyday tasks.", "通过对话处理日常任务。"],
  ["image-design", "Image generation", "图像生成", "Generate and refine visual ideas.", "生成与调整图像、视觉创意。"],
  ["video", "Video creation", "视频创作", "Create, edit, and tell stories with video.", "制作、编辑视频，用影像表达想法。"],
  ["audio", "Audio tools", "音频处理", "Create, transcribe, and work with sound.", "生成、转写与处理音频。"],
  ["coding", "Development", "编程开发", "Build, understand, and improve software.", "构建、理解与改进软件。"],
  ["search-research", "Intelligent search", "智能搜索", "Find relevant information and answers.", "查找相关信息与答案。"],
  ["knowledge-management", "Knowledge management", "知识管理", "Capture, connect, and retrieve your knowledge.", "记录、连接与检索自己的知识。"],
  ["writing", "Writing assistance", "写作辅助", "Draft, edit, and shape your words.", "起草、编辑与打磨文字。"],
  ["hardware", "Smart hardware", "智能硬件", "Discover AI experiences beyond the screen.", "探索屏幕之外的智能设备。"],
  ["companions", "Virtual companions", "虚拟陪伴", "Explore interactive characters and companions.", "探索可交互的虚拟角色与陪伴体验。"],
  ["agents-automation", "Agent builders", "Agent 构建", "Build agents and connect their workflows.", "构建 Agent，连接任务与工作流。"],
  ["productivity", "Productivity", "效率工具", "Make everyday work easier to finish.", "让日常工作更容易完成。"],
  ["3d-generation", "3D generation", "3D 生成", "Create models, scenes, and spatial ideas.", "创作模型、场景与空间内容。"],
  ["research", "Research assistance", "科研辅助", "Work with papers, evidence, and research data.", "辅助处理论文、证据与研究数据。"],
  ["other", "Other products", "其他类型", "Explore products that cross familiar categories.", "发现现有分类之外的新产品。"],
];

export function getProductCategories(lang: Locale): ProductCategory[] {
  return categories.map(([id, en, zh, enDescription, zhDescription]) => ({
    id,
    name: lang === "zh" ? zh : en,
    description: lang === "zh" ? zhDescription : enDescription,
  }));
}

export function getProductHref(product: Pick<CatalogProduct, "slug" | "internalPath">, lang: Locale) {
  return `/${lang}${product.internalPath ?? `/tools/${product.slug}`}`;
}

export function getProductKindLabel(kind: CatalogProduct["kind"], lang: Locale) {
  const labels = {
    app: ["Application", "应用"],
    api: ["API service", "API 服务"],
    "open-source": ["Open source", "开源项目"],
    hardware: ["Hardware", "硬件设备"],
    utility: ["NavoKit tool", "站内工具"],
  };
  return labels[kind][lang === "zh" ? 1 : 0];
}

export const PRODUCT_TASK_ALIASES: Record<string, string> = {
  "chatgpt-to-word": "docx word omml latex equation math deepseek 公式 论文 文档 导出",
  "chatgpt-table-to-excel": "xlsx excel csv tsv sheet spreadsheet 表格 多表 导出",
  "ai-text-cleaner": "unicode watermark zero-width u+200b nbsp markdown clean 隐形字符 零宽 水印 净化 去格式",
  "ai-word-checker": "buzzword cliche delve tapestry claude prompt ai味 套话 腔调 润色",
  "claude-md-generator": "claude.md agents.md cursorrules codex cursor 编程规范 配置",
  "mermaid-to-image": "mermaid flowchart sequence diagram svg png 流程图 时序图 架构图",
  "markdown-to-image": "markdown png card poster chatgpt 长图 卡片 海报 转图",
  "llm-vram-calculator": "vram gpu 4090 5090 h100 mac ollama llama qwen deepseek 显存 显卡 本地部署",
  "claude-limit-calculator": "claude pro max ultra 5-hour weekly quota limit 限额 额度 套餐 封顶",
  "json-to-toon": "json toon token compress prompt 压缩 省token",
  "free-ai-video-generator": "video prompt clip 短视频 文生视频",
  "ai-social-booster": "social post x linkedin 小红书 社媒 文案",
};

export function getPricingLabel(pricing: CatalogProduct["pricing"], lang: Locale) {
  const labels = {
    free: ["Free", "免费"],
    freemium: ["Free + paid options", "免费 / 可选付费"],
    paid: ["Paid", "付费"],
    varies: ["See official pricing", "查看官方定价"],
  };
  return labels[pricing][lang === "zh" ? 1 : 0];
}
