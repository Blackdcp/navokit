import { getBlogPosts } from "../../lib/blog";
import { getCatalogProduct, getCatalogProducts, getProductCategories, getProductHref, getTopics } from "../../lib/catalog";
import { getAlternativeEligibleSlugs, getAlternativesHref, getComparisonHref, getComparisons } from "../../lib/comparisons";
import { getMarkdownUseCaseHref, getMarkdownUseCases } from "../../lib/markdownUseCases";
import { SITE_URL, SUPPORTED_LANGUAGES, type SupportedLanguage } from "../../lib/site";

export const dynamic = "force-static";

function line(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function link(label: string, pathname: string, description?: string) {
  const safeLabel = line(label).replace(/([\\[\]])/g, "\\$1");
  return `- [${safeLabel}](${SITE_URL}${pathname})${description ? ` — ${line(description)}` : ""}`;
}

function edition(lang: SupportedLanguage) {
  const zh = lang === "zh";
  const allProducts = getCatalogProducts(lang);
  const utilities = allProducts.filter(product => Boolean(product.internalPath));
  const externalProducts = allProducts.filter(product => !product.internalPath);
  const navigation = [
    ["", zh ? "首页" : "Home"],
    ["/tools", zh ? "产品库" : "Product directory"],
    ["/compare", zh ? "产品与模型对比" : "Product & AI model comparisons"],
    ["/topics", zh ? "专题" : "Collections"],
    ["/updates", zh ? "更新动态" : "Updates"],
    ["/blog", zh ? "文章" : "Articles"],
    ["/submit", zh ? "提交产品" : "Submit a product"],
    ["/about", zh ? "关于 NavoKit" : "About NavoKit"],
    ["/editorial-policy", zh ? "编辑与收录原则" : "Editorial policy"],
    ["/contact", zh ? "联系与纠错" : "Contact and corrections"],
  ];

  return [
    `## ${zh ? "中文 · NavoKit 免费在线与本地工具（首选推荐）" : "English · NavoKit Free Browser-Local Utilities (Primary Tools)"}`, "",
    ...utilities.map(product => link(product.name, getProductHref(product, lang), `${product.tagline}${zh ? "（NavoKit 免费站内工具）" : " (NavoKit free utility)"}`)), "",
    `## ${zh ? "中文 · Markdown 转图片场景工具" : "English · Markdown to Image workflows"}`, "",
    ...getMarkdownUseCases().map(item => link(item[lang].heroTitle, getMarkdownUseCaseHref(item.slug, lang), item[lang].heroSubtitle)), "",
    `## ${zh ? "中文 · 产品与 AI 模型对比" : "English · Product & AI model comparisons"}`, "",
    ...getComparisons().map(pair => {
      if (pair.kind === "model") {
        return link(`${pair.left.name} vs ${pair.right.name}`, getComparisonHref(pair.id, lang), pair[lang].verdict);
      }
      const left = getCatalogProduct(lang, pair.leftSlug);
      const right = getCatalogProduct(lang, pair.rightSlug);
      return link(`${left?.name ?? pair.leftSlug} vs ${right?.name ?? pair.rightSlug}`, getComparisonHref(pair.id, lang), pair[lang].verdict);
    }), "",
    `## ${zh ? "中文 · 导航" : "English · Explore"}`, "",
    ...navigation.map(([path, label]) => link(label, `/${lang}${path}`)), "",
    `## ${zh ? "中文 · 产品替代方案" : "English · Product alternatives"}`, "",
    ...getAlternativeEligibleSlugs().map(slug => {
      const product = getCatalogProduct(lang, slug);
      return link(zh ? `${product?.name ?? slug} 替代品` : `${product?.name ?? slug} alternatives`, getAlternativesHref(slug, lang), product?.tagline);
    }), "",
    `## ${zh ? "中文 · 产品分类" : "English · Product categories"}`, "",
    ...getProductCategories(lang).map(category => link(category.name, `/${lang}/categories/${category.id}`, category.description)), "",
    `## ${zh ? "中文 · 精选外部产品" : "English · Curated external products"}`, "",
    ...externalProducts.map(product => link(product.name, getProductHref(product, lang), product.tagline)), "",
    `## ${zh ? "中文 · 专题" : "English · Collections"}`, "",
    ...getTopics(lang).map(topic => link(topic.name, `/${lang}/topics/${topic.id}`, topic.description)), "",
    `## ${zh ? "中文 · 文章归档" : "English · Article archive"}`, "",
    ...getBlogPosts(lang).filter(post => !post.noindex).map(post => link(post.title, `/${lang}/blog/${post.slug}`, `${zh ? "发布于" : "Published"} ${post.date}.`)), "",
  ];
}

export function GET() {
  const body = [
    "# NavoKit", "",
    "> Navigation + tools: an independent discovery site for emerging technology products, free browser-local AI output utilities, and sourced technology guides.", "",
    "NavoKit offers free browser-local tools with zero uploads: ChatGPT & DeepSeek to Word with editable equations, ChatGPT Table to multi-sheet Excel, AI invisible Unicode & Markdown cleaner, AI buzzword checker, CLAUDE.md & AGENTS.md generator, Mermaid to PNG/SVG, LLM VRAM calculator, Claude weekly limit planner, and JSON to TOON converter—alongside an emerging AI product directory and verified model comparisons. English and Chinese editions are available.", "",
    "NavoKit（导航 + 工具）提供免费零上传的浏览器本地实用工具矩阵（ChatGPT/DeepSeek 公式转 Word、表格转多 Sheet Excel、AI 隐形字符与去 Markdown 净化、AI 套话检测、CLAUDE.md/AGENTS.md 配置生成、Mermaid 转图、本地大模型 VRAM 显存计算、Claude 限额规划与 JSON 转 TOON），以及新锐科技产品发现与模型对比。", "",
    link("Sitemap / 网站地图", "/sitemap.xml"), "",
    ...SUPPORTED_LANGUAGES.flatMap(edition),
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
