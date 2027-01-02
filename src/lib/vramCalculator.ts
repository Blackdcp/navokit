export type QuantId = "fp16" | "fp8" | "q8_0" | "q6_k" | "q5_k_m" | "q4_k_m" | "q3_k_m" | "iq2_xs";
export type KvPrecisionId = "fp16" | "fp8" | "q4_0";

export interface QuantSpec {
  id: QuantId;
  label: string;
  bitsPerParam: number;
  noteEn: string;
  noteZh: string;
}

export const QUANT_SPECS: QuantSpec[] = [
  { id: "fp16", label: "FP16 / BF16", bitsPerParam: 16, noteEn: "Full half precision", noteZh: "标准半精度原版" },
  { id: "fp8", label: "FP8 (Native)", bitsPerParam: 8.2, noteEn: "Near-lossless server precision", noteZh: "近无损服务器精度" },
  { id: "q8_0", label: "Q8_0 (GGUF)", bitsPerParam: 8.5, noteEn: "Virtually lossless local", noteZh: "本地几乎无损" },
  { id: "q6_k", label: "Q6_K", bitsPerParam: 6.56, noteEn: "High quality local", noteZh: "高质量本地量化" },
  { id: "q5_k_m", label: "Q5_K_M", bitsPerParam: 5.65, noteEn: "Strong quality/VRAM balance", noteZh: "画质与显存均衡" },
  { id: "q4_k_m", label: "Q4_K_M (Popular)", bitsPerParam: 4.85, noteEn: "Default sweet spot for local", noteZh: "本地部署最常用档位" },
  { id: "q3_k_m", label: "Q3_K_M", bitsPerParam: 3.9, noteEn: "Tight VRAM fallback", noteZh: "显存吃紧时压缩档" },
  { id: "iq2_xs", label: "IQ2_XS", bitsPerParam: 2.4, noteEn: "Extreme compression (quality loss)", noteZh: "极限压缩（精度明显下降）" },
];

export const KV_PRECISION_BYTES: Record<KvPrecisionId, { label: string; bytes: number }> = {
  fp16: { label: "FP16 (Default)", bytes: 2 },
  fp8: { label: "FP8 (Half KV)", bytes: 1 },
  q4_0: { label: "Q4_0 (Quarter KV)", bytes: 0.5 },
};

export interface ModelPreset {
  id: string;
  name: string;
  family: string;
  totalParamsB: number;
  activeParamsB: number;
  layers: number;
  kvHeads: number;
  headDim: number;
  kvMode: "gqa" | "mla";
  mlaLatentDim?: number;
  maxContext: number;
  defaultQuant: QuantId;
  shippedFp8FloorGb?: number;
  noteEn: string;
  noteZh: string;
}

