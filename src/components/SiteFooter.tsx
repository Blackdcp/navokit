import Image from "next/image";
import Link from "next/link";

export default function SiteFooter({ lang }: { lang: string }) {
  const zh = lang === "zh";
  const groups = [
    {
      title: zh ? "免费本地工具" : "Free Local Tools",
      links: [
        [zh ? "ChatGPT / DeepSeek 转 Word" : "ChatGPT to Word (.docx)", `/${lang}/tools/chatgpt-to-word`],
        [zh ? "ChatGPT 表格转 Excel" : "ChatGPT Table to Excel", `/${lang}/tools/chatgpt-table-to-excel`],
        [zh ? "AI 隐形字符与去格式净化" : "AI Text & Watermark Cleaner", `/${lang}/tools/ai-text-cleaner`],
        [zh ? "AI 味/套话检测器" : "AI Buzzword Checker", `/${lang}/tools/ai-word-checker`],
        [zh ? "CLAUDE.md & AGENTS.md 生成" : "CLAUDE.md & AGENTS.md", `/${lang}/tools/claude-md-generator`],
        [zh ? "Mermaid 转 PNG / SVG" : "Mermaid to PNG & SVG", `/${lang}/tools/mermaid-to-image`],
        [zh ? "Markdown 转图片卡片" : "Markdown to Image", `/${lang}/tools/markdown-to-image`],
        [zh ? "本地大模型 VRAM 显存计算" : "LLM VRAM Calculator", `/${lang}/tools/llm-vram-calculator`],
        [zh ? "Claude 限额与套餐计算器" : "Claude Limit Calculator", `/${lang}/tools/claude-limit-calculator`],
        [zh ? "JSON 转 TOON 省 Token" : "JSON to TOON Converter", `/${lang}/tools/json-to-toon`],
      ],
    },
    {
      title: zh ? "探索" : "Explore",
      links: [
        [zh ? "产品库" : "Products", `/${lang}/tools`],
        [zh ? "产品与模型对比" : "Comparisons", `/${lang}/compare`],
        [zh ? "专题" : "Collections", `/${lang}/topics`],
        [zh ? "更新动态" : "Updates", `/${lang}/updates`],
        [zh ? "文章" : "Articles", `/${lang}/blog`],
      ],
    },
    {
      title: "NavoKit",
      links: [
        [zh ? "关于我们" : "About", `/${lang}/about`],
        [zh ? "收录与编辑说明" : "Editorial policy", `/${lang}/editorial-policy`],
        [zh ? "提交产品" : "Submit a product", `/${lang}/submit`],
        [zh ? "联系我们" : "Contact", `/${lang}/contact`],
      ],
    },
    {
      title: zh ? "条款" : "Legal",
      links: [
        [zh ? "隐私政策" : "Privacy Policy", `/${lang}/privacy`],
        [zh ? "服务条款" : "Terms of Service", `/${lang}/terms`],
      ],
    },
  ];
  return (
    <footer className="site-footer">
      <div className="marketing-container footer-grid">
        <div className="footer-brand">
          <Link href={`/${lang}`} className="brand-logo" aria-label={zh ? "NavoKit 首页" : "NavoKit home"}>
            <Image src="/logo-inverse.png" alt="NavoKit" width={544} height={306} sizes="150px" />
          </Link>
          <p>{zh ? "导航帮你发现，工具帮你实现。" : "Navigation to discover. Tools to make it happen."}</p>
        </div>
        {groups.map(group => (
          <div key={group.title} className="footer-group">
            <strong>{group.title}</strong>
            {group.links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          </div>
        ))}
      </div>
      <div className="marketing-container footer-bottom">
        <span>© {new Date().getFullYear()} NavoKit</span>
        <span>{zh ? "发现新锐产品，探索新的可能。" : "New products. Different possibilities."}</span>
      </div>
    </footer>
  );
}
