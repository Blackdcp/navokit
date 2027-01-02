import type { Metadata } from "next";
import UpdatesPage from "../../../components/updates/UpdatesPage";
import { localizedCanonical, siteSocialMetadata } from "../../../lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "zh" }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "更新动态 | NavoKit" : "Updates | NavoKit";
  const description = lang === "zh"
    ? "按日期浏览 NavoKit 有来源的产品发布记录、工具指南与技术文章。你可以按专题或内容类型筛选动态，从发布记录回到对应的 Product Hunt 榜单核对日期，或打开文章了解产品在写作、开发和视频制作中的具体用法。"
    : "Explore sourced product launch records, tool guides, and technical articles. Browse NavoKit updates by date and topic.";
  return { title, description, alternates: localizedCanonical(lang, "/updates"), ...siteSocialMetadata(lang, "/updates", title, description) };
}

export default async function UpdatesRoute({ params }: { params: Promise<{ lang: "en" | "zh" }> }) {
  const { lang } = await params;
  return <UpdatesPage lang={lang} />;
}
