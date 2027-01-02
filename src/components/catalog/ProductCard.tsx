import Link from "next/link";
import { getPricingLabel, getProductCategories, getProductHref, getProductKindLabel } from "@/lib/catalogMeta";
import type { CatalogProduct, Locale } from "@/types/catalog";
import ProductLogo from "./ProductLogo";
import ProductVisual from "./ProductVisual";
import { productMedia } from "@/lib/productMedia";
import "./catalog.css";

export type ProductCardItem = Pick<
  CatalogProduct,
  "slug" | "name" | "tagline" | "kind" | "pricing" | "categoryIds" | "platforms" | "internalPath"
>;

export function ProductCard({ product, lang, compact = false }: { product: ProductCardItem; lang: Locale; compact?: boolean }) {
  const category = getProductCategories(lang).find(item => item.id === product.categoryIds[0]);
  const rightMeta = product.internalPath
    ? (lang === "zh" ? "免费工具" : "Free tool")
    : getPricingLabel(product.pricing, lang);
  const showVisual = !compact && Boolean(productMedia[product.slug]?.image);
  return (
    <Link href={getProductHref(product, lang)} className={`cat-product-card ${showVisual ? "cat-product-card--illustrated" : "cat-product-card--compact"}`}>
      {!compact && <ProductVisual product={product} lang={lang} />}
      <div className="cat-card-body">
        <div className="cat-card-top">
          <ProductLogo product={product} size={44} />
          <div className="cat-card-heading">
            <h3>{product.name}</h3>
            <span>{product.internalPath ? getProductKindLabel(product.kind, lang) : category?.name ?? getProductKindLabel(product.kind, lang)}</span>
          </div>
        </div>
        <p>{product.tagline}</p>
        <div className="cat-card-footer">
          <span>{product.platforms?.length ? product.platforms.join(" · ") : getProductKindLabel(product.kind, lang)}</span>
          <span className="cat-card-meta-right">{rightMeta}</span>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
