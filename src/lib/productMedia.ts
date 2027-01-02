/** Verified product imagery and NavoKit tool examples. Provenance: docs/product-media-sources.md. */
import type { ProductMedia } from "@/types/catalog";
import { knowledgeMedia } from "./catalog-expansion/knowledge-media";
import { creativeMedia } from "./catalog-expansion/creative-media";
import { builderMedia } from "./catalog-expansion/builders-media";

export const productMedia: Record<string, ProductMedia> = {
  ...creativeMedia,
  ...builderMedia,
  ...knowledgeMedia,
  "markdown-to-image": {
    image: "/images/tool-examples/markdown-social-card.png",
    imageAlt: {
      en: "A NavoKit Markdown to Image export with a heading, bullet list, and NavoKit signature.",
      zh: "Markdown 转图片导出示例，包含标题、列表和 NavoKit 品牌标识。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/markdown-to-image",
    imageSourceUrl: "/images/tool-examples/markdown-social-card.png",
    checkedAt: "2026-10-09",
  },
  "chatgpt-to-word": {
    image: "/images/tool-examples/chatgpt-to-word-card.png",
    imageAlt: {
      en: "NavoKit ChatGPT & DeepSeek to Word converter turning Markdown and LaTeX math into an editable Word (.docx) document with OMML equations and bordered tables.",
      zh: "NavoKit ChatGPT / DeepSeek 公式转 Word 示例，将 Markdown 与 LaTeX 公式导出为可编辑原生 OMML 公式与规整表格的 .docx 文档。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/chatgpt-to-word",
    imageSourceUrl: "/images/tool-examples/chatgpt-to-word-card.png",
    checkedAt: "2027-01-02",
  },
  "chatgpt-table-to-excel": {
    image: "/images/tool-examples/chatgpt-table-to-excel-card.png",
    imageAlt: {
      en: "NavoKit ChatGPT Table to Excel preview showing multiple detected AI tables exported into separate .xlsx worksheets.",
      zh: "NavoKit ChatGPT 表格转 Excel 示例，展示自动提取多张表格并分 Sheet 导出无水印 .xlsx 工作簿。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/chatgpt-table-to-excel",
    imageSourceUrl: "/images/tool-examples/chatgpt-table-to-excel-card.png",
    checkedAt: "2027-01-02",
  },
  "ai-text-cleaner": {
    image: "/images/tool-examples/ai-text-cleaner-card.png",
    imageAlt: {
      en: "NavoKit AI Watermark & Markdown Cleaner using Unicode X-Ray to spot U+200B zero-width spaces and strip Markdown formatting locally.",
      zh: "NavoKit AI 隐形字符与 Markdown 净化器示例，展示 Unicode X 光透视零宽空格并输出干净纯文本。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/ai-text-cleaner",
    imageSourceUrl: "/images/tool-examples/ai-text-cleaner-card.png",
    checkedAt: "2027-01-02",
  },
  "claude-md-generator": {
    image: "/images/tool-examples/claude-md-generator-card.png",
    imageAlt: {
      en: "NavoKit CLAUDE.md & AGENTS.md Generator exporting matching instructions for Claude Code, Codex, and Cursor.",
      zh: "NavoKit CLAUDE.md & AGENTS.md 生成器示例，一次配置同步输出 Claude Code、Codex 与 Cursor 项目指令文件。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/claude-md-generator",
    imageSourceUrl: "/images/tool-examples/claude-md-generator-card.png",
    checkedAt: "2027-01-02",
  },
  "llm-vram-calculator": {
    image: "/images/tool-examples/llm-vram-calculator-card.png",
    imageAlt: {
      en: "NavoKit LLM VRAM & GPU Calculator breaking down model weights, KV cache, and hardware fit across NVIDIA GPUs and Apple Silicon Macs.",
      zh: "NavoKit 本地大模型 VRAM 显存计算器示例，拆解权重、KV Cache 与显卡及 Mac 统一内存适配度。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/llm-vram-calculator",
    imageSourceUrl: "/images/tool-examples/llm-vram-calculator-card.png",
    checkedAt: "2027-01-02",
  },
  "claude-limit-calculator": {
    image: "/images/tool-examples/claude-limit-calculator-card.png",
    imageAlt: {
      en: "NavoKit Claude Weekly Limit & Plan Calculator comparing Pro ($20), Max ($100), and Ultra ($200) session and weekly capacities.",
      zh: "NavoKit Claude 限额与套餐划算度计算器示例，对照 Pro、Max 与 Ultra 滚动窗口及每周容量。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/claude-limit-calculator",
    imageSourceUrl: "/images/tool-examples/claude-limit-calculator-card.png",
    checkedAt: "2027-01-02",
  },
  "json-to-toon": {
    image: "/images/tool-examples/json-to-toon-card.png",
    imageAlt: {
      en: "NavoKit JSON to TOON Converter compressing repeated JSON object keys into compact tabular TOON syntax to save prompt tokens.",
      zh: "NavoKit JSON 转 TOON 转换器示例，将重复键名 JSON 数组压缩为紧凑 TOON 格式并实时测算 Token 节省率。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/json-to-toon",
    imageSourceUrl: "/images/tool-examples/json-to-toon-card.png",
    checkedAt: "2027-01-02",
  },
  "mermaid-to-image": {
    image: "/images/tool-examples/mermaid-diagram-card.png",
    imageAlt: {
      en: "A NavoKit Mermaid to Image diagram showing browser-local export to 2x PNG and vector SVG.",
      zh: "Mermaid 转图片工具示例，展示浏览器本地渲染并导出 2x PNG 与矢量 SVG。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/mermaid-to-image",
    imageSourceUrl: "/images/tool-examples/mermaid-diagram-card.png",
    checkedAt: "2026-11-21",
  },
  "ai-word-checker": {
    image: "/images/tool-examples/ai-word-checker-card.png",
    imageAlt: {
      en: "NavoKit AI Buzzword Checker highlighting overused Claude words like honest take, delve, load-bearing, and tapestry with plain replacements.",
      zh: "NavoKit AI 味/套话检测器界面示例，高亮标出高频 AI 套话并给出人话替换建议。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/ai-word-checker",
    imageSourceUrl: "/images/tool-examples/ai-word-checker-card.png",
    checkedAt: "2026-11-22",
  },
  "ai-social-booster": {
    image: "/images/tool-examples/social-workspace-launch.png",
    imageAlt: {
      en: "NavoKit's social writing workspace showing a product launch brief beside editable drafts for several platforms.",
      zh: "AI 社媒文案工作区示例，左侧为产品发布需求，右侧为不同平台的文案草稿。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/ai-social-booster",
    imageSourceUrl: "/images/tool-examples/social-workspace-launch.png",
    checkedAt: "2026-10-09",
  },
  "free-ai-video-generator": {
    image: "/products/free-ai-video-generator/preview.jpg",
    imageAlt: {
      en: "A frame from NavoKit's saved AI video example of a red fox walking through a snowy forest.",
      zh: "AI 视频生成器现有样片画面：一只红狐穿过积雪森林。",
    },
    sourceUrl: "https://www.navokit.com/en/tools/free-ai-video-generator",
    imageSourceUrl: "/images/tool-examples/ai-video-red-fox.mp4",
    checkedAt: "2026-10-09",
  },
  voicewarp: {
    logo: "/products/voicewarp/logo.png",
    logoAlt: "VoiceWarp",
    image: "/products/voicewarp/preview.png",
    imageAlt: {
      en: "VoiceWarp online voice changer interface showing 22 sound effect presets and live microphone controls.",
      zh: "VoiceWarp 免费在线变声器主界面，展示 22 种声音预设与麦克风实时调节面板。",
    },
    sourceUrl: "https://voicewarp.ai",
    imageSourceUrl: "https://voicewarp.ai",
    checkedAt: "2026-10-26",
  },
  "shift-calendar-alarm": {
    logo: "/products/shift-calendar-alarm/logo.png",
    logoAlt: "Shift Calendar Alarm",
    image: "/products/shift-calendar-alarm/preview.jpg",
    imageAlt: {
      en: "Shift Calendar Alarm showing a monthly shift calendar and synced upcoming iPhone alarms.",
      zh: "班表闹钟展示的月度轮班日历与已自动同步的 iPhone 原生闹钟列表。",
    },
    sourceUrl: "https://shift-calendar-alarm.pages.dev/",
    imageSourceUrl: "https://shift-calendar-alarm.pages.dev/assets/og/en.jpg",
    checkedAt: "2026-10-19",
  },
  yonaris: {
    logo: "/products/yonaris/logo.png",
    logoAlt: "Yonaris",
    image: "/products/yonaris/preview.png",
    imageAlt: {
      en: "Yonaris AI visibility dashboard comparing AI answers with product truth records.",
      zh: "Yonaris AI 可见度诊断界面，对照 AI 回答与结构化产品事实依据。",
    },
    sourceUrl: "https://yonaris.com/",
    imageSourceUrl: "https://yonaris.com/",
    checkedAt: "2026-10-19",
  },
  railmystery: {
    logo: "/products/railmystery/logo.png",
    logoAlt: "RailMystery",
    image: "/products/railmystery/preview.png",
    imageAlt: {
      en: "RailMystery’s official tabletop investigation terminal and mobile detective interface.",
      zh: "RailMystery 官方剧本杀推理解谜大屏终端与手机探员交互界面。",
    },
    sourceUrl: "https://railmystery.onrender.com/presale/",
    imageSourceUrl: "https://railmystery.onrender.com/presale/",
    checkedAt: "2026-10-16",
  },
  pexo: {
    logo: "/products/pexo/logo.png",
    logoAlt: "Pexo",
    image: "/products/pexo/preview.webp",
    imageAlt: {
      en: "Pexo's official demonstration of commenting on a video, with a preview and timeline.",
      zh: "Pexo 官网演示画面：在视频预览和时间轴旁通过批注提出修改。",
    },
    sourceUrl: "https://pexo.ai/",
    imageSourceUrl: "https://pexo.ai/_next/static/media/refine.97b9dd69.webp",
    checkedAt: "2026-10-09",
  },
  tucky: {
    logo: "/products/tucky/logo.png",
    logoAlt: "Tucky",
    image: "/products/tucky/preview.webp",
    imageAlt: {
      en: "Tucky's official screenshot of an open note and other notes docked to the Mac screen edge.",
      zh: "Tucky 官网截图：桌面上展开的笔记，以及停靠在 Mac 屏幕边缘的其他笔记。",
    },
    sourceUrl: "https://tucky.io/",
    imageSourceUrl: "https://tucky.io/2.webp",
    checkedAt: "2026-10-09",
  },
  velozity: {
    logo: "/products/velozity/logo.png",
    logoAlt: "Velozity",
    image: "/products/velozity/preview.webp",
    imageAlt: {
      en: "Velozity's official product image showing a shared office with cabins for people and agents.",
      zh: "Velozity 官方产品图：人与 Agent 在包含独立房间的共享办公室中协作。",
    },
    sourceUrl: "https://getvelozity.com/",
    imageSourceUrl: "https://getvelozity.com/assets/meta/og-card-v3.png",
    checkedAt: "2026-10-09",
  },
  rill: {
    logo: "/products/rill/logo.png",
    logoAlt: "Rill Browser",
    image: "/products/rill/preview.webp",
    imageAlt: {
      en: "Rill's official browser screenshot with grouped tabs, project activity, and tasks from coding agents.",
      zh: "Rill 官网浏览器截图，展示分组标签页、项目活动与编程 Agent 的任务。",
    },
    sourceUrl: "https://rill.love/",
    imageSourceUrl: "https://rill.love/assets/shots/hero-1680.jpg",
    checkedAt: "2026-10-09",
  },
};
