import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import HomeInstantSearch, { type InstantSearchItem } from "../../components/HomeInstantSearch";
import ProductLogo from "../../components/catalog/ProductLogo";
import ProductVisual from "../../components/catalog/ProductVisual";
import TopicVisual from "../../components/catalog/TopicVisual";
import ArticleCover from "../../components/updates/ArticleCover";
import { getCatalogProducts, getProductCategories, getProductHref, getTopics } from "../../lib/catalog";
import { PRODUCT_TASK_ALIASES } from "../../lib/catalogMeta";
import { getCategoryHref } from "../../lib/categoryRoutes";
import { getComparisonHref, getComparisons } from "../../lib/comparisons";
import { getArticleUpdates, getUpdates } from "../../lib/discovery";
import "../../components/catalog/catalog.css";
import "./discovery-home.css";

export default function HomePage({ lang }: { lang: "en" | "zh" }) {
  const zh = lang === "zh";
  const products = getCatalogProducts(lang);
  const discoveries = products.filter(product => !product.internalPath);
  const utilities = products.filter(product => product.internalPath);
  const featuredUtilitySlugs = [
    "chatgpt-to-word",
    "chatgpt-table-to-excel",
    "ai-text-cleaner",
    "markdown-to-image",
    "mermaid-to-image",
    "llm-vram-calculator",
  ];
  const featuredUtilities = featuredUtilitySlugs
    .map(slug => utilities.find(item => item.slug === slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const topics = getTopics(lang);
  const categories = getProductCategories(lang);
  const categoryNameById = new Map(categories.map(c => [c.id, c.name]));
  const updates = getUpdates(lang);
  const articles = updates.filter(item => item.kind === "article").slice(0, 2);
  const featuredArticleIds = new Set(articles.map(item => item.id));
  const recent = updates.filter(item => !featuredArticleIds.has(item.id)).slice(0, 4);

  const searchItems: InstantSearchItem[] = [
    ...products.map(product => ({
      id: `product:${product.slug}`,
      kind: (product.internalPath ? "utility" : "product") as "utility" | "product",
      title: product.name,
      subtitle: product.tagline,
      meta: product.internalPath
        ? (zh ? "站内直用" : "Instant")
        : (categoryNameById.get(product.categoryIds[0]) ?? "App"),
      href: getProductHref(product, lang),
      aliases: PRODUCT_TASK_ALIASES[product.slug] ?? "",
    })),
    ...getComparisons().map(pair => {
      if (pair.kind === "model") {
        return {
          id: `compare:${pair.id}`,
          kind: "compare" as const,
          title: `${pair.left.name} vs ${pair.right.name}`,
          subtitle: pair[lang].verdict,
          meta: zh ? "对比" : "Compare",
          href: getComparisonHref(pair.id, lang),
          aliases: pair.id.replace(/-/g, " "),
        };
      }
      const left = products.find(p => p.slug === pair.leftSlug);
      const right = products.find(p => p.slug === pair.rightSlug);
      return {
        id: `compare:${pair.id}`,
        kind: "compare" as const,
        title: `${left?.name ?? pair.leftSlug} vs ${right?.name ?? pair.rightSlug}`,
        subtitle: pair[lang].verdict,
        meta: zh ? "对比" : "Compare",
        href: getComparisonHref(pair.id, lang),
        aliases: pair.id.replace(/-/g, " "),
      };
    }),
    ...getArticleUpdates(lang)
      .filter(a => a.topicIds.length > 0 || (a.productIds?.length ?? 0) > 0)
      .slice(0, 24)
      .map(article => ({
        id: article.id,
        kind: "guide" as const,
        title: article.title,
        subtitle: article.description,
        meta: article.label,
        href: article.href,
        aliases: article.id.replace(/^article:/, "").replace(/-/g, " "),
      })),
  ];
  const spotlight = discoveries.find(product => product.slug === "pexo") ?? discoveries[0];
  const featuredSlugs = ["flora", "sloyd", "msty"];
  const moreFinds = [
    ...featuredSlugs.flatMap(slug => discoveries.filter(product => product.slug === slug)),
    ...discoveries.filter(product => product.slug !== spotlight?.slug && !featuredSlugs.includes(product.slug)),
  ];
  const spotlightHeadline = spotlight?.slug === "pexo"
    ? (zh ? "制作视频，也可以像交流想法一样" : "Making a video can start with a conversation")
    : spotlight?.tagline;

  return (
    <div className="site-shell discovery-home">
      <SiteHeader lang={lang} />
      <main id="main-content">
        <section className="marketing-container discover-hero">
          <div>
            <h1>{zh ? <>发现新工具，<br className="discover-mobile-break" />打开新可能</> : "Good finds. New possibilities."}</h1>
            <p>{zh ? "有新意的产品，有意思的用法。为你的下一次创作找点灵感。" : "Fresh products, thoughtful ideas, and practical tools for what you make next."}</p>
          </div>
          <div className="discover-search-area">
            <HomeInstantSearch lang={lang} items={searchItems} />
            <nav className="discover-quicklinks" aria-label={zh ? "常用入口" : "Popular shortcuts"}>
              <span>{zh ? "直达" : "Try"}</span>
              <Link href={`/${lang}/tools/chatgpt-to-word`}>{zh ? "ChatGPT 转 Word" : "ChatGPT to Word"}</Link>
              <Link href={`/${lang}/tools/markdown-to-image`}>{zh ? "Markdown 转图片" : "Markdown to Image"}</Link>
              <Link href={`/${lang}/tools/mermaid-to-image`}>{zh ? "Mermaid 转图" : "Mermaid to Image"}</Link>
              <Link href={`/${lang}/compare`}>{zh ? "产品对比" : "Comparisons"}</Link>
            </nav>
          </div>
        </section>

        <section className="marketing-container discover-finds" aria-labelledby="featured-heading">
          <div className="discover-section-heading">
            <h2 id="featured-heading">{zh ? "值得认识的新产品" : "Meet your next find"}</h2>
            <Link href={`/${lang}/tools`}>{zh ? "浏览产品库" : "All products"}<ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          {spotlight ? <div className="discover-showcase">
            <Link className="discover-spotlight" href={getProductHref(spotlight, lang)}>
              <div className="discover-spotlight__visual">
                <ProductVisual product={spotlight} lang={lang} eager sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1168px) 62vw, 700px" />
              </div>
              <div className="discover-spotlight__body">
                <ProductLogo product={spotlight} size={50} />
                <div>
                  <span className="discover-product-meta">{spotlight.name} <span>·</span> {categories.find(category => category.id === spotlight.categoryIds[0])?.name}</span>
                  <h3>{spotlightHeadline}</h3>
                  <p>{spotlight.tagline}</p>
                </div>
              </div>
            </Link>
            <div className="discover-find-stack">{moreFinds.slice(0, 3).map(product => <Link className="discover-small-find" href={getProductHref(product, lang)} key={product.slug}>
              <div className="discover-small-find__copy">
                <ProductLogo product={product} size={38} />
                <span className="discover-product-meta">{categories.find(category => category.id === product.categoryIds[0])?.name}</span>
                <h3>{product.name}</h3>
                <p>{product.tagline}</p>
              </div>
              <ProductVisual product={product} lang={lang} sizes="(max-width: 760px) 38vw, 160px" />
            </Link>)}</div>
          </div> : <div className="discover-empty"><h3>{zh ? "第一批新发现正在整理" : "Our first finds are taking shape"}</h3><p>{zh ? "有值得推荐的产品？把它介绍给我们。" : "Know a product worth discovering? Send it our way."}</p><Link className="button button--secondary" href={`/${lang}/submit`}>{zh ? "推荐产品" : "Recommend a product"}</Link></div>}
        </section>

        <div className="marketing-container discover-reading-layout">
          <section aria-labelledby="reading-heading">
            <div className="discover-section-heading">
              <h2 id="reading-heading">{zh ? "新工具之外，再读一点" : "Guides & perspectives"}</h2>
              <Link href={`/${lang}/blog`}>{zh ? "全部文章" : "All articles"}<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="discover-reading-grid">{articles.map(article => <Link className="discover-reading-card" href={article.href} key={article.id}>
              <ArticleCover slug={article.id.slice("article:".length)} title={article.title} lang={lang} className="discover-reading-cover" />
              <div className="discover-reading-meta"><span>{article.label}</span><time dateTime={article.date}>{article.date.slice(0, 10)}</time></div>
              <h3>{article.title}</h3>
            </Link>)}</div>
          </section>
          <aside className="discover-feed" aria-labelledby="updates-heading">
            <div className="discover-section-heading">
              <h2 id="updates-heading">{zh ? "最近动态" : "On the radar"}</h2>
              <Link href={`/${lang}/updates`}>{zh ? "全部" : "All"}<ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
            <div className="discover-feed__list">{recent.map(item => {
              const product = item.kind === "launch" ? products.find(product => item.productIds?.includes(product.slug)) : undefined;
              return <Link className="discover-feed__item" href={item.href} key={item.id}>
                {product ? <ProductLogo product={product} size={42} /> : <ArticleCover slug={item.id.slice("article:".length)} title={item.title} lang={lang} thumbnail className="discover-feed-cover" />}
                <div className="discover-feed__copy"><div><span>{item.kind === "launch" ? item.dateLabel : item.label}</span><time dateTime={item.date}>{item.date.slice(0, 10)}</time></div><h3>{item.title}</h3></div>
              </Link>;
            })}</div>
            <Link className="discover-submit-note" href={`/${lang}/submit`}><span>{zh ? "做了个有意思的产品？" : "Making something interesting?"}<strong>{zh ? "提交到产品库" : "Submit it to NavoKit"}</strong></span><ArrowUpRight size={18} aria-hidden="true" /></Link>
          </aside>
        </div>

        <section className="discover-topics-section" aria-labelledby="topics-heading">
          <div className="marketing-container">
            <div className="discover-section-heading">
              <h2 id="topics-heading">{zh ? "按场景探索" : "Explore by scenario"}</h2>
              <Link href={`/${lang}/topics`}>{zh ? "全部专题" : "All collections"}<ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div className="discover-topic-grid">{topics.map(topic => {
              const related = products.filter(product => product.topicIds.includes(topic.id));
              return <Link className="discover-topic" href={`/${lang}/topics/${topic.id}`} key={topic.id}>
                <TopicVisual products={related} lang={lang} compact />
                <div className="discover-topic__body">
                  <span className="discover-topic-meta">{related.length} {zh ? "个产品" : "products"}</span>
                  <h3>{topic.name}</h3>
                  <p>{topic.description}</p>
                </div>
              </Link>;
            })}</div>
          </div>
        </section>

        <section className="marketing-container discover-categories" aria-labelledby="category-heading">
          <div className="discover-section-heading">
            <h2 id="category-heading">{zh ? "按分类浏览" : "Browse by category"}</h2>
          </div>
          <div className="discover-category-grid">{categories.map(category => {
            const count = products.filter(product => product.categoryIds.includes(category.id)).length;
            return <Link href={getCategoryHref(category.id, lang)} key={category.id}><span>{category.name}</span><span className="discover-category-count" aria-label={`${count} ${zh ? "个产品" : "products"}`}>{count}</span></Link>;
          })}</div>
        </section>

        <section className="marketing-container discover-utilities" aria-labelledby="utilities-heading">
          <div className="discover-section-heading">
            <h2 id="utilities-heading">{zh ? "我们的随手工具" : "A few tools of our own"}</h2>
            <Link href={`/${lang}/tools?kind=utility`}>{zh ? "全部站内工具" : "All NavoKit tools"}<ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="discover-utility-grid">{featuredUtilities.map(product => <Link href={getProductHref(product, lang)} key={product.slug}><ProductLogo product={product} size={38} /><div><h3>{product.name}</h3><p>{product.tagline}</p></div></Link>)}</div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
