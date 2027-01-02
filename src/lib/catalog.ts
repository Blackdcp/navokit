import type { CatalogProduct, Locale, ProductEntry, Topic } from "@/types/catalog";
import { knowledgeProducts } from "./catalog-expansion/knowledge";
import { creativeProducts } from "./catalog-expansion/creative";
import { builderProducts } from "./catalog-expansion/builders";

export type { CatalogProduct, Locale, ProductCategory, ProductCategoryId, Topic } from "@/types/catalog";
export { getPricingLabel, getProductCategories, getProductHref, getProductKindLabel } from "./catalogMeta";

type TopicEntry = Pick<Topic, "id" | "icon" | "accent"> & Record<Locale, Pick<Topic, "name" | "description" | "metaDescription" | "kicker">>;

const topics: TopicEntry[] = [
  { id: "video-workflows", icon: "01", accent: "#0B1220",
    en: { name: "New ways to make video", kicker: "FROM IDEA TO VIDEO", metaDescription: "Start with a link, a script, or an idea. Explore tools for planning scenes, generating video from text, and revising clips with feedback.", description: "Start with a link, a script, or an idea. Explore tools that change how a video comes together." },
    zh: { name: "视频创作新方式", kicker: "把想法变成影像", metaDescription: "从一个链接、一段脚本或一个想法开始，了解怎样规划分镜、生成视频并修改画面。对照 FLORA 的可视化画布、KREV 的商品素材制作和 Pexo 的分镜修改方式，或用站内视频生成器把一段提示词做成短片，检查镜头运动和画面比例。", description: "从一个链接、一段脚本或一个想法开始，探索视频制作中不同的交互方式。" } },
  { id: "desktop-browser", icon: "02", accent: "#0B1220",
    en: { name: "Help where you already work", kicker: "DESKTOP & BROWSER", description: "Notes at the edge of your screen, agents beside a web page. Find assistants that fit into your workspace." },
    zh: { name: "桌面与浏览器助手", kicker: "在正在工作的地方", metaDescription: "把会议记录、语音听写、网页查阅和代码编辑留在熟悉的桌面与浏览器中。查看支持 Mac、Windows 或手机的助手，了解如何把口述内容写进当前应用、在屏幕边缘记录想法，或将网页上下文交给编程助手继续处理。", description: "屏幕边缘的笔记，网页旁边的 Agent。发现融入日常工作环境的助手。" } },
  { id: "teams-agents", icon: "03", accent: "#0B1220",
    en: { name: "Teams, meet your agents", kicker: "WORKING TOGETHER", metaDescription: "Explore tools for sharing tasks, meeting notes, and project context with AI agents, from automated workflows to virtual team offices.", description: "Explore how people and agents can share tasks, conversations, and the context behind the work." },
    zh: { name: "团队与 Agent 协作", kicker: "让协作发生", metaDescription: "团队怎样把任务和必要的背景资料交给 AI Agent？从会议笔记、联网搜索、共享办公室到可视化工作流，对照不同产品怎样连接文件、应用和对话。查看 Sim、Granola 与 Velozity 等工具的功能、适用平台和接入条件。", description: "探索人与 Agent 如何共享任务、对话和工作上下文，让团队看见工作如何推进。" } },
  { id: "creator-essentials", icon: "04", accent: "#0B1220",
    en: { name: "Small tools for creators", kicker: "CAPTURE, MAKE, SHARE", metaDescription: "Explore tools for capturing ideas, revising drafts, and sharing finished work as images, videos, diagrams, or social posts.", description: "Capture an idea, shape a draft, and make something to share. Focused tools for the steps in between." },
    zh: { name: "创作者的轻工具", kicker: "记录、创作、分享", metaDescription: "从随手记录一个想法到发布图文或视频，按创作步骤查找合适的小工具。了解如何用语音听写整理初稿、检查文案中的套话、把 Markdown 笔记和 Mermaid 图表导出为图片，或用现有素材制作产品演示视频。", description: "记下一个想法，整理一份草稿，完成一次分享。为创作过程中的小任务寻找工具。" } },
];

