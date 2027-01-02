import { SITE_URL, SUPPORT_EMAIL } from "./site";

export type JsonLdValue = Record<string, unknown> | Array<Record<string, unknown>>;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** One publisher identity across languages; no invented people or affiliations. */
export function siteEntities() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization", "@id": ORGANIZATION_ID,
        name: "NavoKit", url: SITE_URL, logo: `${SITE_URL}/logo.png`, email: SUPPORT_EMAIL,
        sameAs: ["https://github.com/Blackdcp/navokit"],
        description: "An independent, bilingual technology product discovery and browser-local utility suite. Navigation + tools.",
        publishingPrinciples: [`${SITE_URL}/en/editorial-policy`, `${SITE_URL}/zh/editorial-policy`],
        correctionsPolicy: `${SITE_URL}/en/editorial-policy#corrections`,
      },
      {
        "@type": "WebSite", "@id": WEBSITE_ID,
        name: "NavoKit", url: SITE_URL,
        publisher: { "@id": ORGANIZATION_ID }, inLanguage: ["en", "zh-CN"],
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/en/tools?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export function pageIdentity(url: string, lang: "en" | "zh") {
  return {
    "@id": `${url}#webpage`, url,
    inLanguage: lang === "zh" ? "zh-CN" : "en",
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function toolPageSchema({
  url,
  lang,
  name,
  appName,
  description,
  applicationCategory = "UtilitiesApplication",
  faqs,
  breadcrumbs,
}: {
  url: string;
  lang: "en" | "zh";
  name: string;
  appName: string;
  description: string;
  applicationCategory?: "UtilitiesApplication" | "DeveloperApplication" | "BusinessApplication";
  faqs: Array<{ title: string; text: string }>;
  breadcrumbs: Array<{ name: string; url: string }>;
}) {
  const appId = `${url}#app`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        ...pageIdentity(url, lang),
        name,
        description,
        mainEntity: { "@id": appId },
        about: { "@id": appId },
      },
      {
        "@type": "WebApplication",
        "@id": appId,
        name: appName,
        url,
        description,
        applicationCategory,
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript. Runs 100% locally in modern web browsers.",
        isAccessibleForFree: true,
        publisher: { "@id": ORGANIZATION_ID },
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: faqs.map(({ title, text }) => ({
          "@type": "Question",
          name: title,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
      breadcrumbList(breadcrumbs),
    ],
  };
}

export function safeJsonLd(value: JsonLdValue) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function breadcrumbList(items: Array<{ name: string; url: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