export const MODEL_PRESETS: ModelPreset[] = [
  {
    id: "deepseek-v4-1-flash",
    name: "DeepSeek-V4.1 Flash (MoE 552B + 196B Engram)",
    family: "DeepSeek",
    totalParamsB: 748,
    activeParamsB: 16,
    layers: 64,
    kvHeads: 8,
    headDim: 128,
    kvMode: "mla",
    mlaLatentDim: 576,
    maxContext: 1000000,
    defaultQuant: "q4_k_m",
    shippedFp8FloorGb: 550,
    noteEn: "Active parameters (~8B prefill / ~16B decode) set generation speed, while all ~552B MoE + ~196B Engram weights must stay loaded in memory (~445–462 GB at Q4 or ~614 GB at native FP8/FP4). Compact MLA keeps KV cache tiny even up to 1M context.",
    noteZh: "MoE 架构核心铁律：激活参数（约 8B 预填充 / 16B 解码）决定生成速度，但全部约 552B MoE 骨干 + 196B Engram 记忆表都必须常驻显存/内存（Q4 约 445–462 GB，原生混合 FP8/FP4 服务端最低约 614 GB）。压缩 KV 缓存使百万上下文占用仍极小。",
  },
  {
    id: "deepseek-r1-671b",
    name: "DeepSeek-R1 / V3 (671B MoE · 37B active)",
    family: "DeepSeek",
    totalParamsB: 671,
    activeParamsB: 37,
    layers: 61,
    kvHeads: 8,
    headDim: 128,
    kvMode: "mla",
    mlaLatentDim: 576,
    maxContext: 128000,
    defaultQuant: "q4_k_m",
    noteEn: "Classic 671B MoE with Multi-Head Latent Attention (MLA). Needs ~406 GB weights at Q4_K_M or 8×H200/H100 for FP8.",
    noteZh: "经典 671B MoE + MLA 架构，Q4_K_M 权重约 406 GB，FP8 需 8×H200/H100 节点。",
  },
  {
    id: "qwen-72b",
    name: "Qwen 3 / 3.5 72B Dense",
    family: "Qwen",
    totalParamsB: 72.7,
    activeParamsB: 72.7,
    layers: 80,
    kvHeads: 8,
    headDim: 128,
    kvMode: "gqa",
    maxContext: 131072,
    defaultQuant: "q4_k_m",
    noteEn: "Strong dense open-weight model fitting cleanly on 2× RTX 4090 (48 GB) or a 64 GB+ Apple Silicon Mac at Q4_K_M.",
    noteZh: "主力 72B 稠密开源模型，Q4_K_M 约需 48 GB+ 显存（双 RTX 4090 或 64GB+ 统一内存 Mac 可流畅运行）。",
  },
  {
    id: "qwen-32b",
    name: "Qwen 3 / 3.5 32B Dense",
    family: "Qwen",
    totalParamsB: 32.5,
    activeParamsB: 32.5,
    layers: 64,
    kvHeads: 8,
    headDim: 128,
    kvMode: "gqa",
    maxContext: 131072,
    defaultQuant: "q4_k_m",
    noteEn: "Popular single-GPU coding & reasoning sweet spot for RTX 4090 (24 GB), RTX 5090 (32 GB), or 36 GB+ Mac.",
    noteZh: "单卡高性价比主力，Q4_K_M 约 20 GB 权重，完美适配 RTX 4090 24GB、RTX 5090 32GB 或 36GB+ Mac。",
  },
  {
    id: "llama-70b",
    name: "Llama 4 / Dense 70B",
    family: "Llama",
    totalParamsB: 70.6,
    activeParamsB: 70.6,
    layers: 80,
    kvHeads: 8,
    headDim: 128,
    kvMode: "gqa",
    maxContext: 131072,
    defaultQuant: "q4_k_m",
    noteEn: "70B GQA model with 8 KV heads. Fits comfortably on 48 GB dual-GPU rigs or 64 GB+ Macs at Q4_K_M.",
    noteZh: "70B GQA 架构（8 个 KV 头），Q4_K_M 适配 48 GB 双卡或 64 GB+ Mac 统一内存。",
  },
  {
    id: "qwen-14b",
    name: "Qwen / Gemma 14B Dense",
    family: "Compact",
    totalParamsB: 14.8,
    activeParamsB: 14.8,
    layers: 48,
    kvHeads: 8,
    headDim: 128,
    kvMode: "gqa",
    maxContext: 131072,
    defaultQuant: "q4_k_m",
    noteEn: "Fast 14B local model running comfortably on RTX 4060 Ti 16 GB or a 24 GB MacBook.",
    noteZh: "轻量 14B 本地主力，RTX 4060 Ti 16GB 或 24GB 内存笔记本即可流畅运行。",
  },
  {
    id: "dense-8b",
    name: "Llama / Qwen / Gemma 8B",
    family: "Compact",
    totalParamsB: 8.0,
    activeParamsB: 8.0,
    layers: 32,
    kvHeads: 8,
    headDim: 128,
    kvMode: "gqa",
    maxContext: 131072,
    defaultQuant: "q4_k_m",
    noteEn: "Entry-level local LLM fitting in 8–12 GB GPUs or 16 GB laptops with generous context headroom.",
    noteZh: "入门级本地模型，8–12 GB 显卡或 16 GB 笔记本即可轻松运行并保留较大上下文。",
  },
  {
    id: "custom",
    name: "Custom Model Parameters",
    family: "Custom",
    totalParamsB: 30,
    activeParamsB: 30,
    layers: 60,
    kvHeads: 8,
    headDim: 128,
    kvMode: "gqa",
    maxContext: 131072,
    defaultQuant: "q4_k_m",
    noteEn: "Adjust total parameters, active parameters (for MoE), context length, and quantization manually.",
    noteZh: "手动调节总参数量、激活参数量（MoE 专用）、上下文长度与量化精度。",
  },
];

export interface HardwareProfile {
  id: string;
  name: string;
  category: "Consumer GPU" | "Apple Silicon" | "Server GPU";
  vramGb: number;
  usableGb: number;
  bandwidthGbs: number;
}