// Every external entry is selected and checked against its recorded sources.
// Features come from their official sites. launchDate points to a dated PH
// record; it does not assert when the company or product first existed.
const products: ProductEntry[] = [
  ...creativeProducts,
  ...builderProducts,
  ...knowledgeProducts,
  {
    slug: "voicewarp",
    website: "https://voicewarp.ai",
    kind: "app",
    pricing: "free",
    categoryIds: ["audio"],
    topicIds: ["creator-essentials"],
    icon: "VW",
    accent: "#111827",
    platforms: ["Web"],
    verifiedAt: "2026-10-26",
    addedAt: "2026-10-26",
    sourceUrls: [
      "https://voicewarp.ai",
      "https://voicewarp.ai/zh-cn",
    ],
    en: {
      name: "VoiceWarp",
      tagline: "Free browser-based real-time voice changer with 22 voice effects and zero installation.",
      description: "VoiceWarp is a free online voice changer that operates directly in modern web browsers without software installation or account sign-up. It supports live microphone input, audio uploads, video voice changing, and text-to-speech with 22 distinct voice presets—including robot, deep voice, chipmunk, echo, and monster. Audio processing runs locally on the user's device for speed and privacy, ideal for gaming, streaming, content creation, and online calls.",
      features: [
        "22 voice presets including robot, alien, chipmunk, deep voice, and echo",
        "Live microphone voice transformation and instant sound preview",
        "Audio, video (MP4/WebM), and text-to-speech voice modification",
        "Local client-side browser processing with zero installation or sign-up",
      ],
      bestFor: "Gamers, streamers, content creators, podcasters, and video editors wanting fast voice effects without extra software.",
      requirements: "Runs directly in any modern desktop or mobile browser with microphone permissions. All audio transformations process locally on-device for free.",
    },
    zh: {
      name: "VoiceWarp",
      tagline: "免费的浏览器实时变声工具，无需安装即可即时变声。",
      description: "VoiceWarp 是一款完全免费的纯网页端 AI 实时变声工具。无需下载客户端或注册账号，打开浏览器即可直接使用。支持麦克风实时说话、上传本地音频与视频（MP4/WebM）以及文字配音，内置 22 种声音预设（如机器人、低沉音、花栗鼠、回声、怪兽等），并可微调音高与混响。音频与视频效果全部在本地浏览器高效处理，充分保障隐私，非常适合游戏开黑、网络直播、短视频剪辑与创意配音。",
      features: [
        "22 种声音预设：包含男变女、女变男、机器人、怪兽、花栗鼠与广播回声",
        "麦克风实时变声与即时耳返试听",
        "支持音频与视频（MP4/WebM）换声及文字转语音配音",
        "纯前端本地浏览器处理，免安装软件、免注册且完全免费",
      ],
      bestFor: "游戏玩家、网络主播、短视频创作者、播客作者与需要临时音效处理的创作者。",
      requirements: "在现代桌面与移动端浏览器中运行，授予麦克风权限即可开始变声。音频与视频效果均在本地浏览器处理，完全免费无限制。",
    },
  },
  {
    slug: "shift-calendar-alarm",
    website: "https://shift-calendar-alarm.pages.dev/",
    kind: "app",
    pricing: "freemium",
    categoryIds: ["productivity"],
    topicIds: [],
    icon: "SCA",
    accent: "#0B1220",
    platforms: ["iOS"],
    verifiedAt: "2026-10-19",
    addedAt: "2026-10-19",
    sourceUrls: [
      "https://shift-calendar-alarm.pages.dev/",
      "https://apps.apple.com/app/id6760447926",
    ],
    en: {
      name: "Shift Calendar Alarm",
      tagline: "Put your shifts on the calendar and your iPhone alarms set themselves automatically.",
      metaDescription: "Plan shifts on a calendar and sync them with native iPhone alarms. Shift Calendar Alarm updates upcoming alarms when your work schedule changes.",
      description: "Shift Calendar Alarm connects shift work schedules directly to native iPhone alarms. By placing shifts onto a visual calendar, the app automatically configures native alarms for the upcoming 60 days. When schedule changes happen, updating the calendar synchronizes alarms automatically, eliminating manual morning resets for rotating rosters, on-call shifts, and irregular working hours.",
      features: [
        "Automatic 60-day sync to native iPhone alarms",
        "Up to 3 customizable alarms per shift type (including day-before alarms)",
        "Reusable shift patterns for fast rotating roster scheduling",
        "Single alarm skipping without modifying shift entries",
        "Alarm Health verification and Home Screen lock/desktop widgets",
      ],
      bestFor: "Nurses, emergency workers, security personnel, transportation staff, and anyone working rotating shifts or irregular rosters.",
      requirements: "Requires iOS 26 or later and uses the native built-in iPhone alarms. Free version includes 3 shift types, 1 pattern, and 8 scheduled shifts; optional Premium subscription removes limits. Data stays on-device with optional iCloud sync.",
    },
    zh: {
      name: "班表闹钟 (Shift Calendar Alarm)",
      tagline: "把班排进日历，未来 60 天 iPhone 原生闹钟自动设好。",
      description: "班表闹钟是一款专为倒班与轮班工作者设计的 iOS 原生排班闹钟应用。用户只需在日历上排好早班、晚班或大夜班，应用便会自动同步设定未来 60 天的 iPhone 系统原生闹钟。遇到临时调班，只需在日历中修改班次，后续闹钟将自动跟随更新，彻底告别每天手动开关或设置闹钟的繁琐与漏设风险。",
      features: [
        "排班自动同步未来 60 天 iPhone 原生闹钟",
        "支持跨天设置：每个班别最多设置 3 个响铃时间点（含前一天提醒）",
        "循环范本排班：一键铺满 2 早 2 晚 2 休等规律轮班周期",
        "单次闹钟独立跳过：临时请假或调休无需更改整条班次",
        "闹钟健康度自检与桌面/锁屏小组件即时查看",
      ],
      bestFor: "护士、医护人员、交通运输员工、安保人员及各类轮班/倒班工作群体。",
      requirements: "支持 iOS 26 或更高版本，调用 iPhone 系统内置原生闹钟。免费版支持 3 个班别、1 组循环范本与 8 条排班记录，提供可选的 Premium 订阅解锁无限排班。数据主要保留在设备本地，支持可选的 iCloud 云端同步。",
    },
  },
  {
    slug: "yonaris",
    website: "https://yonaris.com/",
    kind: "app",
    pricing: "varies",
    categoryIds: ["search-research", "productivity", "agents-automation"],
    topicIds: ["creator-essentials", "teams-agents"],
    icon: "YN",
    accent: "#1C2B29",
    platforms: ["Web"],
    verifiedAt: "2026-10-19",
    addedAt: "2026-10-19",
    sourceUrls: [
      "https://yonaris.com/",
      "https://yonaris.com/product",
      "https://yonaris.com/agent-facts.json",
    ],
    en: {
      name: "Yonaris",
      tagline: "Diagnose how AI models present your product, connecting product facts with AI Visibility.",
      description: "Yonaris helps companies inspect and improve their visibility across AI search and agent recommendations. By comparing generative answers directly against authoritative product sources ('Product Truth'), Yonaris identifies missing capabilities, undocumented conditions, and citation gaps, providing teams with concrete, actionable recommendations on how to structure website copy and agent-readable documentation.",
      features: [
        "AI visibility diagnosis comparing LLM answers to product facts",
        "Structured Product Truth extraction (capabilities, conditions, sources)",
        "Dual-audience alignment for human visitors and autonomous AI agents",
        "Actionable copy and documentation improvement recommendations",
      ],
      bestFor: "B2B product marketing teams, SaaS founders, and growth marketers optimizing for AI Visibility and agent recommendations.",
      requirements: "Web-based diagnostic and consulting platform. Team onboarding, product fact audits, and custom AI visibility reports are arranged directly through Yonaris.",
    },
    zh: {
      name: "Yonaris",
      tagline: "让 AI 说清楚你的产品好在哪，把产品事实、来源依据与 AI Visibility 连接起来。",
      metaDescription: "Yonaris 帮助企业核对 AI 搜索和智能助手如何介绍自己的产品。将模型回答与官方资料逐项对照，找出容易误读的功能、遗漏的使用条件和需要补充的产品信息，供市场与产品团队定位需要改进的具体段落并修改对外说明。",
      description: "Yonaris 是一款专注于 AI Visibility（AI 可见度诊断）的品牌资产核对平台。它通过对照主流大模型与 AI Agent 在回答客户提问时的真实表述与企业官方产品资料（Product Truth），精准诊断出哪些产品能力被误读、哪些使用前提被遗漏，并为营销与产品团队提供具体到段落的内容改进建议，确保产品优势在 AI 推荐中被准确传达。",
      features: [
        "AI 可见度诊断：核对 LLM 生成回答与官方事实的偏差",
        "结构化 Product Truth 沉淀（产品能力、适用条件、原文来源）",
        "双读者架构协同：让人看到价值，让 Agent 找到可信依据",
        "针对性修改建议：指导官网说明与 FAQ 如何落地补齐事实，提升 AI Visibility",
      ],
      bestFor: "B2B 软件团队、出海 SaaS 创始人及关注 AI Visibility 的内容与产品营销团队。",
      requirements: "Web 在线诊断与咨询平台。团队可携带官网链接及客户常见选型问题接入体验，完整可见度审计与定制方案需通过官网咨询确认。",
    },
  },
  {
    slug: "railmystery",
    website: "https://railmystery.onrender.com/presale/",
    kind: "app",
    pricing: "freemium",
    categoryIds: ["other"],
    topicIds: [],
    icon: "RM",
    accent: "#0B1220",
    platforms: ["Web"],
    verifiedAt: "2026-10-16",
    addedAt: "2026-10-16",
    sourceUrls: [
      "https://railmystery.onrender.com/presale/",
      "https://keithwy1030.itch.io/railmystery",
      "https://www.producthunt.com/products/railmystery",
    ],
    en: {
      name: "RailMystery",
      tagline: "Host-pay fixed-rail AI murder mystery where guests play free and the culprit stays locked.",
      description: "RailMystery is an AI-powered tabletop murder mystery platform that locks story progression to a fixed narrative graph, ensuring mysteries remain solvable without mid-session hallucination. One paid host pass covers the entire table, allowing guest detectives to join and inspect clues 100% free from their mobile browsers without downloads.",
      features: [
        "Fixed-rail story graph ensuring solvable whodunit logic",
        "Host-pay room model where guest detectives play 100% free",
        "Zero app downloads: plays directly in mobile and desktop browsers",
        "AI Dungeon Master narrating dynamic clue reveals and adjudication",
      ],
      bestFor: "Tabletop gaming groups, remote mystery parties, and indie murder mystery enthusiasts.",
      requirements: "Runs in modern desktop and mobile browsers over Wi-Fi, LAN, or voice calls. Only the room host needs a paid host pass; guests connect free via room code.",
    },
    zh: {
      name: "RailMystery",
      tagline: "一人购票全员免费、锁定真凶与确定性故事图谱的 AI 剧本杀平台。",
      description: "RailMystery 是一款基于 AI 的在线剧本杀推理解谜系统。它将剧情推进锁定在确定性的固定故事图谱中，杜绝自由生成式 AI 主持人在中途擅自篡改真凶导致无法破案的问题。采用房主付费制，参与的探员无需下载任何应用，只需手机浏览器输入房间码即可免费入局解谜。",
      features: [
        "固定轨线故事图谱，确保案件逻辑严密可破",
        "房主购票全桌畅玩，客座侦探 100% 免费参与",
        "零应用下载，手机与电脑浏览器扫码即玩",
        "AI DM 实时推进线索侦破、私密道具分发与判决裁定",
      ],
      bestFor: "桌游剧本杀爱好者、远程聚会社交团队与喜欢推理解谜的朋友。",
      requirements: "在现代桌面与移动端浏览器中运行，支持家庭 Wi-Fi、局域网或远程语音开局。仅房主需要购买凭证，玩家凭房间码免费加入。",
    },
  },
  {
    slug: "pexo", website: "https://pexo.ai/", kind: "app", pricing: "varies", categoryIds: ["video"], topicIds: ["video-workflows", "creator-essentials"], icon: "P", accent: "#0B1220", platforms: ["Web"], verifiedAt: "2026-10-08", launchDate: "2026-09-30", launchSource: "https://www.producthunt.com/leaderboard/daily/2026/9/30", sourceUrls: ["https://pexo.ai/", "https://www.producthunt.com/products/pexo-2", "https://www.producthunt.com/leaderboard/daily/2026/9/30"],
    en: { name: "Pexo", tagline: "Start a launch video with a link. Refine it through comments.", metaDescription: "Start a video in Pexo with a link, script, or media file. Plan scenes, point to a specific part of the video, and describe the changes you want.", description: "Pexo builds video projects from links, scripts, or media. Its workflow includes scene planning and conversational revisions, so you can point to a part of the video and describe a change.", features: ["Start from a URL or existing media", "Plan scripts, scenes, and shots", "Request revisions through comments"], bestFor: "Creators and product teams exploring a launch video or product explainer.", requirements: "An online service. Check the current plan and generation credits before starting; output quality has not been independently tested by NavoKit." },
    zh: { name: "Pexo", tagline: "从产品链接开始制作视频，通过评论继续修改。", description: "Pexo 可以用链接、脚本或媒体素材建立视频项目，流程包含分镜规划与对话修改。你可以指出视频中的某个部分，再描述希望如何调整。", features: ["从网址或现有素材开始", "规划脚本、场景与镜头", "通过评论提出修改"], bestFor: "想尝试制作发布视频或产品讲解的创作者与产品团队。", requirements: "在线服务。开始前需查看当前方案与生成额度；NavoKit 尚未独立测试生成质量。" },
  },
  {
    slug: "tucky", website: "https://tucky.io/", kind: "app", pricing: "freemium", categoryIds: ["knowledge-management", "writing", "productivity"], topicIds: ["desktop-browser", "creator-essentials"], icon: "T", accent: "#0B1220", platforms: ["macOS"], verifiedAt: "2026-10-08", launchDate: "2026-09-07", launchSource: "https://www.producthunt.com/leaderboard/daily/2026/9/7", sourceUrls: ["https://tucky.io/", "https://www.producthunt.com/products/tucky", "https://www.producthunt.com/leaderboard/daily/2026/9/7"],
    en: { name: "Tucky", tagline: "Keep notes on your screen edge, with an agent close at hand.", metaDescription: "Keep notes at the edge of your Mac screen with Tucky. Write down ideas and ask an assistant to work with your notes and connected apps in place.", description: "Tucky keeps notes docked to the edge of a Mac screen. Open a note to write, or call its assistant to work with notes and connected apps without moving to a separate AI window.", features: ["Notes docked to the screen edge", "Markdown and checkbox tasks", "AI help with notes and connected apps"], bestFor: "Mac users who want notes and writing help within reach while working.", requirements: "macOS 15 or later, on Apple silicon or Intel. Free and paid options; AI credits and connector access depend on the plan." },
    zh: { name: "Tucky", tagline: "把笔记贴在屏幕边缘，需要时就地唤起 Agent。", description: "Tucky 将笔记停靠在 Mac 屏幕边缘。打开笔记即可书写，也能唤起助手处理笔记与已连接应用中的任务，减少切换到独立 AI 窗口的步骤。", features: ["屏幕边缘停靠笔记", "Markdown 与待办勾选", "结合笔记和应用的 AI 辅助"], bestFor: "希望在工作时随手记录、调用写作辅助的 Mac 用户。", requirements: "需要 macOS 15 或更高版本，支持 Apple silicon 与 Intel。提供免费及付费方案，AI 额度与连接器能力依方案而定。" },
  },
  {
    slug: "velozity", website: "https://getvelozity.com/", kind: "app", pricing: "varies", categoryIds: ["agents-automation", "productivity"], topicIds: ["teams-agents"], icon: "V", accent: "#0B1220", platforms: ["Web"], verifiedAt: "2026-10-08", launchDate: "2026-10-07", launchSource: "https://www.producthunt.com/leaderboard/daily/2026/10/7", sourceUrls: ["https://getvelozity.com/", "https://www.producthunt.com/products/velozity-2", "https://www.producthunt.com/leaderboard/daily/2026/10/7"],
    en: { name: "Velozity", tagline: "Bring teammates and agents into a shared virtual office.", metaDescription: "Velozity brings teammates and AI agents into a virtual office. Invite an agent into a conversation and share files and task details in the same space.", description: "Velozity combines a spatial office with conversations, tasks, and AI agents. Shared spaces let people bring agents into a team conversation and give them files and working context.", features: ["A shared virtual office", "Team spaces with tasks and files", "Agents in shared conversations"], bestFor: "Teams exploring a shared place to coordinate people and AI agents.", requirements: "The official site offers an interactive office demo. Account, integrations, and agent plans need separate setup; team workflows have not been independently tested by NavoKit." },
    zh: { name: "Velozity", tagline: "让团队成员与 Agent 进入同一个虚拟办公室。", description: "Velozity 将空间式办公室、对话、任务与 AI Agent 结合。团队可以在共享空间中将 Agent 加入对话，并提供文件和工作上下文。", features: ["共享虚拟办公室", "包含任务与文件的团队空间", "Agent 参与团队对话"], bestFor: "想探索人与 AI Agent 如何在共同空间协作的团队。", requirements: "官网提供可交互办公室演示。账号、集成与 Agent 方案需另外配置；NavoKit 尚未独立测试团队工作流。" },
  },
  {
    slug: "rill", website: "https://rill.love/", kind: "app", pricing: "free", categoryIds: ["coding", "productivity"], topicIds: ["desktop-browser", "teams-agents"], icon: "R", accent: "#0B1220", platforms: ["macOS"], verifiedAt: "2026-10-08", launchDate: "2026-10-06", launchSource: "https://www.producthunt.com/leaderboard/daily/2026/10/6", sourceUrls: ["https://rill.love/?ref=producthunt", "https://www.producthunt.com/products/rill-3", "https://www.producthunt.com/leaderboard/daily/2026/10/6"],
    en: { name: "Rill Browser", tagline: "Turn the page you are reading into a task for your coding agent.", metaDescription: "Rill is a Mac browser that sends page context to your Claude Code or Codex project. Press ⌘E to hand off a task and keep browsing while it runs.", description: "Rill is a Mac browser that connects a web page to your existing Claude Code or Codex projects. Press ⌘E to pass the current context to an agent, then keep browsing while the task runs.", features: ["Send page context to an agent", "Continue browsing during a task", "Organize tabs and project activity"], bestFor: "Developers who want to turn web references into work in their own projects.", requirements: "Free beta for Apple silicon Macs running macOS 14 or later. AI features require your own compatible Claude Code or Codex installation and plan." },
    zh: { name: "Rill Browser", tagline: "把正在浏览的网页，直接变成编程 Agent 的任务。", description: "Rill 是一款 Mac 浏览器，可将网页内容连接到你已有的 Claude Code 或 Codex 项目。按下 ⌘E 传递当前上下文后，可以继续浏览，等待任务推进。", features: ["将网页上下文交给 Agent", "任务执行时继续浏览", "整理标签页与项目活动"], bestFor: "希望把网页参考资料直接用于自己项目的开发者。", requirements: "免费 Beta，需要搭载 Apple silicon 的 Mac 与 macOS 14 或更高版本。AI 功能需要自己的兼容 Claude Code 或 Codex 安装及方案。" },
  },
  {
    slug: "chatgpt-to-word", website: "https://www.navokit.com/en/tools/chatgpt-to-word", internalPath: "/tools/chatgpt-to-word", kind: "utility", pricing: "free", categoryIds: ["productivity"], topicIds: ["creator-essentials"], icon: "Doc", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/chatgpt-to-word"],
    en: { name: "ChatGPT & DeepSeek to Word", tagline: "Turn ChatGPT, DeepSeek, and Claude replies into clean Word (.docx) files with real editable math equations and tables.", description: "A free browser-local NavoKit tool that converts ChatGPT, DeepSeek, and Claude replies—including LaTeX math, tables, lists, and code—into clean Word (.docx) files with editable Word equations (OMML). Unlimited, private, and watermark-free.", features: ["Converts LaTeX math ($ and $$) into real editable Word equations (OMML)", "Keeps clean bordered tables, headings, lists, and code blocks intact", "Runs in your browser with unlimited exports and zero watermarks"] },
    zh: { name: "ChatGPT / DeepSeek 公式转 Word", tagline: "纯前端把 ChatGPT 与 DeepSeek 的 Markdown、LaTeX 公式和表格无损导出为可编辑原生公式 Word (.docx)。", description: "NavoKit 免费本地文档导出工具，将 ChatGPT、DeepSeek 和 Claude 的 Markdown 与 LaTeX 数学公式转为带原生可编辑 OMML 公式与规整表格的 .docx 文档，无限次零水印且无需上传。", features: ["LaTeX 行内与块级公式直转原生 Word 可编辑 OMML 公式", "自动保留表格边框、标题层级、列表与代码块排版", "纯浏览器本地生成 .docx，不限次数、无页脚水印、不上传文本"] },
  },
  {
    slug: "chatgpt-table-to-excel", website: "https://www.navokit.com/en/tools/chatgpt-table-to-excel", internalPath: "/tools/chatgpt-table-to-excel", kind: "utility", pricing: "free", categoryIds: ["productivity"], topicIds: [], icon: "Xls", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/chatgpt-table-to-excel"],
    en: { name: "ChatGPT Table to Excel", tagline: "Pull one or more ChatGPT or DeepSeek tables into clean multi-sheet Excel (.xlsx) files, CSV, or clipboard right in your browser.", description: "A free browser-local NavoKit tool that pulls every table out of an AI reply and puts each one into its own formatted worksheet inside a real .xlsx file. Free, unlimited, and watermark-free.", features: ["Puts every detected table into its own named Excel sheet (.xlsx)", "Instant UTF-8 CSV download and one-click Copy TSV for Excel or Google Sheets", "Runs locally with unlimited exports and zero watermarks"] },
    zh: { name: "ChatGPT 表格转 Excel (.xlsx)", tagline: "自动提取 ChatGPT 与 DeepSeek 回复中的多张表格，本地一键导出多 Sheet 无水印 Excel (.xlsx) 或 CSV。", description: "NavoKit 免费纯前端表格转换工具，可从整段 AI 回复中自动识别多张 Markdown 或 HTML 表格，每张表独立分 Sheet 导出真实 .xlsx 文件，支持 CSV 与一键复制进 Excel / Google Sheets，免费无水印不限次。", features: ["单次回复含多张表格时自动分 Sheet 导出真实 .xlsx", "支持一键导出 CSV、TSV 或直接粘贴进 Excel / WPS", "纯本地处理、不限导出次数、不加任何页脚水印"] },
  },
  {
    slug: "ai-text-cleaner", website: "https://www.navokit.com/en/tools/ai-text-cleaner", internalPath: "/tools/ai-text-cleaner", kind: "utility", pricing: "free", categoryIds: ["writing"], topicIds: ["creator-essentials"], icon: "Cln", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/ai-text-cleaner"],
    en: { name: "AI Watermark & Markdown Cleaner", tagline: "Spot hidden Unicode characters, strip Markdown symbols, and replace repetitive em-dashes right in your browser.", description: "A clear, browser-local NavoKit text cleaner that reveals invisible Unicode characters, strips Markdown formatting while keeping paragraphs readable, cleans up em-dashes and smart quotes, and explains hidden characters vs. statistical watermarks honestly.", features: ["Unicode X-Ray highlights exact hidden characters (U+200B, U+00A0, BOM)", "Cleanly removes Markdown symbols, em-dashes, and curly quotes", "Honestly explains hidden Unicode characters vs. statistical AI watermarks"] },
    zh: { name: "AI 隐形字符与 Markdown 净化器", tagline: "本地 X 光透视并清除零宽 Unicode 隐形字符、一键去除 Markdown 星号井号与破折号。", description: "NavoKit 透明诚实的纯前端文本净化工具，可精准定位零宽空格等隐形 Unicode 码位、智能去除 Markdown 格式符号与 AI 破折号，并如实区分剪贴板隐形字符与模型统计词频水印的边界。", features: ["Unicode 隐形字符 X 光透视，显示精确码位与字符位置", "智能去除 Markdown 星号/井号/链接语法与 Em-dash 破折号", "纯浏览器零上传，并可一键联动 AI 味/套话检测器"] },
  },
  {
    slug: "claude-md-generator", website: "https://www.navokit.com/en/tools/claude-md-generator", internalPath: "/tools/claude-md-generator", kind: "utility", pricing: "free", categoryIds: ["coding", "agents-automation"], topicIds: ["teams-agents"], icon: "Cfg", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/claude-md-generator"],
    en: { name: "CLAUDE.md & AGENTS.md Generator", tagline: "Create matching CLAUDE.md, AGENTS.md, and .cursorrules project files from one form, with optional no-filler rules.", description: "A browser-local NavoKit builder for coding agents. Set your tech stack, test commands, and off-limits folders once to export matching CLAUDE.md, AGENTS.md, and .cursorrules files.", features: ["Exports matching CLAUDE.md, AGENTS.md, and .cursorrules from one profile", "Ready-to-use presets for Next.js, Python FastAPI, Go, and Rust", "Optional no-filler and strict test-verification rules"] },
    zh: { name: "CLAUDE.md & AGENTS.md 生成器", tagline: "一次配置同步生成 CLAUDE.md、AGENTS.md 与 .cursorrules，并内置反 AI 废话输出纪律规则。", description: "NavoKit 面向 AI 编程 Agent 的纯前端配置生成器，勾选技术栈、构建测试命令与代码规范，即可一键同步导出适配 Claude Code、Codex 与 Cursor 的项目指令文件。", features: ["单页同步生成 CLAUDE.md、AGENTS.md 与 .cursorrules 三种格式", "内置 Next.js、Python、Go、Rust 等常见项目预设与命令模板", "可选注入 NavoKit 反 AI 客套与废话输出纪律规则"] },
  },
  {
    slug: "llm-vram-calculator", website: "https://www.navokit.com/en/tools/llm-vram-calculator", internalPath: "/tools/llm-vram-calculator", kind: "utility", pricing: "free", categoryIds: ["coding", "research"], topicIds: [], icon: "Vrm", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/llm-vram-calculator"],
    en: { name: "LLM VRAM & GPU Calculator", tagline: "Estimate GPU memory, KV cache, and tokens/sec for DeepSeek V4.1, Qwen, Llama, and custom local models.", description: "A browser-local NavoKit hardware calculator that breaks down model weights, KV cache (GQA and MLA), and runtime overhead across Q2–FP16 quantizations, matching DeepSeek V4.1 Flash and open models against NVIDIA GPUs and Apple Silicon Macs.", features: ["Splits memory into model weights, KV cache (GQA/MLA), and runtime overhead", "Includes calibrated presets for DeepSeek V4.1 Flash MoE, Qwen, and Llama", "Checks fit and speed across 12 NVIDIA RTX/H100 and Apple Silicon Macs"] },
    zh: { name: "本地大模型 VRAM 显存计算器", tagline: "精确计算 DeepSeek V4.1、Qwen、Llama 等开源模型在不同量化与上下文下的显存占用与推荐显卡/Mac。", description: "NavoKit 纯前端本地部署显存与带宽估算工具，拆解模型权重、KV Cache（支持 GQA/MLA）与推理开销，直观对比 NVIDIA 多卡与 Apple Silicon 统一内存能否流畅运行 DeepSeek V4.1 等热门开源模型。", features: ["精准拆解权重显存、KV Cache 缓存与运行时开销", "内置 DeepSeek V4.1 Flash MoE、Qwen、Llama 等模型与自定义参数", "自动匹配 RTX 4090/5090、H100/H200 与 Mac Studio 16GB–512GB 配置"] },
  },
  {
    slug: "claude-limit-calculator", website: "https://www.navokit.com/en/tools/claude-limit-calculator", internalPath: "/tools/claude-limit-calculator", kind: "utility", pricing: "free", categoryIds: ["assistants"], topicIds: [], icon: "Lim", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/claude-limit-calculator"],
    en: { name: "Claude Weekly Limit & Plan Calculator", tagline: "Check 5-hour reset times, 7-day weekly usage, and compare Claude Pro ($20), Max ($100), Ultra ($200), and API costs.", description: "A browser-local NavoKit planner for Claude usage limits. Estimate how your daily chats and Claude Code sessions use your 5-hour and weekly limits, find reset times, and compare Pro, Max (5x), Ultra (10x, no 5-hour cap), and API costs.", features: ["5-hour rolling session and 7-day weekly reset planner", "Side-by-side Claude Pro ($20), Max ($100 / 5x), and Ultra ($200 / 10x) comparison", "Direct Opus 5.6 and Sonnet 5.6 API cost check"] },
    zh: { name: "Claude 限额与套餐划算度计算器", tagline: "规划 5 小时滚动窗口与每周上限重置时间，对比 Claude Pro ($20)、Max ($100) 与 Ultra ($200) 方案。", description: "NavoKit 纯前端 Claude 额度规划器，按你的日常对话与 Claude Code 重度编程节奏估算 5 小时滚动窗口与 7 天周上限消耗、推算重置时间，并对比 Pro、Max（5x）、Ultra（10x 且免 5 小时限流）与 API 按量成本。", features: ["5 小时滚动窗口与 7 天周限额重置时间排程计算", "直观对比 Pro ($20)、Max ($100) 与 Ultra ($200) 档位适配度", "同步对照 Opus 5.6 / Sonnet 5.6 API 按量计费盈亏平衡点"] },
  },
  {
    slug: "json-to-toon", website: "https://www.navokit.com/en/tools/json-to-toon", internalPath: "/tools/json-to-toon", kind: "utility", pricing: "free", categoryIds: ["coding"], topicIds: [], icon: "Ton", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/json-to-toon"],
    en: { name: "JSON to TOON Converter", tagline: "Convert JSON to TOON (Token-Oriented Object Notation) and back right in your browser to save LLM prompt tokens.", description: "A browser-local NavoKit tool that converts JSON into compact TOON format and parses TOON back to JSON, showing live character and estimated token savings.", features: ["Two-way JSON ↔ TOON converter with compact table headers for arrays", "Live character and estimated LLM token savings", "Runs locally in your browser so private API data stays safe"] },
    zh: { name: "JSON 转 TOON 省 Token 转换器", tagline: "浏览器本地实现 JSON 与 TOON（面向 Token 的对象表示法）双向互转，实时测算 LLM 提示词 Token 节省率。", description: "NavoKit 纯前端开发者工具，将冗余键名的 JSON 数组与嵌套对象压缩为紧凑的 TOON 格式并支持无损还原，实时展示字符与估算 LLM Token 节省比例，数据完全不离本地。", features: ["支持 JSON ↔ TOON 双向无损互转与表格化数组压缩", "实时计算字符数与估算 LLM Prompt Token 节省百分比", "纯前端本地运行，可放心粘贴真实业务 API JSON 数据"] },
  },
  {
    slug: "markdown-to-image", website: "https://www.navokit.com/en/tools/markdown-to-image", internalPath: "/tools/markdown-to-image", kind: "utility", pricing: "free", categoryIds: ["productivity"], topicIds: ["creator-essentials"], icon: "Md", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/markdown-to-image"],
    en: { name: "Markdown to Image", tagline: "Turn notes and AI answers into shareable image cards.", description: "A NavoKit utility for rendering Markdown in your browser and exporting or copying a PNG image.", features: ["Local browser rendering", "Light & dark themes with 4:5 and 16:9 presets", "Copy PNG or download 2x PNG"] },
    zh: { name: "Markdown 转图片", tagline: "将笔记与 AI 回答整理成可分享的图片卡片。", description: "NavoKit 的实用工具，在浏览器中渲染 Markdown 并支持一键复制或导出 2x PNG 图片。", features: ["浏览器本地渲染", "浅色/深色主题与 4:5、16:9 画幅预设", "一键复制或下载 2x PNG"] },
  },
  {
    slug: "mermaid-to-image", website: "https://www.navokit.com/en/tools/mermaid-to-image", internalPath: "/tools/mermaid-to-image", kind: "utility", pricing: "free", categoryIds: ["coding"], topicIds: ["creator-essentials"], icon: "Mm", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/mermaid-to-image"],
    en: { name: "Mermaid to Image", tagline: "Render Mermaid flowcharts, sequence diagrams, and ER models into PNG or SVG locally.", description: "A browser-local NavoKit utility that converts Mermaid diagram syntax from ChatGPT, Claude, or technical docs into crisp 2x PNG or vector SVG.", features: ["100% browser-local Mermaid rendering", "Copy PNG, download 2x PNG, or export vector SVG", "Light & dark themes with starter diagram templates"] },
    zh: { name: "Mermaid 转图片", tagline: "在浏览器本地把 Mermaid 流程图、时序图与架构图导出为 PNG 或 SVG。", description: "NavoKit 的纯前端图表工具，将 ChatGPT、Claude 或文档里的 Mermaid 语法转为 2x 高清 PNG 与矢量 SVG。", features: ["纯浏览器本地渲染，架构图不上传", "支持一键复制 PNG、下载 2x PNG 与矢量 SVG", "内置浅色/深色主题与 4 种常用图表模板"] },
  },
  {
    slug: "ai-word-checker", website: "https://www.navokit.com/en/tools/ai-word-checker", internalPath: "/tools/ai-word-checker", kind: "utility", pricing: "free", categoryIds: ["writing"], topicIds: ["creator-essentials"], icon: "Aw", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/ai-word-checker"],
    en: { name: "AI Buzzword Checker", tagline: "Spot Claude and ChatGPT overused words locally, replace clichés, and copy a custom system prompt.", description: "A browser-local NavoKit utility that highlights 70+ overused English and Chinese AI buzzwords, suggests plain replacements, and builds a tailored Claude Projects or CLAUDE.md anti-cliché prompt.", features: ["Deterministic lexical scan across 5 cliché categories", "One-click inline replacement and Auto-clean with Undo", "Custom System Prompt & CLAUDE.md generator"] },
    zh: { name: "AI 味/套话检测器", tagline: "在浏览器本地高亮标出 Claude 与 ChatGPT 高频套话，一键替换人话并生成反套话提示词。", description: "NavoKit 的纯前端写作润色工具，即时检测 70+ 中英文高频 AI 腔调词，支持一键替换与定制 Claude Projects / CLAUDE.md 规则生成。", features: ["内置 5 大类 70+ 中英文高频 AI 套话词库", "点击高亮词逐条替换或一键去 AI 味（支持撤销）", "自动生成定制 System Prompt 与 CLAUDE.md 配置"] },
  },
  {
    slug: "ai-social-booster", website: "https://www.navokit.com/en/tools/ai-social-booster", internalPath: "/tools/ai-social-booster", kind: "utility", pricing: "free", categoryIds: ["writing"], topicIds: ["creator-essentials"], icon: "Aa", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/ai-social-booster"],
    en: { name: "AI Social Post Generator", tagline: "Turn an idea into editable social media drafts.", description: "A NavoKit utility that drafts social copy for review and personalization. Availability depends on the connected AI service.", features: ["Drafts from a short idea", "Multiple social formats", "Editable copy"] },
    zh: { name: "AI 社媒文案", tagline: "从一个想法开始，生成可继续编辑的社媒草稿。", description: "NavoKit 的社媒文案工具，生成的草稿需自行检查与调整。可用性取决于所连接的 AI 服务。", features: ["从简短想法生成草稿", "多种社媒格式", "可编辑文案"] },
  },
  {
    slug: "free-ai-video-generator", website: "https://www.navokit.com/en/tools/free-ai-video-generator", internalPath: "/tools/free-ai-video-generator", kind: "utility", pricing: "free", categoryIds: ["video"], topicIds: ["video-workflows"], icon: "Vi", accent: "#0B1220", platforms: ["Web"], sourceUrls: ["https://www.navokit.com/en/tools/free-ai-video-generator"],
    en: { name: "Free AI Video Generator", tagline: "Try turning a text prompt into a short video.", description: "A NavoKit utility for trying text-to-video generation. Free shared capacity is limited, and requests may need to be retried.", features: ["Text-to-video prompts", "Landscape, portrait, and square formats", "Limited shared capacity"] },
    zh: { name: "AI 视频生成器", tagline: "输入文字描述，尝试生成一段短视频。", description: "NavoKit 的文字转视频工具。免费共享额度有限，繁忙时可能需要重试。", features: ["文字转视频", "横屏、竖屏与方形格式", "有限共享额度"] },
  },
];

