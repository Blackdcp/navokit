export type CharFindingCategory = "invisible" | "whitespace" | "punctuation";

export interface CharFinding {
  index: number;
  line: number;
  column: number;
  char: string;
  codePoint: string;
  name: string;
  shortTag: string;
  category: CharFindingCategory;
}

export interface CleanOptions {
  stripInvisible: boolean;
  normalizeSpaces: boolean;
  removeMarkdown: boolean;
  replaceEmDash: boolean;
  emDashReplacement: ", " | " - " | " ";
  normalizeSmartQuotes: boolean;
  collapseExtraBlankLines: boolean;
}

const CHAR_CATALOG: Record<number, { name: string; shortTag: string; category: CharFindingCategory }> = {
  0x200b: { name: "Zero-Width Space", shortTag: "ZWSP", category: "invisible" },
  0x200c: { name: "Zero-Width Non-Joiner", shortTag: "ZWNJ", category: "invisible" },
  0x200d: { name: "Zero-Width Joiner", shortTag: "ZWJ", category: "invisible" },
  0x2060: { name: "Word Joiner", shortTag: "WJ", category: "invisible" },
  0xfeff: { name: "Byte Order Mark / ZWNBSP", shortTag: "BOM", category: "invisible" },
  0x00ad: { name: "Soft Hyphen", shortTag: "SHY", category: "invisible" },
  0x034f: { name: "Combining Grapheme Joiner", shortTag: "CGJ", category: "invisible" },
  0x061c: { name: "Arabic Letter Mark", shortTag: "ALM", category: "invisible" },
  0x180e: { name: "Mongolian Vowel Separator", shortTag: "MVS", category: "invisible" },
  0x200e: { name: "Left-to-Right Mark", shortTag: "LRM", category: "invisible" },
  0x200f: { name: "Right-to-Left Mark", shortTag: "RLM", category: "invisible" },
  0x202a: { name: "Left-to-Right Embedding", shortTag: "LRE", category: "invisible" },
  0x202b: { name: "Right-to-Left Embedding", shortTag: "RLE", category: "invisible" },
  0x202c: { name: "Pop Directional Formatting", shortTag: "PDF", category: "invisible" },
  0x202d: { name: "Left-to-Right Override", shortTag: "LRO", category: "invisible" },
  0x202e: { name: "Right-to-Left Override", shortTag: "RLO", category: "invisible" },
  0x2061: { name: "Function Application", shortTag: "FA", category: "invisible" },
  0x2062: { name: "Invisible Times", shortTag: "IT", category: "invisible" },
  0x2063: { name: "Invisible Separator", shortTag: "IS", category: "invisible" },
  0x2064: { name: "Invisible Plus", shortTag: "IP", category: "invisible" },
  0x2066: { name: "Left-to-Right Isolate", shortTag: "LRI", category: "invisible" },
  0x2067: { name: "Right-to-Left Isolate", shortTag: "RLI", category: "invisible" },
  0x2068: { name: "First Strong Isolate", shortTag: "FSI", category: "invisible" },
  0x2069: { name: "Pop Directional Isolate", shortTag: "PDI", category: "invisible" },
  0x00a0: { name: "Non-Breaking Space", shortTag: "NBSP", category: "whitespace" },
  0x202f: { name: "Narrow No-Break Space", shortTag: "NNBSP", category: "whitespace" },
  0x2000: { name: "En Quad Space", shortTag: "ENQD", category: "whitespace" },
  0x2001: { name: "Em Quad Space", shortTag: "EMQD", category: "whitespace" },
  0x2002: { name: "En Space", shortTag: "ENSP", category: "whitespace" },
  0x2003: { name: "Em Space", shortTag: "EMSP", category: "whitespace" },
  0x2004: { name: "Three-Per-Em Space", shortTag: "3/EM", category: "whitespace" },
  0x2005: { name: "Four-Per-Em Space", shortTag: "4/EM", category: "whitespace" },
  0x2006: { name: "Six-Per-Em Space", shortTag: "6/EM", category: "whitespace" },
  0x2007: { name: "Figure Space", shortTag: "FIGSP", category: "whitespace" },
  0x2008: { name: "Punctuation Space", shortTag: "PUNCSP", category: "whitespace" },
  0x2009: { name: "Thin Space", shortTag: "THINSP", category: "whitespace" },
  0x200a: { name: "Hair Space", shortTag: "HAIRSP", category: "whitespace" },
  0x205f: { name: "Medium Mathematical Space", shortTag: "MMSP", category: "whitespace" },
  0x2014: { name: "Em Dash (—)", shortTag: "EM-DASH", category: "punctuation" },
  0x2013: { name: "En Dash (–)", shortTag: "EN-DASH", category: "punctuation" },
  0x201c: { name: "Left Double Smart Quote", shortTag: "LDQUO", category: "punctuation" },
  0x201d: { name: "Right Double Smart Quote", shortTag: "RDQUO", category: "punctuation" },
  0x2018: { name: "Left Single Smart Quote", shortTag: "LSQUO", category: "punctuation" },
  0x2019: { name: "Right Single Smart Quote", shortTag: "RSQUO", category: "punctuation" },
  0x2026: { name: "Horizontal Ellipsis (…)", shortTag: "ELLIP", category: "punctuation" },
};

