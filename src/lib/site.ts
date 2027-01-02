export const SITE_URL = "https://www.navokit.com";
export const SUPPORT_EMAIL = "support@navokit.com";
export const INDEXNOW_KEY = "6b62f2c9d6f24ac7afde4a9e8f023e17";

export const BRAND_ICONS = {
  icon: [
    { url: "/favicon.ico", sizes: "any" },
    { url: "/icon.png", type: "image/png", sizes: "512x512" },
  ],
  shortcut: ["/favicon.ico"],
  apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
};

export const SUPPORTED_LANGUAGES = ["en", "zh"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

// Metadata objects are shallow-merged by Next.js: every page that supplies
// openGraph or twitter must explicitly retain its sharing image.
export function siteSocialMetadata(lang: SupportedLanguage, pathname: string, title: string, description: string) {
  return {
    openGraph: {
      title, description, type: "website" as const,
      url: `${SITE_URL}/${lang}${pathname}`,
      images: [{ url: `${SITE_URL}/opengraph-image.png`, width: 1024, height: 1024, alt: "NavoKit · Navigation + Tools" }],
    },
    twitter: {
      title, description, card: "summary_large_image" as const,
      images: [`${SITE_URL}/twitter-image.png`],
    },
  };
}

export function isSupportedLanguage(value: string): value is SupportedLanguage {
  return SUPPORTED_LANGUAGES.includes(value as SupportedLanguage);
}

export function localizedAlternates(pathname = "") {
  const path = pathname ? (pathname.startsWith("/") ? pathname : `/${pathname}`) : "";
  return {
    canonical: `${SITE_URL}/en${path}`,
    languages: {
      en: `${SITE_URL}/en${path}`,
      zh: `${SITE_URL}/zh${path}`,
      "x-default": `${SITE_URL}/en${path}`,
    },
  };
}

export function localizedCanonical(lang: SupportedLanguage, pathname = "") {
  const path = pathname ? (pathname.startsWith("/") ? pathname : `/${pathname}`) : "";
  return {
    canonical: `${SITE_URL}/${lang}${path}`,
    languages: {
      en: `${SITE_URL}/en${path}`,
      zh: `${SITE_URL}/zh${path}`,
      "x-default": `${SITE_URL}/en${path}`,
    },
  };
}

export function clampMetaDescription(text: string, maxLength = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength);
  const sentenceEnd = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("? "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("。"),
    slice.lastIndexOf("？"),
    slice.lastIndexOf("！"),
  );
  // Keep a complete sentence once it clears the target length, including the punctuation.
  const minEnd = Math.min(100, Math.floor(maxLength * 0.7));
  if (sentenceEnd >= minEnd) {
    return slice.slice(0, sentenceEnd + 1).trim();
  }
  const clauseEnd = Math.max(
    slice.lastIndexOf(" "),
    slice.lastIndexOf("，"),
    slice.lastIndexOf("；"),
    slice.lastIndexOf(","),
  );
  const cut = clauseEnd >= minEnd ? slice.slice(0, clauseEnd) : slice.slice(0, maxLength - 1);
  return `${cut.replace(/[\s,，;；:：\-—]+$/, "")}.`.replace(/([。！？.!?])\.$/, "$1");
}

const DANGLING_EN_END =
  /\s+(?:the|a|an|of|to|for|in|with|and|or|is|are|was|were|on|at|by|from|into|onto|that|which|where|when|who|how|you|your|its|their|our|his|her|as|than|but|nor|so|yet|[a-z0-9]+['’]s)$/i;

export function clampMetaTitle(rawTitle: string, suffix = " | NavoKit", maxLength = 68): string {
  const clean = rawTitle.replace(/\s+/g, " ").trim();
  const base = suffix && clean.endsWith(suffix) ? clean.slice(0, -suffix.length).trim() : clean;
  if (`${base}${suffix}`.length <= maxLength) return `${base}${suffix}`;
  const budget = Math.max(24, maxLength - suffix.length);

  // Prefer natural title break before colon/em-dash/parenthetical when descriptive
  for (const [sep, minIdx] of [
    [" — ", 24],
    [": ", 15],
    [" - ", 18],
    [" (", 24],
    ["（", 18],
  ] as const) {
    const idx = base.indexOf(sep);
    if (idx >= minIdx && idx <= budget) {
      return `${base.slice(0, idx).replace(/[\s,:;—–\-]+$/, "")}${suffix}`;
    }
  }

  const slice = base.slice(0, budget);
  const breakAt = Math.max(slice.lastIndexOf(" "), slice.lastIndexOf("，"), slice.lastIndexOf("、"), slice.lastIndexOf("："));
  let trimmed = (breakAt >= Math.floor(budget * 0.55) ? slice.slice(0, breakAt) : slice)
    .replace(/[\s,:;—–\-(&/|+]+$/, "");

  // Avoid ending English titles on dangling prepositions, articles, conjunctions, or possessives
  while (DANGLING_EN_END.test(trimmed)) {
    const next = trimmed.replace(DANGLING_EN_END, "").replace(/[\s,:;—–\-(&/|+]+$/, "");
    if (next.length < 18) break;
    trimmed = next;
  }

  return `${trimmed}${suffix}`;
}