const EDITORIAL_CATALOG_ORDER: readonly string[] = [
  "pexo",
  "flora",
  "chatgpt-to-word",
  "onlook",
  "aqua-voice",
  "markdown-to-image",
  "msty",
  "tucky",
  "mermaid-to-image",
  "granola",
  "sloyd",
  "llm-vram-calculator",
  "rill",
  "scira",
  "chatgpt-table-to-excel",
  "omi",
  "lex",
  "ai-text-cleaner",
  "sim",
  "velozity",
  "claude-md-generator",
  "undermind",
  "willow-voice",
  "ai-word-checker",
  "krev",
  "yonaris",
  "claude-limit-calculator",
  "hyper3d-rodin",
  "enconvo",
  "json-to-toon",
  "exa",
  "recall",
  "voicewarp",
  "looki-l1",
  "asta",
  "mochi-desktop-pet",
  "odyssey",
  "shift-calendar-alarm",
  "airi",
  "rosebud-ai",
  "free-ai-video-generator",
  "railmystery",
  "ai-social-booster",
];

const editorialRank = new Map(EDITORIAL_CATALOG_ORDER.map((slug, index) => [slug, index]));
const orderedProducts: ProductEntry[] = [...products].sort(
  (a, b) => (editorialRank.get(a.slug) ?? 999) - (editorialRank.get(b.slug) ?? 999),
);

export function getCatalogProducts(lang: Locale): CatalogProduct[] {
  return orderedProducts.map(({ en, zh, ...product }) => ({ ...product, ...(lang === "zh" ? zh : en) }));
}

export function getCatalogProduct(lang: Locale, slug: string) {
  return getCatalogProducts(lang).find(product => product.slug === slug);
}

export function getTopics(lang: Locale): Topic[] {
  return topics.map(({ en, zh, ...topic }) => ({ ...topic, ...(lang === "zh" ? zh : en) }));
}

export function getTopic(lang: Locale, id: string) {
  return getTopics(lang).find(topic => topic.id === id);
}
