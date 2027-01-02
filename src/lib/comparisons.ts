import { getCatalogProduct, getCatalogProducts, type CatalogProduct, type Locale, type ProductCategoryId } from "./catalog";

export interface ComparisonFaq {
  question: string;
  answer: string;
}

export interface ComparisonCopy {
  metaDescription?: string;
  verdict: string;
  chooseAIf: string[];
  chooseBIf: string[];
  faqs: ComparisonFaq[];
}

export interface ProductComparisonPair {
  kind?: "product";
  id: string;
  leftSlug: string;
  rightSlug: string;
  categoryId: ProductCategoryId;
  en: ComparisonCopy;
  zh: ComparisonCopy;
}

export interface ModelSpecRow {
  labelEn: string;
  labelZh: string;
  leftEn: string;
  leftZh: string;
  rightEn: string;
  rightZh: string;
}

export interface ModelComparisonPair {
  kind: "model";
  id: string;
  verifiedAt: string;
  left: { name: string; vendor: string; officialUrl: string };
  right: { name: string; vendor: string; officialUrl: string };
  relatedToolSlug: string;
  sources: string[];
  specs: ModelSpecRow[];
  en: ComparisonCopy;
  zh: ComparisonCopy;
}

export type ComparisonPair = ProductComparisonPair | ModelComparisonPair;