export const HARDWARE_PROFILES: HardwareProfile[] = [
  { id: "rtx-4060-ti-16", name: "RTX 4060 Ti / 5060 Ti (16 GB)", category: "Consumer GPU", vramGb: 16, usableGb: 15.2, bandwidthGbs: 288 },
  { id: "rtx-4090-24", name: "1× RTX 3090 / 4090 (24 GB)", category: "Consumer GPU", vramGb: 24, usableGb: 23.0, bandwidthGbs: 1008 },
  { id: "rtx-5090-32", name: "1× RTX 5090 (32 GB)", category: "Consumer GPU", vramGb: 32, usableGb: 30.8, bandwidthGbs: 1792 },
  { id: "2x-rtx-4090", name: "2× RTX 4090 (48 GB)", category: "Consumer GPU", vramGb: 48, usableGb: 46.0, bandwidthGbs: 1750 },
  { id: "2x-rtx-5090", name: "2× RTX 5090 (64 GB)", category: "Consumer GPU", vramGb: 64, usableGb: 61.5, bandwidthGbs: 3100 },
  { id: "mac-36", name: "MacBook Pro / Mini (36 GB Unified)", category: "Apple Silicon", vramGb: 36, usableGb: 27.0, bandwidthGbs: 400 },
  { id: "mac-64", name: "MacBook Pro / Studio (64 GB Unified)", category: "Apple Silicon", vramGb: 64, usableGb: 52.0, bandwidthGbs: 546 },
  { id: "mac-128", name: "Mac Studio (128 GB Unified)", category: "Apple Silicon", vramGb: 128, usableGb: 108.0, bandwidthGbs: 546 },
  { id: "mac-512", name: "Mac Studio M-Ultra (512 GB Unified)", category: "Apple Silicon", vramGb: 512, usableGb: 472.0, bandwidthGbs: 819 },
  { id: "h100-80", name: "1× NVIDIA H100 (80 GB)", category: "Server GPU", vramGb: 80, usableGb: 77.0, bandwidthGbs: 3350 },
  { id: "8x-h100", name: "8× NVIDIA H100 (640 GB)", category: "Server GPU", vramGb: 640, usableGb: 616.0, bandwidthGbs: 22000 },
  { id: "8x-h200", name: "8× NVIDIA H200 (1,128 GB)", category: "Server GPU", vramGb: 1128, usableGb: 1090.0, bandwidthGbs: 32000 },
];

export interface VramEstimate {
  weightsGb: number;
  kvCacheGb: number;
  overheadGb: number;
  totalGb: number;
  activeWeightsGb: number;
}

export function calculateVram({
  preset,
  totalParamsB,
  activeParamsB,
  quantId,
  kvPrecision,
  contextTokens,
  batchSize,
}: {
  preset: ModelPreset;
  totalParamsB: number;
  activeParamsB: number;
  quantId: QuantId;
  kvPrecision: KvPrecisionId;
  contextTokens: number;
  batchSize: number;
}): VramEstimate {
  const quant = QUANT_SPECS.find(q => q.id === quantId) ?? QUANT_SPECS[5];
  const kvBytes = KV_PRECISION_BYTES[kvPrecision].bytes;

  // Model weights GB (use calibrated shipped floor for DeepSeek V4.1 native mixed FP8+FP4)
  let weightsGb = (totalParamsB * quant.bitsPerParam) / 8;
  if (preset.id === "deepseek-v4-1-flash" && quantId === "fp8" && preset.shippedFp8FloorGb) {
    weightsGb = preset.shippedFp8FloorGb;
  } else if (preset.id === "deepseek-v4-1-flash" && quantId === "q4_k_m") {
    weightsGb = 445;
  }

  const activeRatio = totalParamsB > 0 ? Math.min(1, Math.max(0.01, activeParamsB / totalParamsB)) : 1;
  const activeWeightsGb = Math.max(0.5, weightsGb * activeRatio);

  // KV Cache GB
  let kvCacheBytes: number;
  if (preset.kvMode === "mla") {
    // Compressed latent KV cache (DeepSeek MLA style)
    const latent = preset.mlaLatentDim ?? 576;
    kvCacheBytes = preset.layers * latent * contextTokens * batchSize * kvBytes;
  } else {
    // Standard GQA: 2 (K + V) * layers * kvHeads * headDim * context * batch * bytes
    kvCacheBytes = 2 * preset.layers * preset.kvHeads * preset.headDim * contextTokens * batchSize * kvBytes;
  }
  const kvCacheGb = kvCacheBytes / 1e9;

  // CUDA/Metal graph, activations & runtime buffer overhead
  const overheadGb = preset.id === "deepseek-v4-1-flash" && quantId === "fp8"
    ? 62
    : Math.max(0.9, Math.min(28, weightsGb * 0.045 + 0.6 + batchSize * 0.25));

  const totalGb = weightsGb + kvCacheGb + overheadGb;

  return {
    weightsGb: Number(weightsGb.toFixed(1)),
    kvCacheGb: Number(kvCacheGb.toFixed(2)),
    overheadGb: Number(overheadGb.toFixed(1)),
    totalGb: Number(totalGb.toFixed(1)),
    activeWeightsGb: Number(activeWeightsGb.toFixed(2)),
  };
}

export function estimateTokensPerSec(hardware: HardwareProfile, activeWeightsGb: number): number {
  const effectiveBw = hardware.bandwidthGbs * 0.72;
  const raw = effectiveBw / Math.max(0.5, activeWeightsGb);
  return Math.max(1, Math.round(raw * 10) / 10);
}
