import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ProductLogo from "@/components/catalog/ProductLogo";
import { getCatalogProduct } from "@/lib/catalog";
import {
  getAlternativeEligibleSlugs,
  getAlternativesHref,
  getComparisonHref,
  getModelComparisons,
  getProductComparisons,
} from "@/lib/comparisons";
import { breadcrumbList, pageIdentity, safeJsonLd } from "@/lib/schema";
import { localizedCanonical, SITE_URL, siteSocialMetadata } from "@/lib/site";
import type { Locale } from "@/types/catalog";
import "@/components/catalog/catalog.css";
import "@/components/catalog/category-pages.css";
import "@/components/catalog/compare-pages.css";

type Props = { params: Promise<{ lang: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const zh = lang === "zh";
  const title = zh
    ? "AI 模型、订阅套餐与产品对比总览 | NavoKit"
    : "AI Models, Plans & Product Comparisons Directory | NavoKit";
  const description = zh
    ? "基于官方公开定价与文档整理的 2026–2027 旗舰 AI 模型（Opus 5.6、Sonnet 5.6、Gemini Helium、GPT-6.3 Astra）、Claude 套餐与新锐产品双品对比，逐项核对价格、平台、上限与同类替代方案。"
    : "Compare verified AI models (Opus 5.6 vs Sonnet 5.6, Gemini Hydrogen vs Helium, Claude Max vs Ultra) alongside side-by-side products and alternatives.";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, "/compare"),
    ...siteSocialMetadata(lang, "/compare", title, description),
  };
}

export default async function CompareIndexPage({ params }: Props) {
  const { lang } = await params;
  const zh = lang === "zh";
  const modelComparisons = getModelComparisons();
  const productComparisons = getProductComparisons();
  const allComparisons = [...productComparisons, ...modelComparisons];
  const alternativeSlugs = getAlternativeEligibleSlugs();
  const url = `${SITE_URL}/${lang}/compare`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        ...pageIdentity(url, lang),
        name: zh ? "AI 模型与产品对比总览" : "AI Model & Product Comparisons",
        description: zh
          ? "按官方定价、上下文窗口、平台覆盖与适用边界对比主流 AI 模型、订阅套餐与科技产品。"
          : "Side-by-side comparisons of frontier AI models, subscription tiers, and emerging tools.",
        mainEntity: { "@id": `${url}#comparisons` },
      },
      {
        "@type": "ItemList",
        "@id": `${url}#comparisons`,
        name: zh ? "对比列表" : "Comparisons list",
        numberOfItems: allComparisons.length,
        itemListElement: allComparisons.map((pair, index) => {
          if (pair.kind === "model") {
            return {
              "@type": "ListItem",
              position: index + 1,
              name: `${pair.left.name} vs ${pair.right.name}`,
              url: `${SITE_URL}${getComparisonHref(pair.id, lang)}`,
            };
          }
          const left = getCatalogProduct(lang, pair.leftSlug);
          const right = getCatalogProduct(lang, pair.rightSlug);
          return {
            "@type": "ListItem",
            position: index + 1,
            name: `${left?.name ?? pair.leftSlug} vs ${right?.name ?? pair.rightSlug}`,
            url: `${SITE_URL}${getComparisonHref(pair.id, lang)}`,
          };
        }),
      },
      breadcrumbList([
        { name: "NavoKit", url: `${SITE_URL}/${lang}` },
        { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
        { name: zh ? "对比" : "Comparisons", url },
      ]),
    ],
  };

  return (
    <div className="site-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <SiteHeader lang={lang} />
      <main id="main-content" className="marketing-container cat-page">
        <nav className="cat-breadcrumb" aria-label={zh ? "面包屑导航" : "Breadcrumb"}>
          <Link href={`/${lang}`}>NavoKit</Link><span aria-hidden="true">/</span>
          <Link href={`/${lang}/tools`}>{zh ? "产品库" : "Products"}</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{zh ? "对比" : "Comparisons"}</span>
        </nav>

        <header className="cat-page-heading">
          <h1>{zh ? "AI 模型、订阅套餐与产品对比" : "AI Model, Plan & Product Comparisons"}</h1>
          <p>
            {zh
              ? "每一页均核对官方最新定价页与技术文档，标明核验日期、上下文窗口、限额规则与适用场景，不做商业赞助排名。"
              : "Every comparison is checked against official pricing and documentation with dated verification—zero paid placements."}
          </p>
        </header>

        <section className="cat-related" aria-labelledby="compare-pairs-heading">
          <div className="cat-section-heading">
            <h2 id="compare-pairs-heading">{zh ? `产品双品深度对比（${productComparisons.length} 组）` : `Head-to-head product comparisons (${productComparisons.length})`}</h2>
          </div>
          <div className="geo-decision-grid">
            {productComparisons.map(pair => {
              const left = getCatalogProduct(lang, pair.leftSlug);
              const right = getCatalogProduct(lang, pair.rightSlug);
              if (!left || !right) return null;
              return (
                <Link key={pair.id} href={getComparisonHref(pair.id, lang)} className="geo-decision-card geo-decision-card--link navo-reveal">
                  <div className="geo-compare-pair-top">
                    <span className="geo-compare-logos" aria-hidden="true">
                      <ProductLogo product={left} size={34} />
                      <ProductLogo product={right} size={34} />
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </div>
                  <h3><span>{left.name} <span className="geo-vs-badge">vs</span> {right.name}</span></h3>
                  <p>{pair[lang].verdict}</p>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="cat-related" aria-labelledby="compare-models-heading">
          <div className="cat-section-heading">
            <h2 id="compare-models-heading">{zh ? `旗舰 AI 模型与订阅档位对比（${modelComparisons.length} 组）` : `Frontier AI models & subscription plans (${modelComparisons.length})`}</h2>
          </div>
          <div className="geo-decision-grid">
            {modelComparisons.map(pair => (
              <Link key={pair.id} href={getComparisonHref(pair.id, lang)} className="geo-decision-card geo-decision-card--link navo-reveal">
                <div className="geo-compare-pair-top">
                  <span className="studio-meta-pill" style={{ fontSize: 11.5 }}>{zh ? `核验 ${pair.verifiedAt}` : `Checked ${pair.verifiedAt}`}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </div>
                <h3><span>{pair.left.name} <span className="geo-vs-badge">vs</span> {pair.right.name}</span></h3>
                <p>{pair[lang].verdict}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="cat-related" aria-labelledby="alternatives-hub-heading">
          <div className="cat-section-heading">
            <h2 id="alternatives-hub-heading">{zh ? `按产品查找同类替代品（${alternativeSlugs.length} 款）` : `Browse alternatives by product (${alternativeSlugs.length})`}</h2>
          </div>
          <div className="geo-inline-links">
            {alternativeSlugs.map(slug => {
              const product = getCatalogProduct(lang, slug);
              if (!product) return null;
              return (
                <Link key={slug} className="geo-pill-link" href={getAlternativesHref(slug, lang)}>
                  <span>{zh ? `${product.name} 替代品` : `${product.name} alternatives`}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="cat-detail-section cat-source-section">
          <h2>{zh ? "收录与核验说明" : "Editorial standards"}</h2>
          <p>
            {zh
              ? "产品与模型信息均来自官网与公开文档，具体功能与价格以各厂商官方页面为准。"
              : "Product and model details are compiled from official documentation and pricing pages. Check each provider's site for current features and terms."}
          </p>
          <p><Link href={`/${lang}/editorial-policy`}>{zh ? "了解 NavoKit 收录与更正原则" : "Read NavoKit's editorial policy"}</Link></p>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
