import type { Metadata } from "next";
import UpdatesPage from "../../../components/updates/UpdatesPage";
import { localizedCanonical, siteSocialMetadata } from "../../../lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "zh" }> }): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "zh" ? "指南与观点 | NavoKit" : "Guides & Perspectives | NavoKit";
  const description = lang === "zh"
    ? "在 NavoKit 阅读 AI 技术文章、工具指南和行业分析。按关键词或专题查找感兴趣的内容，从编写视频提示词、导出 Markdown 图片到整理团队协作流程，跟着具体示例了解操作步骤、常见问题和使用工具前需要检查的细节。"
    : "Explore AI articles, tool guides, and workflows from NavoKit. Search the complete editorial archive and browse practical engineering topics.";
  return { title, description, alternates: localizedCanonical(lang, "/blog"), ...siteSocialMetadata(lang, "/blog", title, description) };
}

export default async function BlogListPage({ params }: { params: Promise<{ lang: "en" | "zh" }> }) {
  const { lang } = await params;
  return <UpdatesPage lang={lang} archive />;
}