export const MODEL_COMPARISONS: ModelComparisonPair[] = [
  {
    kind: "model",
    id: "opus-5-6-vs-sonnet-5-6",
    verifiedAt: "2027-01-02",
    left: { name: "Claude Opus 5.6", vendor: "Anthropic", officialUrl: "https://www.anthropic.com/claude" },
    right: { name: "Claude Sonnet 5.6", vendor: "Anthropic", officialUrl: "https://www.anthropic.com/claude" },
    relatedToolSlug: "claude-limit-calculator",
    sources: ["https://www.anthropic.com/claude", "https://www.anthropic.com/pricing"],
    specs: [
      { labelEn: "API Input Price", labelZh: "API 输入价格", leftEn: "$4.00 / 1M tokens", leftZh: "$4.00 / 百万 Token", rightEn: "$2.00 / 1M tokens", rightZh: "$2.00 / 百万 Token" },
      { labelEn: "API Output Price", labelZh: "API 输出价格", leftEn: "$20.00 / 1M tokens", leftZh: "$20.00 / 百万 Token", rightEn: "$10.00 / 1M tokens", rightZh: "$10.00 / 百万 Token" },
      { labelEn: "Prompt Cache Read", labelZh: "提示词缓存读取", leftEn: "$0.20 / 1M tokens", leftZh: "$0.20 / 百万 Token", rightEn: "$0.10 / 1M tokens", rightZh: "$0.10 / 百万 Token" },
      { labelEn: "Context Window", labelZh: "上下文窗口", leftEn: "1,000,000 tokens", leftZh: "100 万 Token", rightEn: "1,000,000 tokens", rightZh: "100 万 Token" },
      { labelEn: "Max Output", labelZh: "最大输出长度", leftEn: "128,000 tokens", leftZh: "128,000 Token", rightEn: "128,000 tokens", rightZh: "128,000 Token" },
      { labelEn: "Batch API Discount", labelZh: "批处理 API 折扣", leftEn: "50% off input & output", leftZh: "输入与输出均享 5 折", rightEn: "50% off input & output", rightZh: "输入与输出均享 5 折" },
    ],
    en: {
      verdict: "Claude Opus 5.6 ($4/$20 per 1M tokens) and Claude Sonnet 5.6 ($2/$10 per 1M tokens) share the same 1M-token context window, 128K max output, and adaptive thinking. Sonnet 5.6 costs half as much per token and handles everyday coding and writing well. Opus 5.6 earns its 2x price on hard system architecture reviews, tricky bugs, and high-stakes decisions.",
      chooseAIf: [
        "You are tackling complex multi-file refactors, hard-to-trace bugs, or high-stakes architecture reviews.",
        "Getting the right answer on the first try matters more than paying 2x per token.",
      ],
      chooseBIf: [
        "You run frequent Claude Code edits, routine feature work, or API pipelines where cutting token costs in half ($2/$10) adds up fast.",
        "You want your Claude Pro or Max weekly limit to stretch roughly twice as far.",
      ],
      faqs: [
        { question: "How much more expensive is Claude Opus 5.6 than Sonnet 5.6?", answer: "Opus 5.6 costs exactly twice as much per token on the API: $4.00 input / $20.00 output per 1M tokens vs. $2.00 input / $10.00 output for Sonnet 5.6. Prompt cache reads are $0.20 vs. $0.10 per 1M tokens." },
        { question: "Do both Opus 5.6 and Sonnet 5.6 support a 1M context window?", answer: "Yes. Both models support a 1,000,000-token context window, 128,000 max output tokens, and 50% Batch API discounts." },
      ],
    },
    zh: {
      verdict: "Claude Opus 5.6（$4 / $20 每百万 Token）与 Sonnet 5.6（$2 / $10 每百万 Token）共享同样的 100 万上下文窗口、128K 最大输出与自适应思考机制。Sonnet 5.6 单价恰好便宜一半，是日常编码与写作的默认主力；Opus 5.6 适合在复杂系统架构审查、疑难排错与高价值深度综合时按需切换。",
      chooseAIf: [
        "正在攻克跨文件底层架构重构、棘手根因排错或高风险深度方案评审。",
        "一次做对的准确率价值远高于 2 倍 Token 成本与略慢的响应时间。",
      ],
      chooseBIf: [
        "日常高频运行 Claude Code 编码、常规功能迭代或生产级 API 流水线，单价减半（$2/$10）复利极明显。",
        "希望在同样的 Claude Pro / Max 每周限额下跑出约 2 倍的有效对话轮次。",
      ],
      faqs: [
        { question: "Claude Opus 5.6 比 Sonnet 5.6 贵多少？", answer: "API 标价恰好是 2 倍：Opus 5.6 输入 $4 / 输出 $20（每百万 Token），Sonnet 5.6 输入 $2 / 输出 $10；提示词缓存读取分别为 $0.20 与 $0.10。" },
        { question: "两款模型都支持 100 万上下文吗？", answer: "是的，两者均支持 1,000,000 Token 上下文窗口、128,000 最大输出，且批处理 API 均享 50% 折扣。" },
      ],
    },
  },
  {
    kind: "model",
    id: "gemini-hydrogen-vs-helium",
    verifiedAt: "2027-01-02",
    left: { name: "Gemini Hydrogen", vendor: "Google DeepMind", officialUrl: "https://ai.google.dev/gemini-api/docs" },
    right: { name: "Gemini Helium", vendor: "Google DeepMind", officialUrl: "https://ai.google.dev/gemini-api/docs" },
    relatedToolSlug: "json-to-toon",
    sources: ["https://ai.google.dev/gemini-api/docs", "https://ai.google.dev/gemini-api/docs/pricing"],
    specs: [
      { labelEn: "Base API Input Price", labelZh: "基础输入定价", leftEn: "$1.50 / 1M tokens", leftZh: "$1.50 / 百万 Token", rightEn: "$1.50 / 1M tokens (same list)", rightZh: "$1.50 / 百万 Token（同标价）" },
      { labelEn: "Base API Output Price", labelZh: "基础输出定价", leftEn: "$7.50 / 1M tokens", leftZh: "$7.50 / 百万 Token", rightEn: "$7.50 / 1M tokens (~40% fewer tokens used)", rightZh: "$7.50 / 百万 Token（默认输出少 >40%）" },
      { labelEn: "Shared Context Window", labelZh: "共享上下文窗口", leftEn: "1,048,576 tokens (1M)", leftZh: "1,048,576 Token (1M)", rightEn: "1,048,576 tokens (1M)", rightZh: "1,048,576 Token (1M)" },
      { labelEn: "Thinking Controls", labelZh: "思考深度档位", leftEn: "Standard tiers", leftZh: "标准档位", rightEn: "5 levels (minimal, low, medium, high, xhigh)", rightZh: "5 档精细可调（minimal 至 xhigh）" },
      { labelEn: "Agentic Coding Cost", labelZh: "Agent 实战总成本", leftEn: "Baseline (more redundant reads)", leftZh: "基准（存在较多冗余读取）", rightEn: "~20%–30% lower per completed task", rightZh: "单任务实测成本再降约 20%–30%" },
      { labelEn: "Batch / Flex Tier", labelZh: "批处理与免费层", leftEn: "50% off + AI Studio free tier", leftZh: "5 折批处理 + AI Studio 免费层", rightEn: "50% off + AI Studio free tier", rightZh: "5 折批处理 + AI Studio 免费层" },
    ],
    en: {
      verdict: "Gemini Helium is Google DeepMind's direct mid-December 2026 upgrade over Gemini Hydrogen at the exact same list price ($1.50 input / $7.50 output per 1M tokens, 1M context). Helium writes over 40% fewer output tokens by default, adds a `minimal` thinking level, and improves 256K–1M long-context recall. In practice, switching from Hydrogen to Helium cuts per-task spend by about 20% to 30%.",
      chooseAIf: [
        "You have a locked production test suite tuned specifically to Gemini Hydrogen and have not yet finished testing Helium.",
      ],
      chooseBIf: [
        "You are starting a new project or want 20% to 30% lower real-world coding costs at the same per-token price.",
        "You want flexible speed and depth controls (`minimal` through `xhigh` thinking levels) or stronger recall across 256K–1M tokens.",
      ],
      faqs: [
        { question: "Is Gemini Helium more expensive than Gemini Hydrogen?", answer: "No. Both share the same $1.50 input / $7.50 output per 1M tokens base rate. Helium is usually cheaper in real use because it writes over 40% fewer output tokens per task." },
        { question: "What is the biggest practical upgrade in Gemini Helium?", answer: "Better token efficiency and cleaner tool use: 5 thinking levels (including `minimal` for fast, high-volume calls), fewer redundant file reads, and higher accuracy across 256K–1M long contexts." },
      ],
    },
    zh: {
      verdict: "Gemini Helium 是 Google DeepMind 于 2026 年 12 月中旬推出的 Hydrogen 直接升级版，两者保持完全相同的 API 标价（输入 $1.50 / 输出 $7.50 每百万 Token，共享 1M 上下文）。但由于 Helium 默认输出 Token 减少超 40%、新增 `minimal` 到 `xhigh` 共 5 档思考控制并大幅提升 256K–1M 长上下文检索精度，实战单任务成本反而比 Hydrogen 低约 20%–30%。",
      chooseAIf: [
        "生产环境已有严格锁定 Hydrogen 输出分布的评测基线，尚未完成 Helium 回归验证。",
      ],
      chooseBIf: [
        "新项目选型或希望在同等标价下将 Agent 编码与多步子代理的实际账单压低 20%–30%。",
        "需要从 `minimal`（极速低延迟）到 `xhigh`（深度推理）的精细档位控制，以及更稳的百万上下文检索能力。",
      ],
      faqs: [
        { question: "Gemini Helium 比 Hydrogen 贵吗？", answer: "不贵，两者标价完全相同（输入 $1.50 / 输出 $7.50 每百万 Token），而且 Helium 输出更精简，实际完成同一任务的费用更低。" },
        { question: "从 Hydrogen 切到 Helium 最明显的体感变化是什么？", answer: "无谓的重复读文件和冗余输出大幅减少，新增 `minimal` 档位适合高并发轻量任务，256K–1M 长上下文导航准确度明显跃升。" },
      ],
    },
  },
  {
    kind: "model",
    id: "gpt-6-3-astra-vs-opus-5-6",
    verifiedAt: "2027-01-02",
    left: { name: "GPT-6.3 Astra", vendor: "OpenAI", officialUrl: "https://openai.com/api/pricing/" },
    right: { name: "Claude Opus 5.6", vendor: "Anthropic", officialUrl: "https://www.anthropic.com/pricing" },
    relatedToolSlug: "claude-md-generator",
    sources: ["https://openai.com/api/pricing/", "https://www.anthropic.com/pricing"],
    specs: [
      { labelEn: "API Input Price", labelZh: "API 输入价格", leftEn: "$8.00 / 1M tokens", leftZh: "$8.00 / 百万 Token", rightEn: "$4.00 / 1M tokens", rightZh: "$4.00 / 百万 Token" },
      { labelEn: "API Output Price", labelZh: "API 输出价格", leftEn: "$40.00 / 1M tokens", leftZh: "$40.00 / 百万 Token", rightEn: "$20.00 / 1M tokens", rightZh: "$20.00 / 百万 Token" },
      { labelEn: "Context Window", labelZh: "上下文窗口", leftEn: "~1.05M total (~922K input)", leftZh: "约 105 万（输入约 92.2 万）", rightEn: "1,000,000 tokens (128K out)", rightZh: "100 万（最大输出 128K）" },
      { labelEn: "Native Modalities", labelZh: "原生多模态能力", leftEn: "Text, image, audio & video", leftZh: "文本、图像、音频与视频原生理解", rightEn: "Text, vision & PDFs", rightZh: "文本、视觉与 PDF 文档" },
      { labelEn: "Long-Horizon Runs", labelZh: "长时自主运行", leftEn: "Persistent agent mode (up to 24h)", leftZh: "支持 Persistent 长时模式（最长 24h）", rightEn: "Always-on adaptive thinking + Claude Code", rightZh: "自适应思考 + Claude Code 深度协同" },
    ],
    en: {
      verdict: "GPT-6.3 Astra ($8/$40 per 1M) and Claude Opus 5.6 ($4/$20 per 1M) are the top December 2026 flagships. GPT-6.3 Astra leads on native audio and video understanding plus multi-hour persistent agent runs. Claude Opus 5.6 costs half as much per token on the API and fits tightly with Claude Code for large-repo engineering.",
      chooseAIf: [
        "Your work needs native audio and video understanding alongside coding and reasoning.",
        "You run long autonomous tasks (up to 24 hours in persistent mode) inside OpenAI's Codex and API ecosystem.",
      ],
      chooseBIf: [
        "You want top-tier coding, writing, and system design at half the API token price ($4/$20 vs. $8/$40).",
        "Your team already uses Claude Code, CLAUDE.md workflows, and Anthropic prompt caching ($0.20/1M reads).",
      ],
      faqs: [
        { question: "How do GPT-6.3 Astra and Claude Opus 5.6 compare on API pricing?", answer: "Claude Opus 5.6 lists at $4.00 input / $20.00 output per 1M tokens, which is exactly half of GPT-6.3 Astra's $8.00 input / $40.00 output rate." },
        { question: "Which model supports native audio and video inputs?", answer: "GPT-6.3 Astra handles native text, image, audio, and video inputs. Claude Opus 5.6 focuses on text, code, images, and PDFs." },
      ],
    },
    zh: {
      verdict: "GPT-6.3 Astra（$8 / $40 每百万 Token）与 Claude Opus 5.6（$4 / $20 每百万 Token）是 2026 年底的两大旗舰对手。GPT-6.3 Astra 的核心护城河在于原生音视频多模态与最长 24 小时的 Persistent 长时自主运行；Claude Opus 5.6 则以一半的 API 单价提供顶级代码架构与文档推理能力，并与 Claude Code 生态深度咬合。",
      chooseAIf: [
        "业务强依赖原生音频、视频与复杂工程图纸的多模态联合理解。",
        "需要在 Codex / OpenAI 生态下执行多小时持续推进的 Persistent 自主工程任务。",
      ],
      chooseBIf: [
        "希望以一半的 API 单价（$4/$20 vs $8/$40）获取旗舰级代码审查、系统设计与长文综合质量。",
        "团队深度使用 Claude Code、CLAUDE.md 规范以及 $0.20/1M 的低价提示词缓存。",
      ],
      faqs: [
        { question: "GPT-6.3 Astra 和 Claude Opus 5.6 的 API 价格差多少？", answer: "Claude Opus 5.6 标价（$4 输入 / $20 输出）恰好是 GPT-6.3 Astra（$8 输入 / $40 输出）的一半。" },
        { question: "两款旗舰的上下文窗口有多大？", answer: "两者都在百万级别：GPT-6.3 Astra 约 105 万总上下文（约 92.2 万输入），Claude Opus 5.6 为 100 万上下文（128K 最大输出）。" },
      ],
    },
  },
  {
    kind: "model",
    id: "claude-max-vs-ultra",
    verifiedAt: "2027-01-02",
    left: { name: "Claude Max ($100/mo)", vendor: "Anthropic", officialUrl: "https://claude.ai/pricing" },
    right: { name: "Claude Ultra ($200/mo)", vendor: "Anthropic", officialUrl: "https://claude.ai/pricing" },
    relatedToolSlug: "claude-limit-calculator",
    sources: ["https://claude.ai/pricing", "https://www.anthropic.com/pricing"],
    specs: [
      { labelEn: "Monthly Price", labelZh: "月订阅费用", leftEn: "$100 / month", leftZh: "$100 / 月", rightEn: "$200 / month (formerly Max 20x)", rightZh: "$200 / 月（原 Max 20x 档位）" },
      { labelEn: "Weekly Usage Multiplier", labelZh: "每周上限倍数", leftEn: "5x Claude Pro baseline", leftZh: "Claude Pro 基准的 5 倍", rightEn: "10x Claude Pro baseline", rightZh: "Claude Pro 基准的 10 倍" },
      { labelEn: "5-Hour Rolling Window", labelZh: "5 小时滚动窗口限制", leftEn: "5x Pro limit (still enforced)", leftZh: "Pro 的 5 倍（仍会触发 5h 限流）", rightEn: "Removed for verified accounts", rightZh: "已验证账号完全取消 5 小时限流" },
      { labelEn: "Included API Credits", labelZh: "附赠 API 平台额度", leftEn: "$100 / month", leftZh: "$100 / 月", rightEn: "$200 / month", rightZh: "$200 / 月" },
      { labelEn: "Shared Across Surfaces", labelZh: "共享使用端", leftEn: "Web, Mobile, Desktop & Claude Code", leftZh: "网页、移动端、桌面端与 Claude Code 共用", rightEn: "Web, Mobile, Desktop & Claude Code", rightZh: "网页、移动端、桌面端与 Claude Code 共用" },
    ],
    en: {
      verdict: "Claude Max ($100/mo) gives 5x Pro usage on both 5-hour and weekly limits plus $100 in API credits. That is plenty for most full-time developers mixing Sonnet 5.6 and Opus 5.6. Claude Ultra ($200/mo) doubles weekly capacity to 10x and API credits to $200, and removes the 5-hour session cap for verified accounts so long coding days never stall mid-sprint.",
      chooseAIf: [
        "You hit Pro limits every day in Claude Code, but 5x capacity covers your normal workdays without mid-afternoon lockouts.",
        "You use Sonnet 5.6 for routine edits and save Opus 5.6 for hard architecture and review tasks.",
      ],
      chooseBIf: [
        "You run long, non-stop Opus 5.6 and Claude Code sessions where a 5-hour lockout costs more than $100/mo in broken focus.",
        "You already spend close to $200/mo on Anthropic API credits and want 10x weekly subscription access included.",
      ],
      faqs: [
        { question: "Does Claude Ultra really have no 5-hour usage limit?", answer: "Yes, for verified accounts. Anthropic removes the 5-hour rolling session cap on Claude Ultra, so you can keep working until you reach your 10x weekly limit." },
        { question: "How can I check whether Max or Ultra fits my actual Claude Code hours?", answer: "Use NavoKit's free browser-local Claude Weekly Limit Calculator to test your daily turns, context size, and Opus vs. Sonnet mix." },
      ],
    },
    zh: {
      verdict: "Claude Max（$100/月）提供 5 倍于 Pro 的 5 小时与每周额度及 $100 API 额度，已足够覆盖大多数将 Sonnet 5.6 与 Opus 5.6 搭配使用的全职开发者。Claude Ultra（$200/月）除了将每周上限翻倍到 10x、API 额度升至 $200 外，最值钱的差异是为已验证账号彻底取消 5 小时滚动会话锁，杜绝全天高强度编码中途被强制中断。",
      chooseAIf: [
        "Pro 额度每天都不够用，但升到 5 倍后配合 Sonnet 5.6 主力 + Opus 5.6 复核已很少触顶。",
        "追求更高的日常开发性价比，不需要连续 6–8 小时不间断跑满 Opus 5.6。",
      ],
      chooseBIf: [
        "每天连续数小时重度跑 Claude Code / 多 Agent 任务，下午突然弹 5 小时冷却锁的隐性时间损失远超 $100。",
        "你本来每月就会消耗接近 $200 的 Anthropic API 额度，希望顺带把 10x 周额度收入囊中。",
      ],
      faqs: [
        { question: "Claude Ultra 真的没有 5 小时限流了吗？", answer: "根据官方规则，已验证账号的 Claude Ultra 取消了 5 小时滚动窗口限制，只要总消耗未触及 10x 每周上限即可连续使用不中断。" },
        { question: "怎么快速测算自己该买 Pro、Max 还是 Ultra？", answer: "可直接打开站内免费的「Claude 限额与套餐计算器」，输入你的每日提问轮次、上下文重量和 Opus 占比即可测出适配档位。" },
      ],
    },
  },
];

