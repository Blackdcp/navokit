import type { Metadata } from "next";
import ClaudeLimitCalculator from "@/components/ClaudeLimitCalculator";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "Claude 每周限额与 5 小时重置计算器 — Pro / Max / Ultra"
      : "Claude Weekly Limit & 5-Hour Reset Calculator (Pro vs Max vs Ultra)",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "免安装免费网页版 Claude 限额规划器：估算 5 小时滚动窗口与 7 天每周上限消耗、推算重置时刻，并对比 Pro ($20)、Max ($100/5x)、Ultra ($200/10x) 与 API 费用。"
      : "Calculate Claude 5-hour reset times and 7-day weekly usage locally. Compare Pro ($20), Max ($100), Ultra ($200), and direct API costs without installing an extension.",
    158,
  );
  const path = "/tools/claude-limit-calculator";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/claude-limit-calculator", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/claude-limit-calculator"],
    },
  };
}

export default async function ClaudeLimitCalculatorPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/claude-limit-calculator`;

  const answerFirst = zh
    ? "Claude 个人订阅（Web、桌面端与 Claude Code 共用同一个额度池）同时采用「5 小时滚动窗口」和「7 天每周上限」两套限流：Pro ($20/月) 为 1x 基准；Max ($100/月) 提供 5 倍 5 小时与每周额度及 $100 API 额度；Ultra ($200/月) 提供 10 倍周上限、$200 API 额度，并为已验证账号取消 5 小时滚动会话锁。使用上方计算器无需装插件即可估算你的真实限额压力与最佳重置节奏。"
    : "Claude plans share one quota pool across Claude.ai, desktop apps, and Claude Code, tracked by a 5-hour rolling window and a 7-day weekly cap. Pro ($20/mo) is the 1x baseline. Max ($100/mo) gives 5x on both limits plus $100 in API credits. Ultra ($200/mo) gives 10x weekly capacity plus $200 in API credits, and removes the 5-hour session cap for verified accounts. Estimate your usage and reset clock above with no browser extension needed.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: zh ? "搞清 5 小时滚动窗口与每周上限，再决定要不要升级 Max 或 Ultra。" : "Check your 5-hour and weekly usage before upgrading plans.",
    facts: zh
      ? [
          { label: "共享额度池", value: "Claude 网页端、移动端与 Claude Code 终端共享同一套 5 小时窗口与 7 天周上限。" },
          { label: "档位倍数", value: "Pro ($20) = 1x；Max ($100) = 5x（双窗口）；Ultra ($200) = 10x 周上限且已验证账号取消 5 小时限流。" },
          { label: "API 盈亏平衡", value: "按官方 Opus 5.6 ($4/$20) 与 Sonnet 5.6 ($2/$10) 费率同步测算直接走 API 的月度等效费用。" },
          { label: "零安装免授权", value: "纯浏览器本地计算，无需给第三方插件授予 Claude 账号 Cookie 或聊天权限。" },
        ]
      : [
          { label: "Shared pool", value: "Claude web, mobile, desktop, and Claude Code all draw from the same 5-hour and weekly limits." },
          { label: "Plan tiers", value: "Pro ($20) = 1x; Max ($100) = 5x both limits; Ultra ($200) = 10x weekly + no 5-hour cap (verified)." },
          { label: "API check", value: "Estimates equivalent direct API spend using official Opus 5.6 ($4/$20) and Sonnet 5.6 ($2/$10) rates." },
          { label: "No extension", value: "Runs locally in your browser without asking for your Claude login or cookies." },
        ],
    steps: zh
      ? [
          { title: "选择工作负载与模型比例", text: "区分日常写作、Claude Code 仓库开发或重度 Agent 任务，并滑动 Opus 5.6 与 Sonnet 5.6 的日常占比。" },
          { title: "设置首条消息开工时间", text: "输入你每天第一条消息的时间，立刻算出 5 小时滚动窗口解封与下一轮重置时刻。" },
          { title: "对比三档订阅与 API 费用", text: "一眼看清自己是否会撞上 5 小时短窗锁死或周上限，以及直接走 API 是否更省钱。" },
        ]
      : [
          { title: "Pick your workload & model mix", text: "Choose chat, Claude Code, or heavy agent sessions and set your Opus 5.6 vs. Sonnet 5.6 share." },
          { title: "Enter your start time", text: "See when your 5-hour window resets so you can time heavy coding sessions cleanly." },
          { title: "Compare Pro, Max, Ultra & API", text: "See right away whether you hit the 5-hour cap, the weekly limit, or save money with API billing." },
        ],
    useCases: zh
      ? [
          { title: "Claude Code 重度开发者选档", text: "判断是否该从 Pro 升到 Max ($100)，或因频繁触发 5 小时中断直接上 Ultra ($200)。" },
          { title: "错峰安排 5 小时窗口重置", text: "提前发一条轻量消息触发 5 小时计时，让真正的高强度编码落在重置前后的双倍窗口里。" },
          { title: "控制 Opus 5.6 额度燃烧速度", text: "定量查看把 Opus 5.6 占比从 80% 降到 20%（常规改码切 Sonnet 5.6）能多撑多少轮对话。" },
          { title: "团队预算测算", text: "拿等效 API 费用对照个人订阅月费，算清订阅性价比。" },
        ]
      : [
          { title: "Deciding between Max and Ultra", text: "Check if Max ($100) covers your weekly sprints, or if Ultra's removed 5-hour cap saves you from afternoon lockouts." },
          { title: "Timing 5-hour resets", text: "Plan when to send your first message so your quota refreshes right before your busiest coding hours." },
          { title: "Balancing Opus & Sonnet", text: "See how using Sonnet 5.6 for routine edits and saving Opus 5.6 for hard design tasks stretches your weekly limit." },
          { title: "Subscription vs. API", text: "Compare monthly subscription cost against direct API spend with prompt caching." },
        ],
    examples: [
      {
        title: zh ? "典型 Claude Code 开发者（每天 2 窗 × 25 轮 × 5 天，35% Opus）" : "Typical Claude Code Developer (2 sessions × 25 turns × 5 days, 35% Opus)",
        inputLabel: zh ? "使用画像" : "Usage Profile",
        input: "Workload: Claude Code (~30K ctx)\nTurns: 25/session × 2/day × 5 days/wk\nMix: 35% Opus 5.6 / 65% Sonnet 5.6",
        outputLabel: zh ? "测算结论" : "Result",
        output: zh
          ? "• Claude Pro ($20)：5 小时窗与周上限均明显超载（极易中途锁死）\n• Claude Max ($100)：5 小时窗约 43%、周上限约 43% → 充裕适配，且附赠 $100 API 额度\n• Claude Ultra ($200)：适合每天 4+ 小时重度多 Agent 马拉松或不想受 5 小时窗口打断的团队"
          : "• Claude Pro ($20): Well over both 5-hour and weekly limits\n• Claude Max ($100): ~43% 5-hour load and ~43% weekly cap → comfortable fit plus $100 API credits\n• Claude Ultra ($200): Best for full-day marathon coding where removing the 5-hour cap prevents lockouts",
      },
    ],
    limitations: zh
      ? [
          { title: "估算模型非官方实时剩余条数", text: "因保护隐私不读取你的 Claude 账号 Cookie，所有百分比均为基于公开档位倍数的规划模型；精确实时剩余额度请在 Claude 设置页查看。" },
        ]
      : [
          { title: "Planning estimate, not live account data", text: "To protect your privacy, NavoKit never reads your Claude account or cookies. Check Claude Settings → Usage for your exact live meter." },
        ],
    privacy: zh
      ? "纯前端本地计算，无需登录 Claude 账号，不收集任何使用数据。"
      : "Runs 100% in your browser. No Claude sign-in, no cookies, and zero server calls.",
    faqs: zh
      ? [
          { title: "Claude 的 5 小时限制是怎么算重置时间的？", text: "5 小时窗口不是按每天固定零点刷新，而是从你发出该周期第一条消息开始倒计时 5 小时后重置。因此很多人会在早上开工前提前发一条消息“激活窗口”，中午即可刷新一次额度。" },
          { title: "Claude 每周限额（Weekly Limit）和 5 小时限制有什么关系？", text: "两者同时生效（已验证的 Ultra 账号除外）：即使单个 5 小时窗口没用满，如果连续 7 天高强度跑大上下文 Opus 5.6，也可能先撞到 7 天总上限。" },
          { title: "Claude Max ($100) 和 Claude Ultra ($200) 最核心的区别是什么？", text: "除了每周额度从 5x 翻倍到 10x、附赠 API 额度从 $100 升到 $200 外，最大体感差距是：已验证的 Ultra 账号直接取消了 5 小时滚动窗口限制，只要周总量没用完，可以连续跑完一整天重度任务不中断。" },
          { title: "怎样最有效地省 Claude 额度？", text: "三条最立竿见影：① 常规改码与问答用 Sonnet 5.6，只在复杂架构和深度 Review 时切 Opus 5.6；② 及时 `/compact` 或开新对话，避免每轮反复重传 100K 历史记录；③ 用简洁的 CLAUDE.md 减少多余文件扫描。" },
        ]
      : [
          { title: "When does the Claude 5-hour limit reset?", text: "The 5-hour timer starts when you send your first message of a session, not at midnight. Sending a quick message earlier in the morning lets your window reset around midday." },
          { title: "How do the 5-hour limit and 7-day weekly limit work together?", text: "On Pro and Max, both limits apply at the same time across Claude.ai and Claude Code. Hitting either cap pauses usage until that window resets." },
          { title: "What is the biggest difference between Claude Max ($100) and Ultra ($200)?", text: "Ultra doubles weekly capacity (5x to 10x) and API credits ($100 to $200), and removes the 5-hour session cap for verified accounts so long coding sessions aren't interrupted." },
          { title: "How can I make my Claude weekly limit last longer?", text: "Use Sonnet 5.6 for routine edits (it costs half as much per token as Opus 5.6), start fresh threads when switching tasks so huge chat histories aren't resent every turn, and keep your CLAUDE.md short." },
        ],
    related: [
      {
        title: zh ? "Claude Max vs Ultra 完整对比" : "Claude Max vs Ultra Comparison",
        description: zh ? "逐项核对 $100 Max 与 $200 Ultra 的周限额、5 小时政策与 API 额度。" : "Side-by-side breakdown of $100 Max vs. $200 Ultra quotas and 5-hour rules.",
        href: `/${lang}/compare/claude-max-vs-ultra`,
      },
      {
        title: zh ? "Opus 5.6 vs Sonnet 5.6 对比" : "Claude Opus 5.6 vs Sonnet 5.6",
        description: zh ? "对比 1M 上下文、API 定价、提示词缓存与适用场景。" : "Compare 1M context, API pricing, prompt caching, and when to switch models.",
        href: `/${lang}/compare/opus-5-6-vs-sonnet-5-6`,
      },
      {
        title: zh ? "CLAUDE.md & AGENTS.md 生成器" : "CLAUDE.md & AGENTS.md Generator",
        description: zh ? "写一份克制精炼的 CLAUDE.md，从源头减少无谓上下文消耗。" : "Build concise CLAUDE.md rules that reduce redundant token burn.",
        href: `/${lang}/tools/claude-md-generator`,
      },
    ],
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "Claude 每周限额与 5 小时重置计算器" : "Claude Weekly Limit & 5-Hour Reset Calculator",
    appName: zh ? "Claude 限额计算器" : "Claude Limit Calculator",
    description: answerFirst,
    applicationCategory: "UtilitiesApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "Claude 限额计算器" : "Claude Limit Calculator", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <ClaudeLimitCalculator lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
