import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Rocket, Search, SlidersHorizontal } from "lucide-react";
import SiteHeader from "../SiteHeader";
import SiteFooter from "../SiteFooter";
import ProductLogo from "../catalog/ProductLogo";
import ArticleCover from "./ArticleCover";
import { getArticleUpdates, getUpdates, type DiscoveryUpdate } from "../../lib/discovery";
import { getTopics } from "../../lib/catalog";
import { breadcrumbList, pageIdentity, safeJsonLd } from "../../lib/schema";
import { SITE_URL } from "../../lib/site";
import UpdatesFeed from "./UpdatesFeed";
import "./updates.css";

function UpdatesFeedFallback({
  lang,
  entries,
  topics,
  archive,
}: {
  lang: "en" | "zh";
  entries: DiscoveryUpdate[];
  topics: { id: string; name: string }[];
  archive: boolean;
}) {
  const zh = lang === "zh";
  const launchCount = entries.filter(entry => entry.kind === "launch").length;
  const articleCount = entries.length - launchCount;
  return (
    <div className={`updates-feed${archive ? " updates-feed--archive" : ""}`}>
      <div className="updates-filters">
        {!archive && (
          <div className="updates-tabs" role="group" aria-label={zh ? "动态类型" : "Update type"}>
            <button type="button" aria-pressed="true">{zh ? "全部动态" : "All updates"}<span>{entries.length}</span></button>
            <button type="button" aria-pressed="false">{zh ? "产品发布" : "Product launches"}<span>{launchCount}</span></button>
            <button type="button" aria-pressed="false">{zh ? "文章" : "Articles"}<span>{articleCount}</span></button>
          </div>
        )}
        <div className="updates-search-row">
          <label className="updates-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">{zh ? "搜索内容" : "Search content"}</span>
            <input type="search" readOnly value="" placeholder={zh ? "搜索产品、文章或主题" : "Search products, articles, or topics"} />
          </label>
          <div className="updates-topic-filter" data-open="false" data-filtered="false">
            <button type="button" className="updates-topic-trigger" aria-expanded="false">
              <SlidersHorizontal size={17} aria-hidden="true" />
              <span className="updates-topic-trigger-label">{zh ? "所有专题" : "All topics"}</span>
              <ChevronDown className="updates-topic-chevron" size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="updates-results-meta">
          <span>
            {archive
              ? (zh ? `${entries.length} 篇内容 · 精选实战指南优先` : `${entries.length} ${entries.length === 1 ? "article" : "articles"} · Practical guides first`)
              : (zh ? `${entries.length} 条精选动态` : `${entries.length} curated ${entries.length === 1 ? "update" : "updates"}`)}
          </span>
        </div>
      </div>
      <div className="updates-list">
        {entries.slice(0, 12).map((entry, index) => (
          <article key={entry.id} className={`updates-entry updates-entry--${entry.kind}`}>
            {entry.kind === "article" ? (
              <Link className="updates-entry__cover" href={entry.href} tabIndex={-1} aria-hidden="true">
                <ArticleCover slug={entry.id.replace(/^article:/, "")} title={entry.title} lang={lang} compact={!archive} priority={archive ? index < 2 : index === 0} />
              </Link>
            ) : (
              <div className="updates-entry__marker" aria-hidden="true">
                {entry.launchProduct ? <ProductLogo product={entry.launchProduct} size={48} /> : <Rocket size={19} />}
              </div>
            )}
            <div className="updates-entry__body">
              <div className="updates-entry__meta">
                <span className="updates-entry__label">{entry.label}</span>
                <span>{entry.dateLabel} <time dateTime={entry.date}>{entry.date.slice(0, 10)}</time></span>
              </div>
              <h2><Link href={entry.href}>{entry.title}<ArrowUpRight size={19} aria-hidden="true" /></Link></h2>
              <p>{entry.description}</p>
              <div className="updates-entry__footer">
                <div className="updates-entry__topics">
                  {entry.topicIds.map(id => {
                    const matched = topics.find(item => item.id === id);
                    return matched ? <Link key={id} href={`/${lang}/topics/${id}`}>{matched.name}</Link> : null;
                  })}
                </div>
                {entry.sourceUrl ? (
                  <a className="updates-entry__source" href={entry.sourceUrl} target="_blank" rel="noopener noreferrer">{zh ? "查看发布来源" : "View launch source"}<ArrowUpRight size={14} aria-hidden="true" /></a>
                ) : <span className="updates-entry__publisher">{entry.sourceLabel}</span>}
              </div>
            </div>
          </article>
        ))}
      </div>
      {entries.length > 12 && (
        <div className="updates-load-more">
          <p>{zh ? `已显示 12 / ${entries.length} 条` : `Showing 12 of ${entries.length}`}</p>
          <button type="button" className="button button--secondary">{zh ? "加载更多" : "Load more"}<span aria-hidden="true">↓</span></button>
        </div>
      )}
    </div>
  );
}