export const COMPARISON_PAIRS: ProductComparisonPair[] = [
  {
    id: "aqua-voice-vs-willow-voice",
    leftSlug: "aqua-voice",
    rightSlug: "willow-voice",
    categoryId: "audio",
    en: {
      metaDescription: "Compare Aqua Voice and Willow Voice for dictation on Mac and Windows. See how iPhone support, formatting, and custom vocabulary fit your writing habits.",
      verdict: "Both Aqua Voice and Willow Voice turn speech into clean typed text across macOS and Windows. The main documented difference is mobile coverage: Willow Voice also lists iOS support, while Aqua Voice focuses on desktop dictation across macOS and Windows.",
      chooseAIf: [
        "Your primary workflow is desktop-first dictation on macOS or Windows.",
        "You want fast speech-to-text across everyday desktop writing apps.",
      ],
      chooseBIf: [
        "You want voice dictation across macOS, Windows, and iOS devices.",
        "You frequently draft messages or notes on iPhone in addition to desktop.",
      ],
      faqs: [
        { question: "What is the biggest platform difference between Aqua Voice and Willow Voice?", answer: "Based on official product listings, both support macOS and Windows, while Willow Voice also lists iOS support." },
        { question: "Are Aqua Voice and Willow Voice free?", answer: "Both list variable pricing plans on their official websites; check each provider's current pricing page for free trial or tier limits." },
      ],
    },
    zh: {
      verdict: "Aqua Voice 与 Willow Voice 都主打跨应用的高效语音转文字输入，且均支持 macOS 与 Windows。两者在公开资料中最明显的平台差异在于移动端：Willow Voice 额外支持 iOS，而 Aqua Voice 聚焦桌面端听写体验。",
      chooseAIf: [
        "你的核心写作与沟通主要集中在 macOS 或 Windows 桌面端。",
        "希望在各类桌面应用中用自然口语快速输入干净文本。",
      ],
      chooseBIf: [
        "你需要在 macOS、Windows 与 iOS 之间保持一致的语音输入体验。",
        "经常在 iPhone 上口述消息、备忘或草稿。",
      ],
      faqs: [
        { question: "Aqua Voice 和 Willow Voice 在支持平台上有什么区别？", answer: "根据双方官网公开资料，两款产品均支持 macOS 和 Windows，其中 Willow Voice 还提供 iOS 端支持。" },
        { question: "这两款语音输入工具是免费的吗？", answer: "两者的定价方案均标注为按官网方案变化（varies），具体免费额度或订阅档位请以各自官网最新说明为准。" },
      ],
    },
  },
  {
    id: "flora-vs-krev",
    leftSlug: "flora",
    rightSlug: "krev",
    categoryId: "image-design",
    en: {
      metaDescription: "Compare FLORA and KREV for browser-based image and video creation. Explore how a shared canvas and product-focused workflows suit different creative teams.",
      verdict: "Both FLORA and KREV are web-based creative workspaces spanning image generation and video creation. Compare them based on how you structure visual production pipelines, multi-model exploration, and asset iteration inside the browser.",
      chooseAIf: [
        "You prefer an infinite visual canvas to connect image and video generation steps.",
        "You want to explore multiple visual variations side by side in a browser workspace.",
      ],
      chooseBIf: [
        "You want a browser-based creative workspace focused on visual image and video generation workflows.",
        "You want to compare output styles and workflow controls against node-canvas tools.",
      ],
      faqs: [
        { question: "Do FLORA and KREV require desktop installation?", answer: "No. Both FLORA and KREV are listed as Web applications that run in the browser." },
        { question: "Can both tools handle image and video workflows?", answer: "Yes. Both products are categorized under Image generation and Video creation in the NavoKit catalog." },
      ],
    },
    zh: {
      metaDescription: "对比 FLORA 与 KREV 在浏览器里制作图片和视频的不同方式。了解 FLORA 如何在共享画布上连接参考素材和创意分支，以及 KREV 如何结合商品照片与品牌信息制作广告素材，再根据团队协作方式和项目需求选择。",
      verdict: "FLORA 与 KREV 都是基于网页端运行的视觉创作工具，同时覆盖图像生成与视频创作两个场景。选型时可重点对比两者在画布编排、多模型切换与素材迭代上的交互方式。",
      chooseAIf: [
        "偏好在可视化节点画布上串联图像与视频生成步骤。",
        "需要在浏览器中并排对比多组视觉方案与风格迭代。",
      ],
      chooseBIf: [
        "希望在网页端直接完成图像与视频的创意生成工作流。",
        "想与节点画布型工具对比输出风格和工作流控制方式。",
      ],
      faqs: [
        { question: "FLORA 和 KREV 需要下载桌面客户端吗？", answer: "不需要，两者均标注为 Web 网页端应用，直接在浏览器中使用。" },
        { question: "两款产品都同时支持图像和视频吗？", answer: "是的，在 NavoKit 分类中两者均归属「图像生成」与「视频创作」。" },
      ],
    },
  },
  {
    id: "sloyd-vs-hyper3d-rodin",
    leftSlug: "sloyd",
    rightSlug: "hyper3d-rodin",
    categoryId: "3d-generation",
    en: {
      metaDescription: "Compare Sloyd and Hyper3D Rodin for 3D asset creation, from editing templates for game prototypes to generating models from text or reference images.",
      verdict: "Sloyd and Hyper3D Rodin both run in the browser for AI 3D generation. Compare them by your target pipeline: parametric/game-ready 3D asset workflows versus high-detail generative 3D modeling from prompts or images.",
      chooseAIf: [
        "You need fast, customizable 3D assets for games, prototypes, or interactive scenes.",
        "You prefer tweaking parameters and regenerating clean geometry in the browser.",
      ],
      chooseBIf: [
        "You want generative 3D models created from text or reference images.",
        "Your workflow prioritizes detailed mesh generation inside a web workspace.",
      ],
      faqs: [
        { question: "Do Sloyd and Hyper3D Rodin run on the web?", answer: "Yes. Both Sloyd and Hyper3D Rodin are listed as Web-based 3D generation tools." },
        { question: "Which category do both products belong to?", answer: "Both are listed under 3D generation in NavoKit." },
      ],
    },
    zh: {
      metaDescription: "用 Sloyd 还是 Hyper3D Rodin 制作 3D 资产？从游戏道具原型到基于参考图的建模，比较两款网页工具的模板调整、文字与图片输入、模型完善和导出方式，再结合项目所用的制作软件核对接入条件与官方方案。",
      verdict: "Sloyd 与 Hyper3D Rodin 都是网页端 3D 生成工具。选型关键在于目标管线：需要快速可调参的游戏/原型资产，还是更偏重由文本/参考图直接生成高精度 3D 模型。",
      chooseAIf: [
        "需要为游戏、原型或交互场景快速产出可定制的 3D 资产。",
        "喜欢在浏览器中通过参数微调快速获得结构干净的几何体。",
      ],
      chooseBIf: [
        "希望直接通过文本提示词或参考图生成 3D 模型。",
        "工作流更看重网页端生成式建模的细节表现。",
      ],
      faqs: [
        { question: "Sloyd 和 Hyper3D Rodin 都支持网页端直接使用吗？", answer: "是的，两者均标注为 Web 网页端 3D 生成产品。" },
        { question: "两者是否提供统一免费方案？", answer: "两者定价均标注为按官网方案变化（varies），导出格式与额度请以官网为准。" },
      ],
    },
  },
  {
    id: "msty-vs-enconvo",
    leftSlug: "msty",
    rightSlug: "enconvo",
    categoryId: "assistants",
    en: {
      metaDescription: "Compare Msty Studio and Enconvo for desktop AI tasks. Check platform support, pricing, and how each assistant works with documents or selected text.",
      verdict: "Msty Studio and Enconvo are both freemium desktop AI assistants. Msty Studio supports macOS, Windows, Linux, and Web, making it suitable for cross-platform teams, whereas Enconvo is built specifically for macOS.",
      chooseAIf: [
        "You work across macOS, Windows, Linux, or Web and want one consistent assistant environment.",
        "You want a cross-platform studio for local and cloud models.",
      ],
      chooseBIf: [
        "You work exclusively on macOS and want a native desktop launcher and assistant workflow.",
        "You want quick macOS-integrated shortcuts alongside everyday apps.",
      ],
      faqs: [
        { question: "Which platforms do Msty Studio and Enconvo support?", answer: "Msty Studio lists macOS, Windows, Linux, and Web support. Enconvo lists macOS support." },
        { question: "Do both offer a freemium tier?", answer: "Yes. Both Msty Studio and Enconvo are listed as freemium products." },
      ],
    },
    zh: {
      verdict: "Msty Studio 与 Enconvo 均为免费增值（Freemium）的桌面端通用 AI 助手。核心差异在平台覆盖：Msty Studio 跨 macOS、Windows、Linux 与 Web，而 Enconvo 深度聚焦 macOS 桌面工作流。",
      chooseAIf: [
        "你在 macOS、Windows、Linux 或网页端多平台切换，希望保持统一使用习惯。",
        "需要一个跨平台的本地与云端模型工作台。",
      ],
      chooseBIf: [
        "你专注在 macOS 环境下工作，希望获得贴合 Mac 交互习惯的快捷启动与助手体验。",
        "希望在日常桌面软件旁随时呼出 AI 工具链。",
      ],
      faqs: [
        { question: "Msty Studio 和 Enconvo 分别支持哪些系统？", answer: "Msty Studio 支持 macOS、Windows、Linux 与 Web；Enconvo 面向 macOS。" },
        { question: "两款产品都有免费版吗？", answer: "是的，两者均标注为 Freemium（免费增值）模式，具体额度以官网为准。" },
      ],
    },
  },
  {
    id: "scira-vs-exa",
    leftSlug: "scira",
    rightSlug: "exa",
    categoryId: "search-research",
    en: {
      metaDescription: "Compare Scira and Exa for web research. See when to use an interactive search app with citations and when to connect a search API to your own agent.",
      verdict: "Scira and Exa sit in the intelligent search category but serve different users. Scira is an interactive search app (Web and self-hosted) built for direct human querying, while Exa provides search infrastructure via API and MCP for developers and AI agents.",
      chooseAIf: [
        "You want a ready-to-use web interface (or self-hosted deployment) for AI-assisted search.",
        "You are an individual user researching answers directly in the browser.",
      ],
      chooseBIf: [
        "You are building AI applications or agents that need programmatic web search via API or MCP.",
        "You want developer-facing search infrastructure rather than a consumer search UI.",
      ],
      faqs: [
        { question: "Is Scira or Exa better for end users vs. developers?", answer: "Scira is listed as a Web and self-hosted search application for direct use, whereas Exa is listed as an API and MCP search service built for developers and agents." },
        { question: "Can Scira be self-hosted?", answer: "Yes. Scira lists both Web and Self-hosted platforms." },
      ],
    },
    zh: {
      verdict: "Scira 与 Exa 同属智能搜索分类，但目标人群截然不同：Scira 是面向终端用户的网页/可自托管 AI 搜索应用，而 Exa 通过 API 与 MCP 为开发者和 AI Agent 提供底层搜索基础设施。",
      chooseAIf: [
        "你想直接在浏览器使用开箱即用的 AI 搜索界面，或自行部署（Self-hosted）。",
        "你需要面向人类阅读的问答与信息检索体验。",
      ],
      chooseBIf: [
        "你是开发者，需要通过 API 或 MCP 给自己的 Agent / 应用接入高质量网页搜索。",
        "你需要程序化调用的搜索基础设施，而非面向消费者的搜索框。",
      ],
      faqs: [
        { question: "普通用户和开发者分别该选 Scira 还是 Exa？", answer: "普通用户直接搜索选 Scira（提供 Web 与自托管）；开发者给 Agent 接搜索能力选 Exa（提供 API 与 MCP）。" },
        { question: "Scira 支持自托管吗？", answer: "是的，公开资料显示 Scira 支持 Web 与 Self-hosted。" },
      ],
    },
  },
  {
    id: "undermind-vs-asta",
    leftSlug: "undermind",
    rightSlug: "asta",
    categoryId: "research",
    en: {
      verdict: "Undermind and Asta are both web-based research assistance tools designed to help work with scientific papers and evidence. Compare their pricing structure (Undermind lists freemium; Asta lists variable access/plans) and how each handles deep literature discovery.",
      chooseAIf: [
        "You want a freemium web tool for deep scientific literature search and discovery.",
        "You frequently map out complex technical or academic topics across papers.",
      ],
      chooseBIf: [
        "You want a web-based scientific research assistant for working with papers and evidence.",
        "You want to compare literature synthesis and citation workflows across research tools.",
      ],
      faqs: [
        { question: "Do Undermind and Asta work in the browser?", answer: "Yes. Both Undermind and Asta are web-based research assistance tools." },
        { question: "Does Undermind have a free tier?", answer: "Undermind is listed as freemium; check its official site for current free-tier query limits." },
      ],
    },
    zh: {
      metaDescription: "比较 Undermind 与 Ai2 的 Asta 如何帮助研究者查找论文、追踪引用和整理证据。了解从自然语言研究问题出发，如何判断文献与课题的相关性，何时使用带引用的综述报告，以及选择在线研究工具时需要核对的访问限制。",
      verdict: "Undermind 与 Asta 都是面向科研论文与证据检索的网页端辅助工具。两者均在浏览器运行，选型时可结合各自对深度文献挖掘的支持程度及官网定价方案进行对比。",
      chooseAIf: [
        "希望使用提供免费增值档位（Freemium）的网页端深度文献检索工具。",
        "经常需要围绕复杂学术或技术问题进行系统性论文摸底。",
      ],
      chooseBIf: [
        "需要面向论文与研究证据的网页端科研助手。",
        "希望对比不同科研工具在文献综述与引用溯源上的表现。",
      ],
      faqs: [
        { question: "Undermind 和 Asta 都需要安装客户端吗？", answer: "不需要，两者均为 Web 网页端工具。" },
        { question: "这两款工具适合什么人群？", answer: "均归属「科研辅助」分类，适合需要高效检索与梳理学术论文的研究者与技术从业者。" },
      ],
    },
  },
  {
    id: "omi-vs-looki-l1",
    leftSlug: "omi",
    rightSlug: "looki-l1",
    categoryId: "hardware",
    en: {
      metaDescription: "Compare Omi and Looki L1 for capturing daily moments. Review voice recording, wearable video, companion apps, and device requirements before choosing.",
      verdict: "Omi and Looki L1 are both paid smart hardware devices paired with mobile apps. Omi lists broader companion platform support (iOS, Android, macOS, Web), while Looki L1 lists iOS and Android companion apps.",
      chooseAIf: [
        "You want companion access across iOS, Android, macOS, and Web in addition to the wearable hardware.",
        "You want to review transcripts or context on desktop as well as mobile.",
      ],
      chooseBIf: [
        "Your companion workflow is mobile-first on iOS or Android.",
        "You are comparing form factors and capture capabilities across wearable AI hardware.",
      ],
      faqs: [
        { question: "What companion platforms do Omi and Looki L1 support?", answer: "Omi lists iOS, Android, macOS, and Web. Looki L1 lists iOS and Android." },
        { question: "Are both Omi and Looki L1 paid hardware products?", answer: "Yes. Both are physical smart hardware devices listed with paid pricing." },
      ],
    },
    zh: {
      verdict: "Omi 与 Looki L1 均属于付费智能硬件品类。在配套软件生态上，Omi 覆盖 iOS、Android、macOS 与 Web 多端，而 Looki L1 聚焦 iOS 与 Android 移动端配套应用。",
      chooseAIf: [
        "除了手机端，还希望在 macOS 与 Web 网页端随时查阅和管理硬件记录。",
        "看重跨桌面与移动端的完整软件配套覆盖。",
      ],
      chooseBIf: [
        "你的使用场景以 iOS 或 Android 移动端配套为主。",
        "正在对比不同形态穿戴式 AI 硬件的采集能力与佩戴方式。",
      ],
      faqs: [
        { question: "Omi 和 Looki L1 的配套软件平台有什么不同？", answer: "Omi 支持 iOS、Android、macOS 和 Web；Looki L1 支持 iOS 和 Android。" },
        { question: "两款产品都是实体硬件吗？", answer: "是的，两者在 NavoKit 中均归类为「智能硬件（Smart hardware）」。" },
      ],
    },
  },
  {
    id: "granola-vs-tucky",
    leftSlug: "granola",
    rightSlug: "tucky",
    categoryId: "knowledge-management",
    en: {
      metaDescription: "Compare Granola and Tucky for note-taking. Explore searchable meeting transcripts across devices and quick notes that stay at the edge of your Mac screen.",
      verdict: "Granola and Tucky both help capture and organize working knowledge on a freemium model. Granola covers macOS, Windows, iOS, and Android, whereas Tucky is built specifically for macOS.",
      chooseAIf: [
        "You need cross-device access across macOS, Windows, iOS, and Android.",
        "Your primary focus is capturing and structuring meeting notes across platforms.",
      ],
      chooseBIf: [
        "You work on macOS and want a lightweight desktop workspace for notes and writing.",
        "You want a Mac-native knowledge and productivity companion.",
      ],
      faqs: [
        { question: "Which devices do Granola and Tucky support?", answer: "Granola lists macOS, Windows, iOS, and Android. Tucky lists macOS." },
        { question: "Are both Granola and Tucky freemium?", answer: "Yes. Both products list a freemium pricing model." },
      ],
    },
    zh: {
      verdict: "Granola 与 Tucky 均提供免费增值（Freemium）的知识管理与效率体验。核心差异在于跨平台支持：Granola 覆盖 macOS、Windows、iOS 和 Android 全平台，而 Tucky 专注 macOS 桌面端。",
      chooseAIf: [
        "需要在 macOS、Windows、iOS 和 Android 多设备间同步记录与笔记。",
        "核心需求集中在跨平台的会议纪要与结构化整理。",
      ],
      chooseBIf: [
        "你是纯 macOS 用户，偏好轻量、贴近屏幕边缘的桌面写作与知识记录体验。",
        "希望工具同时兼顾知识管理、写作辅助与日常效率。",
      ],
      faqs: [
        { question: "Granola 和 Tucky 在平台覆盖上有什么区别？", answer: "Granola 支持 macOS、Windows、iOS 和 Android；Tucky 专注 macOS 平台。" },
        { question: "两款产品都可以免费开始试用吗？", answer: "是的，两者均标注为 Freemium 模式，具体免费限制请以各自官网为准。" },
      ],
    },
  },
  {
    id: "sim-vs-velozity",
    leftSlug: "sim",
    rightSlug: "velozity",
    categoryId: "agents-automation",
    en: {
      metaDescription: "Compare Sim and Velozity for team AI workflows. Check how a self-hosted visual builder and a shared virtual office handle tasks, deployment, and pricing.",
      verdict: "Sim and Velozity both belong to the Agent builders and Productivity categories. Sim offers both Web and self-hosted deployment on a freemium model, while Velozity runs as a Web platform with variable pricing.",
      chooseAIf: [
        "You want the option to self-host your agent workflows in addition to using the web app.",
        "You want a freemium entry point to test visual agent orchestration.",
      ],
      chooseBIf: [
        "You prefer a hosted web-based agent automation platform without managing infrastructure.",
        "You want to evaluate alternative workflow builders for team automation.",
      ],
      faqs: [
        { question: "Can Sim or Velozity be self-hosted?", answer: "Sim lists both Web and Self-hosted support; Velozity lists Web support." },
        { question: "What categories do both tools share?", answer: "Both are listed under Agent builders and Productivity." },
      ],
    },
    zh: {
      verdict: "Sim 与 Velozity 均归属「Agent 构建」与「效率工具」分类。两者最直观的差异在于部署选项：Sim 同时支持 Web 与 Self-hosted（自托管）并提供免费增值方案，而 Velozity 为纯 Web 托管平台。",
      chooseAIf: [
        "除了网页端外，还需要自托管（Self-hosted）部署以满足数据合规或私有化需求。",
        "希望通过 Freemium 免费档先快速搭建并测试 Agent 工作流。",
      ],
      chooseBIf: [
        "倾向于免运维的纯网页端 Agent 自动化平台。",
        "希望对比不同托管式工作流编排工具的效率体验。",
      ],
      faqs: [
        { question: "Sim 和 Velozity 哪个支持自托管？", answer: "根据公开资料，Sim 支持 Web 与 Self-hosted；Velozity 标注为 Web 平台。" },
        { question: "两者是否都需要编写代码才能使用？", answer: "具体无代码/代码节点支持程度请查看各自产品详情页与官方文档。" },
      ],
    },
  },
  {
    id: "mochi-desktop-pet-vs-airi",
    leftSlug: "mochi-desktop-pet",
    rightSlug: "airi",
    categoryId: "companions",
    en: {
      metaDescription: "Compare Mochi Desktop Pet and AIRI for virtual companionship. Review Mac desktop interactions, custom characters, voice chat, and setup requirements.",
      verdict: "Mochi Desktop Pet and AIRI are both interactive virtual companions. Mochi Desktop Pet is a freemium macOS app combining companionship with light productivity, while AIRI supports both Web and Desktop platforms.",
      chooseAIf: [
        "You use macOS and want a lightweight freemium desktop companion alongside your work.",
        "You like blending virtual companionship with productivity cues.",
      ],
      chooseBIf: [
        "You want access on both Web and Desktop rather than macOS only.",
        "You are exploring interactive virtual character experiences across platforms.",
      ],
      faqs: [
        { question: "Which platforms do Mochi Desktop Pet and AIRI run on?", answer: "Mochi Desktop Pet lists macOS; AIRI lists Web and Desktop." },
        { question: "Is Mochi Desktop Pet free to try?", answer: "Mochi Desktop Pet is listed as freemium; AIRI lists variable pricing/setup." },
      ],
    },
    zh: {
      verdict: "Mochi Desktop Pet 与 AIRI 均属于虚拟陪伴品类。Mochi Desktop Pet 面向 macOS 并结合了轻量效率体验（Freemium），而 AIRI 同时覆盖 Web 与 Desktop 桌面端。",
      chooseAIf: [
        "你使用 macOS，想要一款轻量、带效率属性且可免费上手的桌面陪伴应用。",
        "偏好常驻 Mac 桌面的轻交互伴侣体验。",
      ],
      chooseBIf: [
        "希望在网页端（Web）和桌面端（Desktop）都能体验虚拟陪伴角色。",
        "不局限于 macOS 单一系统生态。",
      ],
      faqs: [
        { question: "Mochi Desktop Pet 和 AIRI 的运行平台有什么区别？", answer: "Mochi Desktop Pet 支持 macOS；AIRI 支持 Web 与 Desktop。" },
        { question: "这两款产品的定位有什么不同？", answer: "Mochi Desktop Pet 同时归属虚拟陪伴与效率工具；AIRI 专注虚拟陪伴交互体验。" },
      ],
    },
  },
];