export function inspectSpecialChars(text: string): CharFinding[] {
  const findings: CharFinding[] = [];
  let line = 1;
  let column = 1;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const cp = ch.charCodeAt(0);
    if (ch === "\n") {
      line += 1;
      column = 1;
      continue;
    }
    const meta = CHAR_CATALOG[cp];
    if (meta) {
      findings.push({
        index: i,
        line,
        column,
        char: ch,
        codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
        name: meta.name,
        shortTag: meta.shortTag,
        category: meta.category,
      });
    } else if ((cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xe0000 && cp <= 0xe007f)) {
      findings.push({
        index: i,
        line,
        column,
        char: ch,
        codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`,
        name: "Unicode Variation / Tag Selector",
        shortTag: "VAR",
        category: "invisible",
      });
    }
    column += 1;
  }

  return findings;
}

export function stripMarkdownFormatting(input: string): string {
  let out = input.replace(/\r\n?/g, "\n");
  // Protect fenced code bodies and inline code spans so identifiers like snake_case stay untouched
  const protectedChunks: string[] = [];
  const protect = (content: string) => {
    const token = `\uE000NVKCODE${protectedChunks.length}\uE001`;
    protectedChunks.push(content);
    return token;
  };
  out = out.replace(/^```[^\n]*\n([\s\S]*?)^```[ \t]*$/gm, (_, body: string) => protect(body));
  out = out.replace(/`([^`\n]+)`/g, (_, code: string) => protect(code));
  // Convert markdown images ![alt](url) -> alt
  out = out.replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1");
  // Convert markdown links [label](url) -> label
  out = out.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  // Remove ATX headings (#, ##, ###)
  out = out.replace(/^#{1,6}[ \t]+/gm, "");
  // Remove blockquote markers
  out = out.replace(/^>[ \t]?/gm, "");
  // Remove horizontal rules
  out = out.replace(/^[ \t]*([-*_]){3,}[ \t]*$/gm, "");
  // Remove table separator lines and turn pipes into clean spacing
  out = out.replace(/^\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{3,}:?\s*\|?$/gm, "");
  out = out.replace(/^\|(.+)\|$/gm, (_, row: string) =>
    row.split("|").map(cell => cell.trim()).join("   "),
  );
  // Convert task lists and unordered markers cleanly
  out = out.replace(/^([ \t]*)[-*+][ \t]+\[[ xX]\][ \t]+/gm, "$1• ");
  out = out.replace(/^([ \t]*)[-*+][ \t]+/gm, "$1• ");
  // Strip inline emphasis & strike using word boundaries for underscores so snake_case is preserved
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, "$1");
  out = out.replace(/(^|[^\w])___([^_\n]+)___(?!\w)/g, "$1$2");
  out = out.replace(/\*\*(.+?)\*\*/g, "$1");
  out = out.replace(/(^|[^\w])__([^_\n]+)__(?!\w)/g, "$1$2");
  out = out.replace(/~~(.+?)~~/g, "$1");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1$2");
  out = out.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, "$1$2");
  // Restore protected code contents verbatim
  out = out.replace(/\uE000NVKCODE(\d+)\uE001/g, (_, idx: string) => protectedChunks[Number(idx)] ?? "");
  return out;
}

export function cleanAiText(input: string, opts: CleanOptions): string {
  let out = input.replace(/\r\n?/g, "\n");

  if (opts.stripInvisible) {
    out = out.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF\u00AD\u034F\u061C\u180E\uFE00-\uFE0F]/g, "");
  }
  if (opts.normalizeSpaces) {
    out = out.replace(/[\u00A0\u202F\u2000-\u200A\u205F]/g, " ");
  }
  if (opts.normalizeSmartQuotes) {
    out = out
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\u2026/g, "...");
  }
  if (opts.replaceEmDash) {
    out = out.replace(/\s*\u2014\s*/g, opts.emDashReplacement).replace(/\s*\u2013\s*/g, " - ");
  }
  if (opts.removeMarkdown) {
    out = stripMarkdownFormatting(out);
  }
  if (opts.collapseExtraBlankLines) {
    out = out.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
  }
  return out;
}