export default function UpdatesPage({ lang, archive = false }: { lang: "en" | "zh"; archive?: boolean }) {
  const zh = lang === "zh";
  const entries = archive ? getArticleUpdates(lang) : getUpdates(lang);
  const hasLaunches = entries.some(entry => entry.kind === "launch");
  const topics = getTopics(lang);
  const topicSummaries = topics.map(({ id, name }) => ({ id, name }));
  const title = archive ? (zh ? "指南与观点" : "Guides & perspectives") : (zh ? "发现，持续更新" : "Keep your discoveries current");
  const description = archive
    ? (zh ? "AI 技术、创作方法与工作流。按主题查找文章，慢慢读，接着试。" : "AI technology, creative methods, and workflows. Find a subject, take a closer look, and put it into practice.")
    : hasLaunches
      ? (zh ? "关注新产品，也留一点时间深入阅读。这里按日期整理产品发布记录与 NavoKit 文章。" : "Keep up with product launches and make time for a closer read. Explore sourced launch records and articles, in date order.")
      : (zh ? "浏览 NavoKit 已发布的文章，按日期与专题继续探索。" : "Browse published NavoKit articles and explore more by date and topic.");
  const pathname = archive ? "/blog" : "/updates";
  const url = `${SITE_URL}/${lang}${pathname}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", ...pageIdentity(url, lang), name: title, description, mainEntity: { "@id": `${url}#entries` } },
      { "@type": "ItemList", "@id": `${url}#entries`, name: title, numberOfItems: entries.length, itemListElement: entries.map((entry, index) => ({ "@type": "ListItem", position: index + 1, name: entry.title, url: `${SITE_URL}${entry.href}` })) },
      breadcrumbList([{ name: "NavoKit", url: `${SITE_URL}/${lang}` }, { name: zh ? (archive ? "文章" : "更新动态") : (archive ? "Articles" : "Updates"), url: `${SITE_URL}/${lang}${pathname}` }]),
    ],
  };

  return (
    <div className="site-shell updates-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <SiteHeader lang={lang} />
      <main className="marketing-container updates-page">
        <header className="updates-hero">
          <div>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <Link className="updates-hero-link" href={`/${lang}/${archive ? "updates" : "tools"}`}>{archive ? (zh ? "查看全部动态" : "All updates") : (zh ? "浏览产品库" : "Browse products")} →</Link>
        </header>

        <div className="updates-layout">
          <Suspense fallback={<UpdatesFeedFallback lang={lang} entries={entries} topics={topicSummaries} archive={archive} />}>
            <UpdatesFeed key={`${lang}:${archive ? "archive" : "feed"}`} lang={lang} entries={entries} topics={topicSummaries} archive={archive} />
          </Suspense>
          <aside className="updates-sidebar">
            <section className="updates-sidebar-card">
              <h2>{zh ? "沿着兴趣，继续探索" : "Follow your curiosity"}</h2>
              <p>{zh ? "把同一个领域的工具和内容放在一起，更容易找到下一步。" : "Find tools and reading around the same subject, all in one place."}</p>
              <nav aria-label={zh ? "浏览专题" : "Browse topics"}>
                {topics.map(topic => <Link key={topic.id} href={`/${lang}/topics/${topic.id}`}><span>{topic.name}</span><ArrowUpRight size={16} aria-hidden="true" /></Link>)}
              </nav>
            </section>
            <section className="updates-sidebar-note">
              <h2>{zh ? "找到值得分享的产品？" : "Found something useful?"}</h2>
              <p>{zh ? "欢迎推荐你正在做、或正在用的工具。" : "Recommend a product you are building or enjoy using."}</p>
              <Link href={`/${lang}/submit`}>{zh ? "提交产品" : "Submit a product"}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            </section>
            <p className="updates-date-note">{zh ? "文章显示原始发布日期。" : "Articles retain their original publication dates."}{hasLaunches && (zh ? "产品日期对应 Product Hunt 发布记录，不代表产品首次上线或加入 NavoKit 的时间。" : " Product dates refer to Product Hunt launches, rather than a product’s first-ever release or its addition to NavoKit.")}</p>
            {!archive && <Link className="updates-archive-link" href={`/${lang}/blog`}>{zh ? "浏览文章归档" : "Browse the article archive"}<span aria-hidden="true">→</span></Link>}
          </aside>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