export function getComparisons(): ComparisonPair[] {
  return [...MODEL_COMPARISONS, ...COMPARISON_PAIRS];
}

export function getProductComparisons(): ProductComparisonPair[] {
  return COMPARISON_PAIRS;
}

export function getModelComparisons(): ModelComparisonPair[] {
  return MODEL_COMPARISONS;
}

export function getComparison(id: string): ComparisonPair | undefined {
  return getComparisons().find(item => item.id === id);
}

export function getBalancedRelatedComparisons(currentId: string, count = 4): ComparisonPair[] {
  const all = getComparisons();
  const idx = all.findIndex(item => item.id === currentId);
  if (idx === -1) return all.slice(0, count);
  const out: ComparisonPair[] = [];
  for (let step = 1; step < all.length && out.length < count; step += 1) {
    out.push(all[(idx + step) % all.length]);
  }
  return out;
}

export function getComparisonsForProduct(slug: string): ProductComparisonPair[] {
  return COMPARISON_PAIRS.filter(item => item.leftSlug === slug || item.rightSlug === slug);
}

export function getComparisonsForCategory(categoryId: ProductCategoryId): ProductComparisonPair[] {
  return COMPARISON_PAIRS.filter(item => item.categoryId === categoryId);
}

export function getComparisonHref(id: string, lang: Locale): string {
  return `/${lang}/compare/${id}`;
}

