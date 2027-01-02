import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SubmissionForm from "@/components/submission/SubmissionForm";
import { getSubmissionEmailConfig } from "@/components/submission/delivery";
import { breadcrumbList, pageIdentity, safeJsonLd } from "@/lib/schema";
import { localizedCanonical, SITE_URL, siteSocialMetadata } from "@/lib/site";
import "./submission.css";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "zh" }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "提交产品 · NavoKit" : "Submit a product · NavoKit";
  const description = lang === "zh" ? "在 NavoKit 免费提交值得推荐的科技产品或开源项目。无论你是开发者还是使用者，都可以提供官网、演示或代码仓库链接，说明产品能解决什么问题、适合谁，以及目前是否开放使用。我们会核对公开资料，再决定是否收录。" : "Recommend an emerging tech product or open-source project with a distinctive experience or a clear use. Free submission, subject to review.";
  return {
    title,
    description,
    ...siteSocialMetadata(lang, "/submit", title, description),
    alternates: localizedCanonical(lang, "/submit"),
  };
}

export default async function SubmitPage({ params }: { params: Promise<{ lang: "en" | "zh" }> }) {
  const { lang } = await params;
  const zh = lang === "zh";
  const notes = zh
    ? ["有明确用途，或让人眼前一亮的交互", "提供可访问的官网、演示或开源仓库", "说明当前状态：可用、测试中或等待名单"]
    : ["A clear use or a distinctive way of getting things done", "An accessible official website, demo, or repository", "Its current status: available, beta, or waitlist"];

  const pageUrl = `${SITE_URL}/${lang}/submit`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", ...pageIdentity(pageUrl, lang), name: zh ? "提交产品 · NavoKit" : "Submit a product · NavoKit" },
      breadcrumbList([{ name: "NavoKit", url: `${SITE_URL}/${lang}` }, { name: zh ? "提交产品" : "Submit a product", url: pageUrl }]),
    ],
  };

  return (
    <div className="site-shell submission-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <SiteHeader lang={lang} />
      <main className="marketing-container submission-page">
        <Link href={`/${lang}/tools`} className="submission-back"><ArrowLeft size={15} />{zh ? "返回产品库" : "Back to products"}</Link>
        <div className="submission-layout">
          <section className="submission-intro">
            <h1>{zh ? <>发现新东西，<br />从你的推荐开始</> : <>Share a product<br />worth discovering</>}</h1>
            <p>{zh ? "一个新发布的工具，一种独特的使用体验，或一个解决具体问题的项目。你可以是创造者，也可以是它的使用者。" : "A newly launched tool, a distinctive experience, or a project that solves a specific problem. You can be its maker or someone who uses it."}</p>
            <div className="submission-expectations">
              <h2>{zh ? "我们希望了解" : "What we look for"}</h2>
              <ul>{notes.map(note => <li key={note}><Check size={16} /><span>{note}</span></li>)}</ul>
              <p>{zh ? "提交免费。收到后，我们会核对产品信息，再决定是否收录。提交不保证上线时间、流量或收录结果。" : "Submitting is free. We review the information before deciding whether to list a product. Inclusion, timing, and traffic are not guaranteed."}</p>
            </div>
          </section>
          <SubmissionForm lang={lang} emailConfigured={Boolean(getSubmissionEmailConfig())} />
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
