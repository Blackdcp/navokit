import type { Metadata } from "next";
import SiteInformationPage from "@/components/submission/SiteInformationPage";
import { breadcrumbList, pageIdentity, safeJsonLd } from "@/lib/schema";
import { localizedCanonical, SITE_URL, siteSocialMetadata, SUPPORT_EMAIL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "zh" }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "隐私政策 | NavoKit" : "Privacy Policy | NavoKit";
  const description = lang === "zh" ? "了解 NavoKit 如何处理产品推荐表单、联系邮件和网站访问统计。查看哪些工具在浏览器本地处理输入，哪些功能需要将提示词发送给外部 AI 服务，以及如何管理 Cookie、本地存储和访问权限，或就隐私问题联系我们。" : "How NavoKit handles product submissions, site analytics, browser controls, and local or AI-assisted utility data without third-party ad networks.";
  return {
    title,
    description,
    alternates: localizedCanonical(lang, "/privacy"),
    ...siteSocialMetadata(lang, "/privacy", title, description),
  };
}

export default async function PrivacyPolicyPage({ params }: { params: Promise<{ lang: "en" | "zh" }> }) {
  const { lang } = await params;
  const zh = lang === "zh";
  const pageUrl = `${SITE_URL}/${lang}/privacy`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", ...pageIdentity(pageUrl, lang), name: zh ? "隐私政策 | NavoKit" : "Privacy Policy | NavoKit" },
      breadcrumbList([{ name: "NavoKit", url: `${SITE_URL}/${lang}` }, { name: zh ? "隐私政策" : "Privacy Policy", url: pageUrl }]),
    ],
  };
  return (
    <SiteInformationPage lang={lang} narrow label={zh ? "网站政策" : "Site policies"} title={zh ? "隐私政策" : "Privacy Policy"} lead={zh ? "本页说明浏览产品与内容、推荐产品，以及使用站内工具时，哪些信息可能被处理。" : "This page explains the information involved when you browse products and content, recommend a product, or use a NavoKit utility."}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
      <p className="information-updated">{zh ? "最后更新：2027 年 1 月 2 日" : "Last updated: January 2, 2027"}</p>
      <article className="information-document">
        {zh ? <>
          <section><h2>1. 浏览与外部链接</h2><p>浏览 NavoKit 的产品库、专题和内容无需注册账号。产品官网、发布来源以及文章中的外部链接由各自的运营方提供；访问这些网站后，其隐私政策适用。</p></section>
          <section><h2>2. 产品推荐与联系邮件</h2><p>提交的产品名称、网址、简介、分类、联系邮箱与补充说明用于核对推荐内容和联系核实。产品获收录后，公开产品信息可能出现在网站上，联系邮箱不会展示在产品页面。</p><p>在线发送功能可用时，资料通过邮件服务发送到网站运营方的邮箱。如果页面显示“准备邮件”，内容只是在浏览器中生成预览；你仍需在自己的邮件应用中发送。准备预览并不代表资料已发送或进入审核。</p><p>实际发送的提交与联系邮件可能保存在运营邮箱和邮件服务商的系统中。NavoKit 不提供投稿账户或投稿历史后台。需要查询或删除已提交的信息，可以通过本页邮箱联系我们。</p></section>
          <section><h2>3. 站内工具</h2><p>ChatGPT / DeepSeek 公式转 Word、ChatGPT 表格转 Excel、AI 隐形字符与 Markdown 净化器、AI 味检测器、CLAUDE.md &amp; AGENTS.md 生成器、Markdown 转图片、Mermaid 转图片、LLM VRAM 显存计算器、Claude 限额计算器以及 JSON 转 TOON 工具均在浏览器本地完成计算、渲染与导出，输入内容不会上传到 NavoKit 服务器。AI 社媒文案和 AI 视频生成工具则会通过 NavoKit 接口，把完成请求所需的文本、提示词或设置发送给外部 AI 服务。</p><p>站内工具不提供用户账号或生成历史记录。请求仍可能涉及服务商的处理、日志或缓存；使用前请避免输入敏感或机密信息。外部 AI 服务的使用与保留政策也可能适用。</p></section>
          <section><h2>4. 访问统计与安全</h2><p>托管服务可能处理访问日志和技术信息，用于网站交付、安全和故障排查。NavoKit 使用 Vercel Analytics、Microsoft Clarity 与 Google Analytics（配置启用后）了解页面访问与交互体验，用于持续改进站内工具与内容质量。</p><p>为限制滥用，部分接口会在服务实例的内存中保留短期请求计数。产品提交接口以网络地址的哈希值作为限流标识，不将这一标识展示为公开产品信息。</p><p>了解服务商的数据处理方式：<a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer">Vercel Analytics 隐私说明</a>、<a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">Microsoft 隐私声明</a>、<a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">Google 合作网站数据说明</a>。</p></section>
          <section><h2>5. Cookie 与浏览器设置</h2><p>NavoKit 当前不接入第三方广告联盟或弹窗广告脚本。你可以通过浏览器管理 Cookie、本地站点存储和访问权限；限制相关技术可能影响部分本地偏好设置或访问统计。</p></section>
          <section><h2>6. 联系与更新</h2><p>如需了解数据处理、更正或删除你提交的信息，请发送邮件并说明相关页面或提交内容。不要在邮件中提供密码或 API Key。</p><p><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p><p>网站功能或服务商发生变化时，本页也可能更新，最新日期显示在页首。</p></section>
        </> : <>
          <section><h2>1. Browsing and external links</h2><p>You do not need an account to browse NavoKit products, collections, or content. Product websites, launch sources, and other external links are operated by their respective providers. Their privacy policies apply when you visit them.</p></section>
          <section><h2>2. Product suggestions and email</h2><p>A submitted product name, URL, description, category, contact email, and additional context are used to review the recommendation and follow up. If a product is listed, its public details may appear on the site. Your contact email is not displayed on the product page.</p><p>When online delivery is available, submissions are sent to the site operator through an email service. If the page offers to prepare an email, it creates a preview in your browser; you must still send it from your own email app. Preparing a preview does not send a submission or place it in review.</p><p>Sent submissions and contact messages may remain in the operator&apos;s mailbox and the email provider&apos;s systems. NavoKit does not provide submission accounts or a submission history dashboard. Contact us below to ask about or request deletion of information you submitted.</p></section>
          <section><h2>3. NavoKit utilities</h2><p>Our browser-local utilities—ChatGPT &amp; DeepSeek to Word, ChatGPT Table to Excel, AI Text &amp; Watermark Cleaner, AI Buzzword Checker, CLAUDE.md &amp; AGENTS.md Generator, Markdown to Image, Mermaid to Image, LLM VRAM Calculator, Claude Limit Calculator, and JSON to TOON Converter—process and export inputs locally inside your browser without uploading your text to NavoKit servers. The AI Social Post Generator and AI Video Generator send the text, prompts, or settings needed for a request through NavoKit to external AI services.</p><p>These utilities do not provide user accounts or generation history. Requests may still involve provider processing, logs, or caches. Avoid entering sensitive or confidential information. The external AI provider&apos;s use and retention policies may also apply.</p></section>
          <section><h2>4. Analytics and security</h2><p>Hosting services may process access logs and technical information to deliver the site, protect it, and investigate issues. NavoKit uses Vercel Analytics, Microsoft Clarity, and Google Analytics (when configured) to understand visits and interaction quality so we can improve our utilities and guides.</p><p>Some endpoints keep temporary request counts in the running service&apos;s memory to limit abuse. The product submission endpoint uses a hash of the network address as its rate-limit identifier; that identifier is not displayed as public product information.</p><p>Read the providers&apos; explanations: <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer">Vercel Analytics privacy</a>, <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">Microsoft Privacy Statement</a>, and <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer">Google&apos;s data use on partner sites</a>.</p></section>
          <section><h2>5. Cookies and browser controls</h2><p>NavoKit does not run third-party advertising networks or pop-up ad scripts. You can manage cookies, local site storage, and permissions in your browser. Blocking these technologies may affect local tool preferences or basic analytics measurement.</p></section>
          <section><h2>6. Contact and updates</h2><p>For questions about data processing, or to correct or delete information you submitted, email us with the relevant page or submission details. Do not include passwords or API keys.</p><p><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p><p>We may update this page as site features or providers change. The latest revision date appears above.</p></section>
        </>}
      </article>
    </SiteInformationPage>
  );
}