export function getAlternativesForProduct(lang: Locale, slug: string): { product: CatalogProduct; alternatives: CatalogProduct[] } | undefined {
  const product = getCatalogProduct(lang, slug);
  if (!product || product.internalPath) return undefined;
  const all = getCatalogProducts(lang);
  const peers = all
    .filter(candidate => candidate.slug !== slug && candidate.categoryIds.some(cat => product.categoryIds.includes(cat)))
    .sort((a, b) => {
      const aOverlap = a.categoryIds.filter(cat => product.categoryIds.includes(cat)).length;
      const bOverlap = b.categoryIds.filter(cat => product.categoryIds.includes(cat)).length;
      return bOverlap - aOverlap;
    });
  return { product, alternatives: peers };
}

const EXCLUDED_ALTERNATIVE_SLUGS = new Set([
  "railmystery",
  "rosebud-ai",
  "odyssey",
  "shift-calendar-alarm",
]);

export function getAlternativeEligibleSlugs(): string[] {
  return getCatalogProducts("en")
    .filter(product => !product.internalPath && !EXCLUDED_ALTERNATIVE_SLUGS.has(product.slug))
    .filter(product => {
      const result = getAlternativesForProduct("en", product.slug);
      return result && result.alternatives.length >= 2;
    })
    .map(product => product.slug);
}

export function getAlternativesHref(slug: string, lang: Locale): string {
  return `/${lang}/alternatives/${slug}`;
}
