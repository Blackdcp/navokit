import type { Metadata } from "next";
import UpdatesPage from "../../../components/updates/UpdatesPage";
import { localizedCanonical, siteSocialMetadata } from "../../../lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "zh" }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "更新动态 | NavoKit" : "Updates | NavoKit";
  const description = lang === "zh"
    ? "按日期浏览有来源的产品发布记录、工具实战指南与深度技术文章。持续发现新锐 AI 产品，也深入了解它们背后的工程方法与工作流。"
    : "Explore sourced product launch records, tool guides, and technical articles. Browse NavoKit updates by date and topic.";
  return { title, description, alternates: localizedCanonical(lang, "/updates"), ...siteSocialMetadata(lang, "/updates", title, description) };
}

export default async function UpdatesRoute({ params }: { params: Promise<{ lang: "en" | "zh" }> }) {
  const { lang } = await params;
  return <UpdatesPage lang={lang} />;
}
