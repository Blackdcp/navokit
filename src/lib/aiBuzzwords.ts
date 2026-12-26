export type BuzzwordCategory = "verb" | "adjective" | "metaphor" | "opener" | "transition";

export interface BuzzwordRule {
  id: string;
  phrase: string;
  lang: "en" | "zh";
  category: BuzzwordCategory;
  replacement: string;
  autoReplace?: string; // safe drop-in replacement when user clicks Replace / Auto-Clean
  tip: { en: string; zh: string };
}

export interface BuzzwordMatch {
  rule: BuzzwordRule;
  index: number;
  length: number;
  matchedText: string;
}

export const CATEGORY_LABELS: Record<BuzzwordCategory, { en: string; zh: string }> = {
  verb: { en: "Overused verb", zh: "空洞动词" },
  adjective: { en: "Inflated adjective", zh: "夸张形容词" },
  metaphor: { en: "Stock metaphor", zh: "陈旧比喻" },
  opener: { en: "AI opener", zh: "AI 开场白" },
  transition: { en: "Filler transition", zh: "废话过渡" },
};

export const BUZZWORD_RULES: BuzzwordRule[] = [
  // English — Openers (Claude & ChatGPT signatures)
  { id: "en-heres-my-honest-take", phrase: "here's my honest take", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Classic Claude opener; state the opinion directly.", zh: "Claude 经典口头禅，直接说观点即可。" } },
  { id: "en-honest-take", phrase: "honest take", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Classic Claude opener; state the opinion directly.", zh: "Claude 经典口头禅，直接说观点即可。" } },
  { id: "en-completely-candid", phrase: "to be completely candid", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Throat-clearing phrase that adds zero facts.", zh: "无信息量的铺垫句，建议直接删掉。" } },
  { id: "en-heres-the-thing", phrase: "here's the thing", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Overused conversational filler.", zh: "高频口语套话，直接抛结论更有力。" } },
  { id: "en-break-it-down", phrase: "let's break it down", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Just show the breakdown without announcing it.", zh: "直接列出拆解步骤，无需预告。" } },
  { id: "en-great-question", phrase: "great question", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Assistant cheerleading filler.", zh: "典型的助手式客套开场白。" } },
  { id: "en-absolutely-right", phrase: "you're absolutely right", lang: "en", category: "opener", replacement: "delete opener", autoReplace: "", tip: { en: "Sycophantic Claude Code / chat opener.", zh: "Claude 常见的讨好型开场白。" } },

  // English — Stock Metaphors
  { id: "en-load-bearing", phrase: "load-bearing", lang: "en", category: "metaphor", replacement: "critical / core", autoReplace: "core", tip: { en: "Signature Claude metaphor; use a plain concrete adjective.", zh: "Claude 高频比喻词，改用具体描述。" } },
  { id: "en-tapestry", phrase: "tapestry", lang: "en", category: "metaphor", replacement: "mix / system", autoReplace: "mix", tip: { en: "One of the most recognizable LLM clichés.", zh: "大模型最具代表性的套话之一。" } },
  { id: "en-testament-to", phrase: "testament to", lang: "en", category: "metaphor", replacement: "proof of", autoReplace: "proof of", tip: { en: "Replace dramatic phrasing with direct evidence.", zh: "改为更直接的事实表达。" } },
  { id: "en-double-edged-sword", phrase: "double-edged sword", lang: "en", category: "metaphor", replacement: "trade-off", autoReplace: "trade-off", tip: { en: "Name the exact upside and downside instead.", zh: "直接写出具体利弊与取舍。" } },
  { id: "en-paradigm-shift", phrase: "paradigm shift", lang: "en", category: "metaphor", replacement: "major change", autoReplace: "major change", tip: { en: "Overused tech buzzword.", zh: "泛滥的科技行业套话。" } },
  { id: "en-ever-evolving", phrase: "ever-evolving", lang: "en", category: "metaphor", replacement: "changing", autoReplace: "changing", tip: { en: "Replace with what actually changed.", zh: "改为说明具体发生了什么变化。" } },
  { id: "en-in-todays-fast-paced-world", phrase: "in today's fast-paced world", lang: "en", category: "metaphor", replacement: "today", autoReplace: "Today", tip: { en: "Generic AI intro cliché.", zh: "典型的 AI 开头空话。" } },
  { id: "en-fast-paced-world", phrase: "fast-paced world", lang: "en", category: "metaphor", replacement: "modern market", autoReplace: "modern market", tip: { en: "Generic AI intro cliché.", zh: "典型的 AI 开头空话。" } },
  { id: "en-beacon-of", phrase: "beacon of", lang: "en", category: "metaphor", replacement: "example of", autoReplace: "example of", tip: { en: "Overly theatrical phrasing.", zh: "过于浮夸的修辞。" } },
  { id: "en-game-changer", phrase: "game-changer", lang: "en", category: "metaphor", replacement: "major upgrade", autoReplace: "major upgrade", tip: { en: "Quantify the real improvement instead.", zh: "尽量用具体数字替代夸张评价。" } },
  { id: "en-game-changing", phrase: "game-changing", lang: "en", category: "metaphor", replacement: "significant", autoReplace: "significant", tip: { en: "Show the measurable result instead.", zh: "改为具体可衡量的结果。" } },

  // English — Overused Verbs
  { id: "en-delve", phrase: "delve", lang: "en", category: "verb", replacement: "explore / examine", autoReplace: "explore", tip: { en: "The #1 most flagged AI verb.", zh: "最容易暴露 AI 味的英文动词。" } },
  { id: "en-unpack", phrase: "unpack", lang: "en", category: "verb", replacement: "explain", autoReplace: "explain", tip: { en: "Plain 'explain' reads cleaner.", zh: "直接用 explain 更自然。" } },
  { id: "en-leverage", phrase: "leverage", lang: "en", category: "verb", replacement: "use", autoReplace: "use", tip: { en: "Corporate jargon favored by LLMs.", zh: "模型偏爱的职场官话，用 use 即可。" } },
  { id: "en-foster", phrase: "foster", lang: "en", category: "verb", replacement: "encourage / build", autoReplace: "build", tip: { en: "Vague verb; specify the concrete action.", zh: "过于笼统，建议换成具体动作。" } },
  { id: "en-elevate", phrase: "elevate", lang: "en", category: "verb", replacement: "improve", autoReplace: "improve", tip: { en: "Marketing fluff; use 'improve' or state the gain.", zh: "营销套话，用 improve 更实在。" } },
  { id: "en-underscore", phrase: "underscore", lang: "en", category: "verb", replacement: "highlight / show", autoReplace: "show", tip: { en: "Heavy essay verb overused by Claude.", zh: "Claude 高频论文式动词。" } },
  { id: "en-navigate", phrase: "navigate", lang: "en", category: "verb", replacement: "handle / work through", autoReplace: "handle", tip: { en: "Overused metaphor for 'handle'.", zh: "高频抽象动词，直接说 handle。" } },
  { id: "en-harness", phrase: "harness", lang: "en", category: "verb", replacement: "use", autoReplace: "use", tip: { en: "Use plain 'use' instead.", zh: "用普通的 use 读起来更像真人。" } },
  { id: "en-embark", phrase: "embark", lang: "en", category: "verb", replacement: "start", autoReplace: "start", tip: { en: "Unnecessarily dramatic; say 'start'.", zh: "过于戏剧化，直接用 start。" } },
  { id: "en-streamline", phrase: "streamline", lang: "en", category: "verb", replacement: "simplify", autoReplace: "simplify", tip: { en: "Overused SaaS/AI verb.", zh: "高频 SaaS 套话，改用 simplify。" } },

  // English — Inflated Adjectives
  { id: "en-crucial", phrase: "crucial", lang: "en", category: "adjective", replacement: "key / important", autoReplace: "key", tip: { en: "Overused in almost every AI summary.", zh: "AI 总结里出现频率极高。" } },
  { id: "en-pivotal", phrase: "pivotal", lang: "en", category: "adjective", replacement: "key", autoReplace: "key", tip: { en: "Inflated filler adjective.", zh: "过度拔高的形容词。" } },
  { id: "en-nuanced", phrase: "nuanced", lang: "en", category: "adjective", replacement: "specific / detailed", autoReplace: "detailed", tip: { en: "Claude favorite; explain the actual nuance instead.", zh: "Claude 爱用词，直接讲清细节。" } },
  { id: "en-robust", phrase: "robust", lang: "en", category: "adjective", replacement: "reliable", autoReplace: "reliable", tip: { en: "Overused tech filler; say what makes it reliable.", zh: "泛滥技术形容词，改用 reliable。" } },
  { id: "en-seamless", phrase: "seamless", lang: "en", category: "adjective", replacement: "smooth", autoReplace: "smooth", tip: { en: "Classic AI marketing adjective.", zh: "经典 AI 宣传腔。" } },
  { id: "en-comprehensive", phrase: "comprehensive", lang: "en", category: "adjective", replacement: "complete", autoReplace: "complete", tip: { en: "State what is included instead of claiming 'comprehensive'.", zh: "不如直接说明包含哪些内容。" } },
  { id: "en-vibrant", phrase: "vibrant", lang: "en", category: "adjective", replacement: "active", autoReplace: "active", tip: { en: "Stock LLM adjective.", zh: "常见模型默认形容词。" } },
  { id: "en-paramount", phrase: "paramount", lang: "en", category: "adjective", replacement: "essential", autoReplace: "essential", tip: { en: "Overly formal for web writing.", zh: "过于书面化的套话。" } },
  { id: "en-meticulous", phrase: "meticulous", lang: "en", category: "adjective", replacement: "careful", autoReplace: "careful", tip: { en: "Prefer simpler everyday words.", zh: "换成更平实的词汇。" } },
  { id: "en-transformative", phrase: "transformative", lang: "en", category: "adjective", replacement: "high-impact", autoReplace: "major", tip: { en: "Show the concrete change instead.", zh: "改为写明具体带来了什么改变。" } },
  { id: "en-intricate", phrase: "intricate", lang: "en", category: "adjective", replacement: "complex", autoReplace: "complex", tip: { en: "Frequently paired with 'delve' and 'tapestry'.", zh: "常与 delve/tapestry 成套出现。" } },

  // English — Filler Transitions
  { id: "en-important-to-note", phrase: "it's important to note that", lang: "en", category: "transition", replacement: "delete filler", autoReplace: "", tip: { en: "Delete and start directly with the fact.", zh: "直接删掉，把后面的事实放句首。" } },
  { id: "en-important-to-note-2", phrase: "it is important to note that", lang: "en", category: "transition", replacement: "delete filler", autoReplace: "", tip: { en: "Delete and state the point directly.", zh: "删掉铺垫，直接说重点。" } },
  { id: "en-worth-noting", phrase: "it is worth noting that", lang: "en", category: "transition", replacement: "delete filler", autoReplace: "", tip: { en: "Unnecessary hedging lead-in.", zh: "多余的缓冲句，直接删除。" } },
  { id: "en-undeniably", phrase: "undeniably", lang: "en", category: "transition", replacement: "delete adverb", autoReplace: "", tip: { en: "Strong claims need evidence, not adverbs.", zh: "强观点靠事实，不靠副词撑场。" } },
  { id: "en-in-conclusion", phrase: "in conclusion", lang: "en", category: "transition", replacement: "delete transition", autoReplace: "", tip: { en: "School-essay phrasing overused by LLMs.", zh: "模板式结尾套话，建议删掉。" } },
  { id: "en-to-summarize", phrase: "to summarize", lang: "en", category: "transition", replacement: "delete transition", autoReplace: "", tip: { en: "Just give the takeaway directly.", zh: "直接给核心结论更利落。" } },
  { id: "en-end-of-day", phrase: "at the end of the day", lang: "en", category: "transition", replacement: "ultimately / delete", autoReplace: "", tip: { en: "Empty filler cliché.", zh: "无信息量的口头禅。" } },
  { id: "en-furthermore", phrase: "furthermore", lang: "en", category: "transition", replacement: "also", autoReplace: "Also", tip: { en: "Formal transition overused in AI paragraphs.", zh: "AI 段落里高频出现的生硬连接词。" } },
  { id: "en-moreover", phrase: "moreover", lang: "en", category: "transition", replacement: "also", autoReplace: "Also", tip: { en: "Use simpler connectors or split sentences.", zh: "用更自然的连接词或拆短句。" } },

  // Chinese — AI Cliché Phrases
  { id: "zh-shenru-tantao", phrase: "深入探讨", lang: "zh", category: "verb", replacement: "拆解 / 看看", autoReplace: "拆解", tip: { en: "Direct translation of 'delve into'.", zh: "英文 delve into 的典型机翻 AI 腔。" } },
  { id: "zh-shendu-pouxi", phrase: "深度剖析", lang: "zh", category: "verb", replacement: "分析", autoReplace: "分析", tip: { en: "Inflated AI article verb.", zh: "过度拔高的 AI 文章高频词。" } },
  { id: "zh-zhankai-shuoshuo", phrase: "展开说说", lang: "zh", category: "opener", replacement: "直接写要点", autoReplace: "", tip: { en: "Unnecessary conversational announcement.", zh: "没必要预告，直接讲核心内容。" } },
  { id: "zh-funeng", phrase: "赋能", lang: "zh", category: "verb", replacement: "帮助 / 提升", autoReplace: "帮助", tip: { en: "Empty corporate buzzword.", zh: "空洞的互联网黑话，换成具体动作。" } },
  { id: "zh-qiaodong", phrase: "撬动", lang: "zh", category: "verb", replacement: "带动", autoReplace: "带动", tip: { en: "Overused marketing verb.", zh: "高频夸张动词，改用平实表达。" } },
  { id: "zh-baojiahuhang", phrase: "保驾护航", lang: "zh", category: "verb", replacement: "保障", autoReplace: "保障", tip: { en: "Classic AI PR cliché.", zh: "典型公关稿/AI 腔调。" } },
  { id: "zh-shendu-ronghe", phrase: "深度融合", lang: "zh", category: "verb", replacement: "结合", autoReplace: "结合", tip: { en: "Plain '结合' is cleaner.", zh: "直接说“结合”更自然。" } },
  { id: "zh-zhiguan-zhongyao", phrase: "至关重要", lang: "zh", category: "adjective", replacement: "很关键", autoReplace: "很关键", tip: { en: "Chinese counterpart of 'crucial'.", zh: "crucial 的典型高频机翻。" } },
  { id: "zh-dianfuxing", phrase: "颠覆性", lang: "zh", category: "adjective", replacement: "明显 / 较大", autoReplace: "明显", tip: { en: "Replace hype with concrete metrics.", zh: "用具体事实和数字替代夸张评价。" } },
  { id: "zh-wufeng-xianjie", phrase: "无缝衔接", lang: "zh", category: "adjective", replacement: "直接衔接", autoReplace: "直接衔接", tip: { en: "Chinese counterpart of 'seamless'.", zh: "seamless 的典型 AI 表达。" } },
  { id: "zh-jiju-renxing", phrase: "极具韧性", lang: "zh", category: "adjective", replacement: "稳定", autoReplace: "稳定", tip: { en: "Overused translation of 'robust'.", zh: "robust 的高频生硬翻译。" } },
  { id: "zh-quanfangwei", phrase: "全方位", lang: "zh", category: "adjective", replacement: "完整 / 覆盖多环节", autoReplace: "完整", tip: { en: "List what is actually covered instead.", zh: "不如直接列明具体覆盖哪些点。" } },
  { id: "zh-lichengbei", phrase: "里程碑式", lang: "zh", category: "adjective", replacement: "重要", autoReplace: "重要", tip: { en: "Overly dramatic PR adjective.", zh: "过于浮夸的公关修饰词。" } },
  { id: "zh-qiansuoweiyou", phrase: "前所未有", lang: "zh", category: "adjective", replacement: "显著", autoReplace: "显著", tip: { en: "Avoid unverifiable superlatives.", zh: "尽量避免难以证伪的绝对化形容词。" } },
  { id: "zh-jiaozhi-huajuan", phrase: "交织的画卷", lang: "zh", category: "metaphor", replacement: "删去比喻", autoReplace: "", tip: { en: "Literal translation of 'tapestry'.", zh: "tapestry 的直译，AI 味极重。" } },
  { id: "zh-shuangrenjian", phrase: "双刃剑", lang: "zh", category: "metaphor", replacement: "利弊 / 取舍", autoReplace: "取舍", tip: { en: "State the concrete pros and cons.", zh: "直接说清楚代价和收益。" } },
  { id: "zh-fanshi-zhuanyi", phrase: "范式转移", lang: "zh", category: "metaphor", replacement: "方式变化", autoReplace: "方式变化", tip: { en: "Translation of 'paradigm shift'.", zh: "paradigm shift 的高频套话。" } },
  { id: "zh-bingshan-yijiao", phrase: "冰山一角", lang: "zh", category: "metaphor", replacement: "一小部分", autoReplace: "一小部分", tip: { en: "Overused cliché metaphor.", zh: "陈旧比喻，直接给比例或事实。" } },
  { id: "zh-laoshishuo", phrase: "老实说", lang: "zh", category: "opener", replacement: "删除开场白", autoReplace: "", tip: { en: "Chinese counterpart of 'honest take'.", zh: "Claude 常见口头禅，直接删掉。" } },
  { id: "zh-shuoshihua", phrase: "说实话", lang: "zh", category: "opener", replacement: "删除开场白", autoReplace: "", tip: { en: "Conversational filler opener.", zh: "无信息量的口语开头。" } },
  { id: "zh-haowenti", phrase: "好问题", lang: "zh", category: "opener", replacement: "删除客套", autoReplace: "", tip: { en: "Assistant praise filler.", zh: "典型助手式夸奖废话。" } },
  { id: "zh-wanquan-zhengque", phrase: "你完全正确", lang: "zh", category: "opener", replacement: "删除客套", autoReplace: "", tip: { en: "Sycophantic LLM opener.", zh: "讨好型 AI 开场白。" } },
  { id: "zh-bukefouren", phrase: "不可否认", lang: "zh", category: "transition", replacement: "删去过渡词", autoReplace: "", tip: { en: "Translation of 'undeniably'.", zh: "undeniably 的高频机翻。" } },
  { id: "zh-haowuyiwen", phrase: "毫无疑问", lang: "zh", category: "transition", replacement: "删去副词", autoReplace: "", tip: { en: "Replace empty certainty with facts.", zh: "与其说毫无疑问，不如直接摆证据。" } },
  { id: "zh-zhide-zhuyi", phrase: "值得注意的是", lang: "zh", category: "transition", replacement: "删去过渡句", autoReplace: "", tip: { en: "Translation of 'it is worth noting'.", zh: "典型水字数过渡语，建议删除。" } },
  { id: "zh-xuyao-qiangdiao", phrase: "需要强调的是", lang: "zh", category: "transition", replacement: "删去过渡句", autoReplace: "", tip: { en: "State the emphasized fact directly.", zh: "直接把重点放在第一句。" } },
  { id: "zh-zongeryanzhi", phrase: "总而言之", lang: "zh", category: "transition", replacement: "删去总结套话", autoReplace: "", tip: { en: "Template essay ending.", zh: "AI 模板式收尾，直接给结论。" } },
  { id: "zh-zongshang-suoshu", phrase: "综上所述", lang: "zh", category: "transition", replacement: "删去总结套话", autoReplace: "", tip: { en: "Overused LLM summary opener.", zh: "典型 AI 结尾套话。" } },
  { id: "zh-benzhi-shang", phrase: "从本质上讲", lang: "zh", category: "transition", replacement: "删去或直说", autoReplace: "", tip: { en: "Filler framing phrase.", zh: "高频空洞拔高语。" } },
];

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const COMPILED_RULES = BUZZWORD_RULES.map(rule => ({
  rule,
  pattern: rule.lang === "en"
    // Match both straight apostrophes (') and typographic curly apostrophes (’)
    ? new RegExp(`\\b${escapeRegex(rule.phrase).replace(/'/g, "['’]")}\\b`, "gi")
    : new RegExp(escapeRegex(rule.phrase), "g"),
}));

/**
 * Deterministic lexical scan for overused AI buzzwords and cliché transitions.
 * Runs 100% locally in the browser with zero network calls.
 */
export function scanAiBuzzwords(text: string): BuzzwordMatch[] {
  if (!text.trim()) return [];
  const rawMatches: BuzzwordMatch[] = [];

  for (const { rule, pattern } of COMPILED_RULES) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      rawMatches.push({
        rule,
        index: match.index,
        length: match[0].length,
        matchedText: match[0],
      });
    }
  }

  // Sort by start index ascending, preferring longer matches on ties, then remove overlaps
  rawMatches.sort((a, b) => a.index - b.index || b.length - a.length);
  const nonOverlapping: BuzzwordMatch[] = [];
  let cursor = -1;
  for (const item of rawMatches) {
    if (item.index >= cursor) {
      nonOverlapping.push(item);
      cursor = item.index + item.length;
    }
  }
  return nonOverlapping;
}

export function countTextUnits(text: string): number {
  const cjk = text.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z0-9']+/g)?.length ?? 0;
  return cjk + latin;
}

export function replaceMatchAt(text: string, match: BuzzwordMatch): string {
  const replacement = match.rule.autoReplace ?? "";
  let before = text.slice(0, match.index);
  let after = text.slice(match.index + match.length);

  if (!replacement) {
    // Clean up stray leading/trailing punctuation or double spaces when deleting a filler phrase
    after = after.replace(/^[,，:：;；\s]+/, "");
    const atSentenceStart = !before.trim() || /[.!?。！？\n]\s*$/.test(before);
    if (atSentenceStart && match.rule.lang === "en" && /^[a-z]/.test(after)) {
      after = after.charAt(0).toUpperCase() + after.slice(1);
    }
    if (before.endsWith(" ") && after.startsWith(" ")) {
      before = before.trimEnd();
    }
    return `${before}${after}`;
  }

  // Preserve sentence capitalization for English replacements
  let finalRep = replacement;
  if (match.rule.lang === "en" && /^[A-Z]/.test(match.matchedText)) {
    finalRep = finalRep.charAt(0).toUpperCase() + finalRep.slice(1);
  }
  return `${before}${finalRep}${after}`;
}

export function buildAntiBuzzwordPrompt(matches: BuzzwordMatch[], lang: "en" | "zh", forClaudeCode = false): string {
  const uniqueDetected = [...new Set(matches.map(m => m.rule.phrase))];
  const fallback = lang === "zh"
    ? ["深入探讨", "不可否认", "老实说", "至关重要", "综上所述", "值得注意的是", "Delve", "Honest take"]
    : ["Delve", "Honest take", "Load-bearing", "Tapestry", "Crucial", "Nuanced", "Undeniably", "It's important to note that"];
  const banned = [...new Set([...uniqueDetected, ...fallback])].slice(0, 14);

  if (forClaudeCode) {
    return lang === "zh"
      ? `## Output Style (CLAUDE.md — 禁用 AI 废话)\n- 回复保持简短、客观、直奔主题，禁止寒暄、夸奖或复述问题。\n- 严禁使用以下高频套话：${banned.join("、")}。\n- 只汇报实际改动、文件路径、命令验证结果和剩余风险。`
      : `## Output Style (CLAUDE.md — No AI Flavor Text)\n- Be terse and factual. Skip greetings, praise ("Great question!"), and conversational filler.\n- Never use: ${banned.map(w => `"${w}"`).join(", ")}.\n- Report only exact changes, file paths, command results, and remaining risks.`;
  }

  return lang === "zh"
    ? `# 反 AI 腔调系统提示词\n\n在所有回复中严格遵守以下写作规则：\n\n## 禁用词汇清单\n绝不要出现以下词汇或套话：\n${banned.map(w => `- ${w}`).join("\n")}\n\n## 写作准则\n1. 第一句直接给结论，不要写寒暄或背景废话。\n2. 用具体数字、案例和代价替代夸张形容词。\n3. 如果一句话不提供新信息或可执行动作，直接删掉。`
    : `# No AI Buzzwords — System Prompt\n\nFollow these rules in every response:\n\n## Banned Words & Phrases\nNever use any of the following:\n${banned.map(w => `- "${w}"`).join("\n")}\n\n## Tone Rules\n1. Start with the direct answer in sentence one—zero throat-clearing.\n2. Use concrete numbers, examples, and active verbs instead of vague adjectives.\n3. If a sentence adds no new information or action, cut it.`;
}
