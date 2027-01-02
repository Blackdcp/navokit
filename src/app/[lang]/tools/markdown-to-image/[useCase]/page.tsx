import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ChatExporter from "@/components/ChatExporter";
import { getDictionary } from "@/lib/dictionaries";
import { getBlogPostBySlug } from "@/lib/blog";
import { getMarkdownUseCase, getMarkdownUseCaseHref, getMarkdownUseCases } from "@/lib/markdownUseCases";
import { breadcrumbList, pageIdentity, safeJsonLd } from "@/lib/schema";
import { clampMetaDescription, clampMetaTitle, localizedCanonical, SITE_URL } from "@/lib/site";
import type { ToolPageContentData } from "@/types/toolPageContent";

type Props = { params: Promise<{ lang: "en" | "zh"; useCase: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getMarkdownUseCases().map(item => ({ useCase: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, useCase } = await params;
  const entry = getMarkdownUseCase(useCase);
  if (!entry) notFound();
  const copy = entry[lang];
  const title = clampMetaTitle(copy.metaTitle, " | NavoKit", 68);
  const description = clampMetaDescription(copy.metaDescription, 158);
  const path = `/tools/markdown-to-image/${useCase}`;
  return {
    title,
    description,
    alternates: localizedCanonical(lang, path),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}${path}`,
      type: "website",
      images: [
        {
          url: `/og/tool/${useCase}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/tool/${useCase}`],
    },
  };
}

export default async function MarkdownUseCasePage({ params }: Props) {
  const { lang, useCase } = await params;
  const entry = getMarkdownUseCase(useCase);
  if (!entry) notFound();
  const zh = lang === "zh";
  const dict = await getDictionary(lang);
  const copy = entry[lang];
  const pageUrl = `${SITE_URL}${getMarkdownUseCaseHref(entry.slug, lang)}`;

  const linkedPost = entry.guideSlug ? getBlogPostBySlug(lang, entry.guideSlug) : undefined;
  const fallbackExample = {
    title: zh ? `${copy.heroTitle}：真实输入与输出结构` : `${copy.heroTitle}: Input & Output Preview`,
    inputLabel: zh ? "原始 Markdown 输入" : "Raw Markdown Input",
    input: copy.initialMarkdown.split("\n").slice(0, 7).join("\n"),
    outputLabel: zh ? "本地导出 PNG 特性" : "Browser-Local PNG Output",
    output: zh
      ? `导出文件名：${entry.exportFilename}\n分辨率：2x / 3x 高清 Retina PNG（支持一键复制剪贴板）\n样式：5 套深浅色预设 · 完整保留标题、列表、代码块与 GFM 表格\n隐私：0 服务器上传，断网也可在浏览器本地渲染`
      : `Filename: ${entry.exportFilename}\nResolution: Crisp 2x / 3x Retina PNG (plus 1-click Copy PNG)\nStyling: 5 light & dark presets preserving headings, lists, code, and GFM tables\nPrivacy: Zero server upload — rendered 100% inside your browser`,
  };
  const content: ToolPageContentData = {
    eyebrow: zh ? "使用方式" : "How it works",
    howTitle: copy.howTitle,
    facts: copy.facts,
    steps: copy.steps,
    useCases: copy.useCases,
    exampleType: "markdown",
    examples: copy.examples && copy.examples.length > 0 ? copy.examples : [fallbackExample],
    limitations: copy.limitations,
    privacy: zh
      ? "转换与 PNG 渲染全部在你的浏览器本地完成。NavoKit 不会上传、存储或记录你粘贴的 Markdown 内容。"
      : "Markdown parsing and PNG rendering run locally inside your browser. NavoKit does not upload, store, or log your pasted text.",
    faqs: copy.faqs,
    related: [
      {
        title: zh ? "ChatGPT 表格转 Excel (.xlsx)" : "ChatGPT Table to Excel (.xlsx)",
        description: zh ? "需要可编辑表格？一键把多张 AI 表格导出为多 Sheet 无水印 Excel 工作簿。" : "Need an editable spreadsheet? Export multiple AI tables to multi-sheet .xlsx locally.",
        href: `/${lang}/tools/chatgpt-table-to-excel`,
      },
      {
        title: zh ? "ChatGPT / DeepSeek 公式转 Word (.docx)" : "ChatGPT & DeepSeek to Word (.docx)",
        description: zh ? "把含 LaTeX 公式和表格的 AI 回复导出为可编辑原生公式 Word 文档。" : "Export AI replies with editable native Word OMML equations and bordered tables.",
        href: `/${lang}/tools/chatgpt-to-word`,
      },
      {
        title: zh ? "Markdown 转图片（通用版）" : "Markdown to Image (Full Editor)",
        description: zh ? "返回通用 Markdown 转 PNG 编辑器。" : "Open the general-purpose Markdown to PNG converter.",
        href: `/${lang}/tools/markdown-to-image`,
      },
    ],
    ...(linkedPost
      ? {
          guide: {
            title: linkedPost.title,
            description: linkedPost.description,
            href: `/${lang}/blog/${linkedPost.slug}`,
          },
        }
      : {}),
  };

  const siblingLinks = getMarkdownUseCases()
    .filter(item => item.slug !== entry.slug)
    .map(item => ({
      title: item[lang].heroTitle,
      description: item[lang].heroSubtitle,
      href: getMarkdownUseCaseHref(item.slug, lang),
    }));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        ...pageIdentity(pageUrl, lang),
        name: copy.metaTitle,
        description: copy.metaDescription,
      },
      {
        "@type": "WebApplication",
        name: copy.heroTitle,
        url: pageUrl,
        description: copy.metaDescription,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        mainEntity: copy.faqs.map(({ title, text }) => ({
          "@type": "Question",
          name: title,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
      breadcrumbList([
        { name: "NavoKit", url: `${SITE_URL}/${lang}` },
        { name: zh ? "产品库" : "Products", url: `${SITE_URL}/${lang}/tools` },
        { name: zh ? "Markdown 转图片" : "Markdown to Image", url: `${SITE_URL}/${lang}/tools/markdown-to-image` },
        { name: copy.heroTitle, url: pageUrl },
      ]),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <ChatExporter
        key={entry.slug}
        dict={dict}
        lang={lang}
        content={content}
        initialMarkdown={copy.initialMarkdown}
        exportFilename={entry.exportFilename}
        defaultRatio={entry.defaultRatio}
        defaultTheme={entry.defaultTheme}
        heroBadge={copy.badge}
        heroTitle={copy.heroTitle}
        heroSubtitle={copy.heroSubtitle}
        answerFirst={copy.answerFirst}
        breadcrumbItems={[
          { label: "NavoKit", href: `/${lang}` },
          { label: zh ? "Markdown 转图片" : "Markdown to Image", href: `/${lang}/tools/markdown-to-image` },
          { label: copy.badge },
        ]}
        useCaseLinks={siblingLinks}
      />
    </>
  );
}
