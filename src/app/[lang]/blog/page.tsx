import type { Metadata } from "next";
import UpdatesPage from "../../../components/updates/UpdatesPage";
import { localizedCanonical, siteSocialMetadata } from "../../../lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "zh" }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "指南与观点 | NavoKit" : "Guides & Perspectives | NavoKit";
  const description = lang === "zh"
    ? "探索 NavoKit 的 AI 技术文章、工具实战指南、故障排错教程与高效工作流。按专题或关键词检索，快速找到可直接落地的解决方案。"
    : "Explore AI articles, tool guides, and workflows from NavoKit. Search the complete editorial archive and browse practical engineering topics.";
  return { title, description, alternates: localizedCanonical(lang, "/blog"), ...siteSocialMetadata(lang, "/blog", title, description) };
}

export default async function BlogListPage({ params }: { params: Promise<{ lang: "en" | "zh" }> }) {
  const { lang } = await params;
  return <UpdatesPage lang={lang} archive />;
}
