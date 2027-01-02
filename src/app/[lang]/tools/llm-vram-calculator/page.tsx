import type { Metadata } from "next";
import LlmVramCalculator from "@/components/LlmVramCalculator";
import { safeJsonLd, toolPageSchema } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh" }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = clampMetaTitle(
    zh
      ? "本地大模型 VRAM 显存计算器 — DeepSeek V4.1 / Qwen / Llama"
      : "LLM VRAM Calculator — DeepSeek V4.1, Qwen & Local GPU Sizing",
    " | NavoKit",
    68,
  );
  const description = clampMetaDescription(
    zh
      ? "免费浏览器本地大模型显存与硬件匹配计算器：精确拆解 DeepSeek V4.1 Flash MoE、Qwen、Llama 在 Q4–FP16 与长上下文下的权重、KV Cache 与显卡/Mac 统一内存需求。"
      : "Calculate GPU VRAM, KV cache, and tokens/sec for DeepSeek-V4.1 Flash, Qwen, and Llama across NVIDIA GPUs and Apple Silicon Macs. Free and runs in your browser.",
    158,
  );
  const path = "/tools/llm-vram-calculator";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [{ url: "/og/tool/llm-vram-calculator", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/tool/llm-vram-calculator"],
    },
  };
}

export default async function LlmVramCalculatorPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/tools/llm-vram-calculator`;

  const answerFirst = zh
    ? "本地部署开源大模型（尤其是 MoE 混合专家模型）最容易踩的坑，是把“激活参数”当成“显存需求”。以 DeepSeek-V4.1 Flash 为例：它虽然每生成 1 个 token 仅激活约 16B 参数，但全部约 552B MoE 骨干 + 196B Engram 记忆表必须常驻内存，因此 Q4_K_M 本地部署需约 445–462 GB（适合 512GB Mac Studio），原生混合 FP8/FP4 服务端最低约 614 GB（8×H100/H200）。使用上方计算器可即时切换 DeepSeek V4.1、Qwen、Llama 或任意自定义参数，自动对比 12 款显卡与 Mac 配置。"
    : "The most common mistake when buying local LLM hardware is confusing active MoE parameters with total memory. DeepSeek-V4.1 Flash uses only ~8B to 16B active parameters per token (which keeps generation fast), yet all ~552B MoE and ~196B Engram weights must stay loaded in memory. That takes ~445–462 GB at Q4_K_M (such as a 512 GB Mac Studio) or ~614 GB at native mixed FP8/FP4 (8× H100 or H200). Pick a preset or custom size above to check weights, KV cache, and speed.";

  const content: ToolPageContentData = {
    eyebrow: zh ? "计算方法" : "How it works",
    howTitle: zh ? "透明拆解权重、KV Cache 与运行时开销，买卡配机不花冤枉钱。" : "Clear math for weights, KV cache, and hardware fit.",
    facts: zh
      ? [
          { label: "显存拆解", value: "独立计算模型权重（Q2–FP16）、KV Cache（区分标准 GQA 与 DeepSeek MLA）与 CUDA/Metal 开销。" },
          { label: "DeepSeek V4.1 预设", value: "内置校准后的 DeepSeek-V4.1 Flash MoE + Engram 显存模型，消除网上 12GB vs 510GB 混淆说法。" },
          { label: "硬件矩阵", value: "同步比对 RTX 4060 Ti 16GB、RTX 4090/5090 单双卡、Mac 36GB–512GB 与 8×H100/H200。" },
          { label: "速度估算", value: "基于激活参数与显存带宽测算理论生成速率（tok/s），纯前端零延迟响应。" },
        ]
      : [
          { label: "Memory breakdown", value: "Separates model weights (IQ2–FP16), KV cache (GQA vs. MLA), and CUDA/Metal overhead." },
          { label: "DeepSeek V4.1 preset", value: "Calibrated for DeepSeek-V4.1 Flash's ~552B MoE + ~196B Engram weights and compact MLA KV cache." },
          { label: "12 hardware tiers", value: "Checks RTX 4060 Ti 16 GB, RTX 4090/5090 (1×–2×), Mac 36–512 GB, and 1×–8× H100/H200." },
          { label: "Speed estimate", value: "Estimates tokens/sec from memory bandwidth and active parameters, so MoE speed vs. size is clear." },
        ],
    steps: zh
      ? [
          { title: "选择预设或自定义参数", text: "直接点选 DeepSeek-V4.1 Flash、Qwen 32B/72B、Llama 70B，或切到自定义填写总参数与激活参数。" },
          { title: "调节量化与上下文长度", text: "切换 Q4_K_M / Q6_K / Q8_0 / FP8，并滑动上下文（4K 至 1M）与并发数观察 KV Cache 变化。" },
          { title: "查看 12 款显卡与 Mac 适配表", text: "绿色代表余量充裕，黄色代表勉强能跑，右侧同步给出理论解码速度（tok/s）。" },
        ]
      : [
          { title: "Pick a model or custom size", text: "Choose DeepSeek-V4.1 Flash, Qwen 32B/72B, Llama 70B, or type your own total and active parameter counts." },
          { title: "Adjust quantization & context", text: "Switch between Q4_K_M, Q6_K, Q8_0, and FP8, and slide context from 4K to 1M to see how KV cache grows." },
          { title: "Check the GPU & Mac table", text: "See which RTX GPUs, Apple Silicon Macs, or H100/H200 nodes fit comfortably, along with estimated tok/s." },
        ],
    useCases: zh
      ? [
          { title: "核验 DeepSeek V4.1 硬件门槛", text: "一眼看懂为什么 12GB 消费卡跑不动完整版 DeepSeek V4.1，以及 512GB Mac Studio 与 8×H100 分别能跑什么精度。" },
          { title: "选购本地 AI 主机与 Mac 内存", text: "下单 36GB / 64GB / 128GB / 512GB Mac 或双 RTX 5090 前先算清实际可用显存余量。" },
          { title: "规划长上下文 KV Cache 量化", text: "对比 FP16 vs FP8 vs Q4_0 KV Cache 在 64K–128K 上下文下能省出多少 GB 显存。" },
          { title: "评估自托管 vs 云端 API 成本", text: "算清本地算力投入后，再结合站内模型对比页核对 API 价格。" },
        ]
      : [
          { title: "Check DeepSeek-V4.1 Flash requirements", text: "See clearly why full weights need ~445 GB at Q4 or ~614 GB at FP8 instead of fitting on a 12 GB GPU." },
          { title: "Plan Mac Studio & RTX upgrades", text: "Verify whether 36 GB, 64 GB, 128 GB, or 512 GB actually leaves enough room for 32K+ context." },
          { title: "Save memory with KV cache quantization", text: "See how switching KV cache from FP16 to FP8 or Q4_0 frees up gigabytes at 64K–128K context." },
          { title: "Weigh local hardware vs. APIs", text: "Pair local hardware sizing with our verified Opus 5.6, Sonnet 5.6, and Gemini Helium pricing guides." },
        ],
    examples: [
      {
        title: zh ? "DeepSeek-V4.1 Flash（Q4_K_M vs 原生 FP8/FP4）实算对比" : "DeepSeek-V4.1 Flash: Q4_K_M vs. Native FP8/FP4",
        inputLabel: zh ? "配置参数" : "Setup",
        input: "Model: DeepSeek-V4.1 Flash (552B MoE + 196B Engram, ~16B active)\nContext: 32K tokens (MLA compressed KV)\nBatch: 1",
        outputLabel: zh ? "实算硬件门槛" : "Minimum Hardware",
        output: zh
          ? "• Q4_K_M 本地量化：总需求 ~466 GB（权重 445 GB + MLA KV 0.1 GB + 运行时 ~21 GB）→ 适配 512 GB Apple Mac Studio M-Ultra\n• 原生混合 FP8/FP4 服务端：总需求 ~612–614 GB → 适配 8× NVIDIA H100 (640 GB) 或 8× H200"
          : "• Q4_K_M local quant: ~468 GB total (445 GB weights + ~2.4 GB MLA KV + ~21 GB overhead) → fits 512 GB Mac Studio M-Ultra\n• Native mixed FP8/FP4 server: ~614 GB floor → fits 8× NVIDIA H100 (640 GB) or 8× H200",
      },
    ],
    limitations: zh
      ? [
          { title: "Apple Silicon 默认 GPU 分配上限", text: "macOS 默认将约 75%–85% 统一内存开放给 Metal GPU（可通过 `sysctl iogpu.wired_limit_mb` 调高）；表中已按安全可用容量计算。" },
        ]
      : [
          { title: "macOS GPU memory limit", text: "macOS keeps part of unified memory reserved for the system (adjustable via `sysctl iogpu.wired_limit_mb`). Our Mac rows use realistic usable GPU memory." },
        ],
    privacy: zh
      ? "所有公式计算 100% 在浏览器本地实时完成，无需登录或联网请求。"
      : "All memory and speed estimates run locally in your browser with no sign-in or server calls.",
    faqs: zh
      ? [
          { title: "DeepSeek-V4.1 Flash 到底需要多少显存？12GB 显卡能跑吗？", text: "12GB 显存无法纯 GPU 运行完整版 DeepSeek-V4.1 Flash。它虽然每次推理仅激活约 8B–16B 参数，但总权重（约 552B MoE + 196B Engram）在 Q4 量化下仍需约 445–462 GB，原生 FP8/FP4 服务端最低约 614 GB。12GB 显卡只能运行社区的蒸馏小模型或走云端 API。" },
          { title: "为什么同样 70B 模型，上下文从 8K 拉到 128K 显存暴涨？", text: "因为标准 GQA 模型的 KV Cache 随上下文长度与并发数线性增长；把 KV Cache 从 FP16 降到 FP8 或 Q4_0 可立刻减半甚至压缩至四分之一。DeepSeek 系列由于采用 MLA 潜在注意力压缩，百万上下文 KV 占用依然很低。" },
          { title: "Q4_K_M 和 Q8_0 实际体验差距大吗？", text: "对于 14B 以上模型，Q4_K_M 通常能保留绝大部分推理与编码能力且显存比 FP16 节省约 70%，是最稳妥的本地默认档位；如果显存充裕，升到 Q6_K 或 Q8_0 几乎无损。" },
          { title: "这个显存计算器支持自定义任意新模型吗？", text: "支持。在下拉框选「Custom Model Parameters」，直接输入任意新模型的总参数量（B）和 MoE 激活参数量（B）即可实时重算。" },
        ]
      : [
          { title: "Can DeepSeek-V4.1 Flash run on a 12 GB GPU?", text: "No, not the full model on GPU. Only ~8B to 16B parameters are active per token, but all ~552B MoE and ~196B Engram weights must stay loaded in memory (~445–462 GB at Q4_K_M on a 512 GB Mac Studio, or ~614 GB at native FP8/FP4 on 8× H100/H200). On a 12 GB card, use an 8B–14B dense model or a cloud API instead." },
          { title: "Why does MoE speed depend on active parameters while VRAM depends on total parameters?", text: "Each token only reads the active experts (making speed fast), but the model can pick different experts on every token. That means every expert must stay ready in memory." },
          { title: "How much memory does FP8 KV cache save?", text: "Switching KV cache from FP16 to FP8 cuts KV memory in half with almost no quality drop. That makes a major difference on dense models at 64K–128K context." },
          { title: "Does this account for macOS unified memory limits?", text: "Yes. Apple Silicon rows set aside room for macOS so your machine stays responsive instead of hitting slow disk swap." },
        ],
    related: [
      {
        title: zh ? "JSON 转 TOON 省 Token 转换器" : "JSON to TOON Converter",
        description: zh ? "压缩喂给本地或云端大模型的 JSON 上下文，大幅减少输入 Token。" : "Shrink structured JSON payloads into compact TOON to save context tokens.",
        href: `/${lang}/tools/json-to-toon`,
      },
      {
        title: zh ? "Claude 限额与套餐计算器" : "Claude Weekly Limit & Plan Calculator",
        description: zh ? "对比云端订阅与 API 成本，规划每日 5 小时与每周额度。" : "Compare cloud Claude Pro/Max/Ultra tiers and Opus/Sonnet API costs.",
        href: `/${lang}/tools/claude-limit-calculator`,
      },
      {
        title: zh ? "Opus 5.6 vs Sonnet 5.6 对比" : "Claude Opus 5.6 vs Sonnet 5.6",
        description: zh ? "对比 Anthropic 最新双旗舰的 1M 上下文与 API 价格。" : "Compare Anthropic's 1M-context flagships on API pricing and caching.",
        href: `/${lang}/compare/opus-5-6-vs-sonnet-5-6`,
      },
    ],
    guide: {
      title: zh ? "DeepSeek V4.1 Flash 本地显存与硬件配置全解析（为什么 12GB 跑不动）" : "DeepSeek-V4.1 Flash VRAM Requirements & Local Hardware Guide (2027)",
      description: zh ? "彻底拆解 552B MoE + 196B Engram 显存账本，对比 Mac Studio 512GB 与 8×H100。" : "Exact breakdown of DeepSeek-V4.1 Flash's MoE + Engram footprint across Q4 and native FP8/FP4.",
      href: `/${lang}/blog/deepseek-v4-1-vram-requirements-local-hardware-guide`,
    },
  };

  const schema = toolPageSchema({
    url: pageUrl,
    lang,
    name: zh ? "本地大模型 VRAM 显存计算器" : "LLM VRAM & GPU Requirements Calculator",
    appName: zh ? "LLM VRAM 显存计算器" : "LLM VRAM Calculator",
    description: answerFirst,
    applicationCategory: "DeveloperApplication",
    faqs: content.faqs,
    breadcrumbs: [
      { name: "NavoKit", url: `${SITE_URL}/${lang}` },
      { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
      { name: zh ? "LLM VRAM 显存计算器" : "LLM VRAM Calculator", url: pageUrl },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <LlmVramCalculator lang={lang} content={content} answerFirst={answerFirst} />
    </>
  );
}
