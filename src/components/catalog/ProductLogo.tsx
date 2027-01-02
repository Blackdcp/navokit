import Image from "next/image";
import {
  Braces,
  Clapperboard,
  Cpu,
  FileCode2,
  FileImage,
  FileText,
  Gauge,
  ScanSearch,
  Shapes,
  Sparkles,
  Table2,
  WandSparkles,
  Workflow,
} from "lucide-react";
import { productMedia } from "@/lib/productMedia";
import type { CatalogProduct } from "@/types/catalog";
import "./catalog.css";

const UTILITY_ICONS = {
  "markdown-to-image": FileImage,
  "mermaid-to-image": Workflow,
  "ai-word-checker": Sparkles,
  "chatgpt-to-word": FileText,
  "chatgpt-table-to-excel": Table2,
  "ai-text-cleaner": ScanSearch,
  "claude-md-generator": FileCode2,
  "llm-vram-calculator": Cpu,
  "claude-limit-calculator": Gauge,
  "json-to-toon": Braces,
  "ai-social-booster": WandSparkles,
  "free-ai-video-generator": Clapperboard,
} as const;

export function ProductLogo({
  product,
  size = 48,
  className = "",
}: {
  product: Pick<CatalogProduct, "slug" | "name">;
  size?: number;
  className?: string;
}) {
  const media = productMedia[product.slug];
  const UtilityIcon = UTILITY_ICONS[product.slug as keyof typeof UTILITY_ICONS] ?? Shapes;

  return (
    <span className={`cat-product-logo ${media?.logo ? "cat-product-logo--official" : "cat-product-logo--utility"} ${className}`} style={{ width: size, height: size }}>
      {media?.logo ? (
        <Image src={media.logo} alt={media.logoAlt ?? product.name} width={size} height={size} sizes={`${size}px`} />
      ) : (
        <UtilityIcon size={Math.round(size * .46)} strokeWidth={1.65} aria-hidden="true" />
      )}
    </span>
  );
}

export default ProductLogo;
