import Image from "next/image";
import type { CSSProperties } from "react";
import { getArticleCover } from "../../lib/articleCovers";
import "./article-cover.css";

export default function ArticleCover({ slug, lang, title, className = "", compact = false, thumbnail = false, priority = false }: {
  slug: string;
  lang: "en" | "zh";
  title?: string;
  className?: string;
  compact?: boolean;
  thumbnail?: boolean;
  priority?: boolean;
}) {
  const cover = getArticleCover(slug, lang);
  const altText = title ? `${title} — ${cover.alt}` : cover.alt;
  return (
    <div
      className={`article-cover${compact ? " article-cover--compact" : ""}${thumbnail ? " article-cover--thumbnail" : ""} ${className}`.trim()}
      data-cover-theme={cover.theme}
      style={{ "--cover-background": cover.background, "--cover-ink": cover.ink } as CSSProperties}
    >
      <Image className="article-cover__art" src={cover.src} alt={altText} width={1200} height={750} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} unoptimized />
    </div>
  );
}
