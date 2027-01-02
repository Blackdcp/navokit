import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ProductDirectory, { type DirectoryProduct } from "@/components/catalog/ProductDirectory";
import ProductCard from "@/components/catalog/ProductCard";
import { getCatalogProducts, getProductCategories, getProductHref, getTopics, type Locale } from "@/lib/catalog";
import { localizedCanonical, siteSocialMetadata, SITE_URL } from "@/lib/site";
import { breadcrumbList, pageIdentity, safeJsonLd } from "@/lib/schema";
import "@/components/catalog/catalog.css";
import "@/components/catalog/compare-pages.css";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "产品库：发现新锐 AI 产品与实用工具 | NavoKit" : "Discover emerging AI products & useful tools | NavoKit";
  const description = lang === "zh"
    ? "在 NavoKit 发现新锐 AI 产品与免费实用工具。按写作、编程、图像、视频和知识管理等 15 类用途浏览产品，从功能简介了解适用场景，比较支持平台、定价模式与使用条件。打开产品详情，还能查看资料核对日期并访问官方来源。"
    : "Discover emerging AI products and focused tools. Browse 15 categories, explore practical use cases, and check requirements and official sources.";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, "/tools"),
    ...siteSocialMetadata(lang, "/tools", title, description),
  };
}

export default async function ToolsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const zh = lang === "zh";
  const products = getCatalogProducts(lang);
  const topics = getTopics(lang);
  const categories = getProductCategories(lang);
  const categoryNameById = new Map(categories.map(item => [item.id, item.name]));
  const directoryProducts: DirectoryProduct[] = products.map(product => ({
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    kind: product.kind,
    pricing: product.pricing,
    categoryIds: product.categoryIds,
    topicIds: product.topicIds,
    platforms: product.platforms,
    internalPath: product.internalPath,
    searchText: [
      product.name,
      product.slug,
      product.tagline,
      product.description,
      product.bestFor ?? "",
      ...product.features,
      ...product.categoryIds.map(id => categoryNameById.get(id) ?? ""),
    ].join(" ").toLocaleLowerCase(),
  }));
  const url = `${SITE_URL}/${lang}/tools`;
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "CollectionPage", ...pageIdentity(url, lang), name: zh ? "NavoKit 产品库" : "NavoKit product directory", mainEntity: { "@id": `${url}#products` } },
    { "@type": "ItemList", "@id": `${url}#products`, numberOfItems: products.length, itemListOrder: "https://schema.org/ItemListUnordered", itemListElement: products.map((product, index) => ({ "@type": "ListItem", position: index + 1, name: product.name, url: `${SITE_URL}${getProductHref(product, lang)}`, description: product.tagline })) },
    breadcrumbList([{ name: "NavoKit", url: `${SITE_URL}/${lang}` }, { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` }]),
  ] };

  return <div className="site-shell">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
    <SiteHeader lang={lang} />
    <main className="marketing-container cat-page">
      <header className="cat-page-heading">
        <h1>{zh ? "发现下一个值得尝试的产品" : "Find something worth trying"}</h1>
        <p>{zh ? "关注有新想法、能解决具体问题的产品。按你的用途探索，看看它如何工作，再决定是否试一试。" : "Fresh ideas for specific tasks. Explore what a product does, where it fits, and whether it is right for your next project."}</p>
        <nav className="cat-inline-shortcuts" aria-label={zh ? "常用工具与对比" : "Shortcuts"}>
          <span>{zh ? "免费本地工具" : "Free local tools"}</span>
          <Link href={`/${lang}/tools/chatgpt-to-word`}>{zh ? "ChatGPT/DeepSeek 转 Word" : "ChatGPT to Word"}</Link>
          <Link href={`/${lang}/tools/chatgpt-table-to-excel`}>{zh ? "ChatGPT 表格转 Excel" : "Table to Excel"}</Link>
          <Link href={`/${lang}/tools/ai-text-cleaner`}>{zh ? "隐形字符与去 Markdown" : "AI Text Cleaner"}</Link>
          <Link href={`/${lang}/tools/ai-word-checker`}>{zh ? "AI 套话检测器" : "AI Buzzword Checker"}</Link>
          <Link href={`/${lang}/tools/claude-md-generator`}>{zh ? "CLAUDE.md & AGENTS.md" : "CLAUDE.md & AGENTS.md"}</Link>
          <Link href={`/${lang}/tools/mermaid-to-image`}>{zh ? "Mermaid 转 PNG/SVG" : "Mermaid to PNG & SVG"}</Link>
          <Link href={`/${lang}/tools/llm-vram-calculator`}>{zh ? "LLM VRAM 显存计算器" : "LLM VRAM Calculator"}</Link>
          <Link href={`/${lang}/tools/claude-limit-calculator`}>{zh ? "Claude 限额计算器" : "Claude Limit Calculator"}</Link>
          <Link href={`/${lang}/tools/json-to-toon`}>{zh ? "JSON 转 TOON" : "JSON to TOON"}</Link>
          <Link href={`/${lang}/compare`}>{zh ? "产品与模型对比" : "Comparisons"}</Link>
        </nav>
      </header>
      <section id="free-tools" className="cat-related" aria-labelledby="free-tools-heading" style={{ marginBottom: 40, paddingTop: 0, borderTop: 0 }}>
        <div className="cat-section-heading">
          <h2 id="free-tools-heading">{zh ? "NavoKit 免费浏览器本地工具（0 上传 · 免登录）" : "Free browser-local tools by NavoKit (zero upload, no login)"}</h2>
        </div>
        <div className="cat-product-grid">
          {directoryProducts.filter(product => product.internalPath && !["ai-social-booster", "free-ai-video-generator"].includes(product.slug)).map(product => (
            <ProductCard key={product.slug} product={product} lang={lang} compact />
          ))}
        </div>
      </section>
      <Suspense fallback={<div className="cat-product-grid">{directoryProducts.map(product => <ProductCard key={product.slug} product={product} lang={lang} />)}</div>}><ProductDirectory products={directoryProducts} categories={categories} topics={topics} lang={lang} /></Suspense>
      <aside className="cat-submit-strip"><div><h2>{zh ? "有一个值得被看见的产品？" : "Building something worth discovering?"}</h2><p>{zh ? "提交产品信息，让更多人发现你的作品。" : "Tell us about it and help more people find your work."}</p></div><Link href={`/${lang}/submit`} className="cat-button cat-button--primary">{zh ? "提交产品" : "Submit a product"}<span aria-hidden="true">↗</span></Link></aside>
    </main>
    <SiteFooter lang={lang} />
  </div>;
}
