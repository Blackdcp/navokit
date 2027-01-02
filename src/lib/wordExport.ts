import JSZip from "jszip";
import temml from "temml";

export interface WordExportOptions {
  title?: string;
  stripThinkBlocks?: boolean;
  stripInvisibleChars?: boolean;
  replaceEmDash?: boolean;
  fontFamily?: "sans" | "serif";
}

export interface WordDocumentStats {
  headings: number;
  paragraphs: number;
  tables: number;
  equations: number;
  codeBlocks: number;
}

const INVISIBLE_RE = /[\u200B-\u200D\u2060\uFEFF\u00AD\u034F\u061C\u180E\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

export function preprocessAiMarkdown(raw: string, opts: WordExportOptions = {}): string {
  let text = raw.replace(/\r\n?/g, "\n");
  if (opts.stripThinkBlocks !== false) {
    text = text.replace(/<think>[\s\S]*?<\/think>\s*/gi, "");
  }
  if (opts.stripInvisibleChars) {
    text = text.replace(INVISIBLE_RE, "").replace(/[\u00A0\u202F]/g, " ");
  }
  if (opts.replaceEmDash) {
    text = text.replace(/\s*—\s*/g, ", ");
  }
  return text;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function stripInlineMd(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/__(.+?)__/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/~~(.+?)~~/g, "$1");
}

const NARY_OPS = new Set(["∑", "∏", "∐", "∫", "∬", "∭", "∮", "⋃", "⋂", "⋁", "⋀", "⨁", "⨂"]);
const ACCENT_OPS = new Set(["^", "ˆ", "˜", "~", "¯", "‾", "→", "⃗", "˙", "¨", "ˇ", "˘", "acute", "`"]);

function ommlRun(text: string, italic = false): string {
  if (!text) return "";
  const mPr = italic ? "" : `<m:rPr><m:nor/></m:rPr>`;
  return `<m:r>${mPr}<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t xml:space="preserve">${escapeXml(text)}</m:t></m:r>`;
}

function elementChildren(node: Element): Element[] {
  return Array.from(node.children);
}

function mathMlNodeToOmml(node: Element): string {
  const tag = node.localName.toLowerCase();
  const children = elementChildren(node);

  switch (tag) {
    case "math":
    case "mrow":
    case "mstyle":
    case "mpadded":
    case "mphantom":
    case "semantics": {
      if (tag === "semantics" && children.length > 0) {
        return mathMlNodeToOmml(children[0]);
      }
      if (tag === "mrow" && children.length >= 3) {
        const first = children[0];
        const last = children[children.length - 1];
        const firstIsOpen =
          first.localName.toLowerCase() === "mo" &&
          first.getAttribute("fence") === "true" &&
          first.getAttribute("form") === "prefix" &&
          first.getAttribute("stretchy") === "true";
        const lastIsClose =
          last.localName.toLowerCase() === "mo" &&
          last.getAttribute("fence") === "true" &&
          last.getAttribute("form") === "postfix" &&
          last.getAttribute("stretchy") === "true";
        if (firstIsOpen && lastIsClose) {
          const open = (first.textContent ?? "(").trim() || "(";
          const close = (last.textContent ?? ")").trim() || ")";
          const inner = children.slice(1, -1).map(mathMlNodeToOmml).join("");
          return `<m:d><m:dPr><m:begChr m:val="${escapeXml(open)}"/><m:endChr m:val="${escapeXml(close)}"/></m:dPr><m:e>${inner}</m:e></m:d>`;
        }
      }
      return children.map(mathMlNodeToOmml).join("");
    }
    case "annotation":
    case "annotation-xml":
      return "";
    case "mi": {
      const txt = node.textContent ?? "";
      const isSingleVar = txt.length === 1 && /[a-zA-Z\u03B1-\u03C9]/.test(txt);
      const variant = node.getAttribute("mathvariant");
      const italic = variant ? variant.includes("italic") : isSingleVar;
      return ommlRun(txt, italic);
    }
    case "mn":
    case "mtext":
      return ommlRun(node.textContent ?? "", false);
    case "mo": {
      const txt = (node.textContent ?? "").replace(/\u2061/g, "");
      return txt ? ommlRun(txt, false) : "";
    }
    case "mspace":
      return ommlRun(" ", false);
    case "mfrac": {
      const num = children[0] ? mathMlNodeToOmml(children[0]) : ommlRun("");
      const den = children[1] ? mathMlNodeToOmml(children[1]) : ommlRun("");
      return `<m:f><m:num>${num}</m:num><m:den>${den}</m:den></m:f>`;
    }
    case "msqrt": {
      const inner = children.map(mathMlNodeToOmml).join("");
      return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${inner}</m:e></m:rad>`;
    }
    case "mroot": {
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      const deg = children[1] ? mathMlNodeToOmml(children[1]) : "";
      return `<m:rad><m:deg>${deg}</m:deg><m:e>${base}</m:e></m:rad>`;
    }
    case "msup": {
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      const sup = children[1] ? mathMlNodeToOmml(children[1]) : "";
      return `<m:sSup><m:e>${base}</m:e><m:sup>${sup}</m:sup></m:sSup>`;
    }
    case "msub": {
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      const sub = children[1] ? mathMlNodeToOmml(children[1]) : "";
      return `<m:sSub><m:e>${base}</m:e><m:sub>${sub}</m:sub></m:sSub>`;
    }
    case "msubsup": {
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      const sub = children[1] ? mathMlNodeToOmml(children[1]) : "";
      const sup = children[2] ? mathMlNodeToOmml(children[2]) : "";
      const baseText = (children[0]?.textContent ?? "").trim();
      if (NARY_OPS.has(baseText)) {
        return `<m:nary><m:naryPr><m:chr m:val="${escapeXml(baseText)}"/><m:limLoc m:val="subSup"/></m:naryPr><m:sub>${sub}</m:sub><m:sup>${sup}</m:sup><m:e/></m:nary>`;
      }
      return `<m:sSubSup><m:e>${base}</m:e><m:sub>${sub}</m:sub><m:sup>${sup}</m:sup></m:sSubSup>`;
    }
    case "munder": {
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      const under = children[1] ? mathMlNodeToOmml(children[1]) : "";
      const baseText = (children[0]?.textContent ?? "").trim();
      if (NARY_OPS.has(baseText)) {
        return `<m:nary><m:naryPr><m:chr m:val="${escapeXml(baseText)}"/><m:limLoc m:val="undOvr"/><m:supHide m:val="1"/></m:naryPr><m:sub>${under}</m:sub><m:sup/><m:e/></m:nary>`;
      }
      return `<m:limLow><m:e>${base}</m:e><m:lim>${under}</m:lim></m:limLow>`;
    }
    case "mover": {
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      const overText = (children[1]?.textContent ?? "").trim();
      if (overText && overText.length <= 2 && ACCENT_OPS.has(overText)) {
        return `<m:acc><m:accPr><m:chr m:val="${escapeXml(overText)}"/></m:accPr><m:e>${base}</m:e></m:acc>`;
      }
      const over = children[1] ? mathMlNodeToOmml(children[1]) : "";
      return `<m:limUpp><m:e>${base}</m:e><m:lim>${over}</m:lim></m:limUpp>`;
    }
    case "munderover": {
      const baseText = (children[0]?.textContent ?? "").trim();
      const under = children[1] ? mathMlNodeToOmml(children[1]) : "";
      const over = children[2] ? mathMlNodeToOmml(children[2]) : "";
      if (NARY_OPS.has(baseText)) {
        return `<m:nary><m:naryPr><m:chr m:val="${escapeXml(baseText)}"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub>${under}</m:sub><m:sup>${over}</m:sup><m:e/></m:nary>`;
      }
      const base = children[0] ? mathMlNodeToOmml(children[0]) : "";
      return `<m:limUpp><m:e><m:limLow><m:e>${base}</m:e><m:lim>${under}</m:lim></m:limLow></m:e><m:lim>${over}</m:lim></m:limUpp>`;
    }
    case "mfenced": {
      const open = node.getAttribute("open") ?? "(";
      const close = node.getAttribute("close") ?? ")";
      const inner = children.map(c => `<m:e>${mathMlNodeToOmml(c)}</m:e>`).join("");
      return `<m:d><m:dPr><m:begChr m:val="${escapeXml(open)}"/><m:endChr m:val="${escapeXml(close)}"/></m:dPr>${inner}</m:d>`;
    }
    case "mtable": {
      const rowNodes = children.filter(c => c.localName.toLowerCase() === "mtr");
      const colCount = Math.max(1, ...rowNodes.map(r => elementChildren(r).length));
      const rows = rowNodes
        .map(row => {
          const cells = elementChildren(row)
            .map(cell => `<m:e>${elementChildren(cell).map(mathMlNodeToOmml).join("") || ommlRun(cell.textContent ?? "")}</m:e>`)
            .join("");
          return `<m:mr>${cells}</m:mr>`;
        })
        .join("");
      return `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${colCount}"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr>${rows}</m:m>`;
    }
    default: {
      if (children.length > 0) return children.map(mathMlNodeToOmml).join("");
      return ommlRun(node.textContent ?? "", false);
    }
  }
}

export function renderLatexToMathMl(latex: string, displayMode: boolean): string {
  try {
    return temml.renderToString(latex.trim(), {
      displayMode,
      throwOnError: false,
      xml: true,
    });
  } catch {
    return `<math xmlns="http://www.w3.org/1998/Math/MathML"><mtext>${escapeXml(latex.trim())}</mtext></math>`;
  }
}

export function latexToOmml(latex: string, displayMode: boolean): string {
  const mathml = renderLatexToMathMl(latex, displayMode);
  if (typeof DOMParser !== "undefined") {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(mathml, "application/xml");
      const root = doc.querySelector("math");
      if (root && !doc.querySelector("parsererror")) {
        const inner = mathMlNodeToOmml(root);
        if (inner) {
          return displayMode
            ? `<m:oMathPara><m:oMath>${inner}</m:oMath></m:oMathPara>`
            : `<m:oMath>${inner}</m:oMath>`;
        }
      }
    } catch {
      // Fall through to clean text math run
    }
  }
  const fallback = `<m:oMath>${ommlRun(latex.trim(), false)}</m:oMath>`;
  return displayMode ? `<m:oMathPara>${fallback}</m:oMathPara>` : fallback;
}

interface RunStyle {
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  strike?: boolean;
  color?: string;
}

function buildTextRun(text: string, style: RunStyle = {}): string {
  if (!text) return "";
  const props: string[] = [];
  if (style.bold) props.push("<w:b/><w:bCs/>");
  if (style.italic) props.push("<w:i/><w:iCs/>");
  if (style.strike) props.push("<w:strike/>");
  if (style.color) props.push(`<w:color w:val="${style.color}"/>`);
  if (style.code) {
    props.push(`<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/>`);
    props.push(`<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>`);
    props.push(`<w:sz w:val="19"/>`);
  }
  const rPr = props.length ? `<w:rPr>${props.join("")}</w:rPr>` : "";
  return `<w:r>${rPr}<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

function parseInlineRuns(text: string, baseStyle: RunStyle = {}): { xml: string; equations: number } {
  let equations = 0;
  // Tokenize inline LaTeX ($...$ or \(...\)), code (`...`), bold (**...**), italic (*...*), strike (~~...~~), link ([label](url))
  const tokenRe =
    /(\\\((.+?)\\\)|(?<!\$)\$(?!\$)([^$\n]+?)(?<!\$)\$(?!\$)|`([^`]+)`|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\[([^\]]+)\]\((https?:\/\/[^)]+)\)|\*([^*\n]+)\*)/g;

  let xml = "";
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > cursor) {
      xml += buildTextRun(text.slice(cursor, match.index), baseStyle);
    }

    const latex = match[2] ?? match[3];
    if (latex !== undefined) {
      equations += 1;
      xml += latexToOmml(latex, false);
    } else if (match[4] !== undefined) {
      xml += buildTextRun(match[4], { ...baseStyle, code: true });
    } else if (match[5] !== undefined || match[6] !== undefined) {
      const inner = parseInlineRuns(match[5] ?? match[6], { ...baseStyle, bold: true });
      xml += inner.xml;
      equations += inner.equations;
    } else if (match[7] !== undefined) {
      const inner = parseInlineRuns(match[7], { ...baseStyle, strike: true });
      xml += inner.xml;
      equations += inner.equations;
    } else if (match[8] !== undefined && match[9] !== undefined) {
      xml += buildTextRun(`${match[8]} (${match[9]})`, { ...baseStyle, color: "2563EB" });
    } else if (match[10] !== undefined) {
      const inner = parseInlineRuns(match[10], { ...baseStyle, italic: true });
      xml += inner.xml;
      equations += inner.equations;
    }
    cursor = match.index + match[0].length;
  }

  if (cursor < text.length) {
    xml += buildTextRun(text.slice(cursor), baseStyle);
  }

  return { xml, equations };
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") && !trimmed.includes("-")) return false;
  const cells = trimmed.replace(/^\|/, "").replace(/\|$/, "").split("|");
  return cells.length >= 2 && cells.every(cell => /^:?-+:?$/.test(cell.trim()));
}

function splitMarkdownRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map(cell => cell.trim());
}

function buildTableXml(headerRow: string[], bodyRows: string[][]): { xml: string; equations: number } {
  const colCount = Math.max(headerRow.length, ...bodyRows.map(r => r.length), 1);
  const colWidth = Math.floor(9360 / colCount);
  let equations = 0;

  const gridCols = Array.from({ length: colCount }, () => `<w:gridCol w:w="${colWidth}"/>`).join("");

  const renderRow = (cells: string[], isHeader: boolean) => {
    const trPr = isHeader ? `<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>` : `<w:trPr><w:cantSplit/></w:trPr>`;
    const cellXml = Array.from({ length: colCount }, (_, idx) => {
      const raw = cells[idx] ?? "";
      const parsed = parseInlineRuns(raw, isHeader ? { bold: true } : {});
      equations += parsed.equations;
      const shd = isHeader ? `<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>` : "";
      return `<w:tc><w:tcPr><w:tcW w:w="${colWidth}" w:type="dxa"/>${shd}<w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="260" w:lineRule="auto"/></w:pPr>${parsed.xml || buildTextRun("")}</w:p></w:tc>`;
    }).join("");
    return `<w:tr>${trPr}${cellXml}</w:tr>`;
  };

  const rowsXml = [renderRow(headerRow, true), ...bodyRows.map(row => renderRow(row, false))].join("");

  const xml = `<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:left w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:bottom w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:right w:val="single" w:sz="6" w:space="0" w:color="CBD5E1"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/></w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${gridCols}</w:tblGrid>${rowsXml}</w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="120"/></w:pPr></w:p>`;

  return { xml, equations };
}

function matchDisplayMathBlock(lines: string[], startIdx: number): { formula: string; trailing: string; nextIdx: number } | null {
  const trimmed = lines[startIdx].trim();
  const isBracket = trimmed.startsWith("\\[");
  const isDollar = trimmed.startsWith("$$");
  if (!isBracket && !isDollar) return null;
  const endDelim = isBracket ? "\\]" : "$$";
  const rest = trimmed.slice(2);
  const inlineClose = rest.indexOf(endDelim);
  if (inlineClose !== -1) {
    return {
      formula: rest.slice(0, inlineClose).trim(),
      trailing: rest.slice(inlineClose + 2).trim(),
      nextIdx: startIdx + 1,
    };
  }
  const buf: string[] = rest ? [rest] : [];
  for (let j = startIdx + 1; j < lines.length; j += 1) {
    const closeIdx = lines[j].indexOf(endDelim);
    if (closeIdx !== -1) {
      const before = lines[j].slice(0, closeIdx).trim();
      const trailing = lines[j].slice(closeIdx + 2).trim();
      if (before) buf.push(before);
      return { formula: buf.join("\n").trim(), trailing, nextIdx: j + 1 };
    }
    buf.push(lines[j]);
  }
  return null;
}

export function analyzeMarkdownForWord(raw: string, opts: WordExportOptions = {}): WordDocumentStats {
  const clean = preprocessAiMarkdown(raw, opts);
  const lines = clean.split("\n");
  const stats: WordDocumentStats = { headings: 0, paragraphs: 0, tables: 0, equations: 0, codeBlocks: 0 };

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) { i += 1; continue; }
    if (trimmed.startsWith("```")) {
      stats.codeBlocks += 1;
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) i += 1;
      i += 1;
      continue;
    }
    const displayMath = matchDisplayMathBlock(lines, i);
    if (displayMath) {
      stats.equations += 1;
      if (displayMath.trailing) stats.paragraphs += 1;
      i = displayMath.nextIdx;
      continue;
    }
    if (/^#{1,6}\s+/.test(trimmed)) {
      stats.headings += 1;
      i += 1;
      continue;
    }
    if (i + 1 < lines.length && trimmed.includes("|") && isTableSeparatorLine(lines[i + 1])) {
      stats.tables += 1;
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|")) i += 1;
      continue;
    }
    const inlineMathMatches = trimmed.match(/(\\\(.+?\\\)|(?<!\$)\$(?!\$)[^$\n]+?(?<!\$)\$(?!\$))/g);
    if (inlineMathMatches) stats.equations += inlineMathMatches.length;
    stats.paragraphs += 1;
    i += 1;
  }

  return stats;
}

export async function generateWordDocxBlob(raw: string, opts: WordExportOptions = {}): Promise<{ blob: Blob; stats: WordDocumentStats }> {
  const clean = preprocessAiMarkdown(raw, opts);
  const lines = clean.split("\n");
  const bodyChunks: string[] = [];
  const stats: WordDocumentStats = { headings: 0, paragraphs: 0, tables: 0, equations: 0, codeBlocks: 0 };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith("```")) {
      stats.codeBlocks += 1;
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      const runs = codeLines
        .map((cl, idx) => `${idx > 0 ? "<w:r><w:br/></w:r>" : ""}${buildTextRun(cl, { code: false })}`)
        .join("");
      bodyChunks.push(
        `<w:p><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="6" w:color="E2E8F0"/><w:left w:val="single" w:sz="12" w:space="8" w:color="94A3B8"/><w:bottom w:val="single" w:sz="4" w:space="6" w:color="E2E8F0"/><w:right w:val="single" w:sz="4" w:space="6" w:color="E2E8F0"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/><w:spacing w:before="120" w:after="160" w:line="260" w:lineRule="auto"/><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/><w:sz w:val="19"/></w:rPr></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${escapeXml(codeLines[0] ?? "")}</w:t></w:r>${codeLines.slice(1).map(cl => `<w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:eastAsia="Microsoft YaHei"/><w:sz w:val="19"/></w:rPr><w:br/><w:t xml:space="preserve">${escapeXml(cl)}</w:t></w:r>`).join("")}</w:p>`,
      );
      void runs;
      continue;
    }

    // Display math block $$...$$ or \[...\] (requires matching closing delimiter)
    const displayMath = matchDisplayMathBlock(lines, i);
    if (displayMath) {
      stats.equations += 1;
      bodyChunks.push(`<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="140" w:after="160"/></w:pPr>${latexToOmml(displayMath.formula, true)}</w:p>`);
      if (displayMath.trailing) {
        const tail = parseInlineRuns(displayMath.trailing);
        stats.equations += tail.equations;
        stats.paragraphs += 1;
        bodyChunks.push(`<w:p><w:pPr><w:spacing w:before="40" w:after="140" w:line="310" w:lineRule="auto"/></w:pPr>${tail.xml}</w:p>`);
      }
      i = displayMath.nextIdx;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      bodyChunks.push(`<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="CBD5E1"/></w:pBdr><w:spacing w:before="120" w:after="120"/></w:pPr></w:p>`);
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      stats.headings += 1;
      const parsed = parseInlineRuns(headingMatch[2]);
      stats.equations += parsed.equations;
      bodyChunks.push(`<w:p><w:pPr><w:pStyle w:val="Heading${level}"/></w:pPr>${parsed.xml}</w:p>`);
      i += 1;
      continue;
    }

    // GFM Table
    if (i + 1 < lines.length && trimmed.includes("|") && isTableSeparatorLine(lines[i + 1])) {
      const headerRow = splitMarkdownRow(trimmed);
      const bodyRows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|") && !isTableSeparatorLine(lines[i])) {
        bodyRows.push(splitMarkdownRow(lines[i]));
        i += 1;
      }
      const tbl = buildTableXml(headerRow, bodyRows);
      stats.tables += 1;
      stats.equations += tbl.equations;
      bodyChunks.push(tbl.xml);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      const parsed = parseInlineRuns(quoteLines.join(" "), { italic: false, color: "334155" });
      stats.equations += parsed.equations;
      stats.paragraphs += 1;
      bodyChunks.push(
        `<w:p><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="10" w:color="2563EB"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="F8FAFC"/><w:ind w:left="240"/><w:spacing w:before="100" w:after="140" w:line="300" w:lineRule="auto"/></w:pPr>${parsed.xml}</w:p>`,
      );
      continue;
    }

    // Unordered or ordered list item
    const bulletMatch = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.+)$/);
    if (bulletMatch) {
      const indentLevel = Math.min(3, Math.floor(bulletMatch[1].length / 2));
      const marker = bulletMatch[2];
      const isOrdered = /^\d+/.test(marker);
      const content = bulletMatch[3];
      const parsed = parseInlineRuns(content);
      stats.equations += parsed.equations;
      stats.paragraphs += 1;
      const leftTwips = 420 + indentLevel * 320;
      const prefix = isOrdered ? `${marker} ` : "• ";
      bodyChunks.push(
        `<w:p><w:pPr><w:ind w:left="${leftTwips}" w:hanging="240"/><w:spacing w:before="40" w:after="80" w:line="300" w:lineRule="auto"/></w:pPr>${buildTextRun(prefix, { bold: isOrdered })}${parsed.xml}</w:p>`,
      );
      i += 1;
      continue;
    }

    // Normal paragraph (merge contiguous plain text lines)
    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,4}\s+|```|\$\$|\\\[|>|\s*[-*+]\s+|\s*\d+[.)]\s+|(-{3,}|\*{3,}|_{3,})$)/.test(lines[i].trim()) &&
      !(i + 1 < lines.length && lines[i].trim().includes("|") && isTableSeparatorLine(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    const parsed = parseInlineRuns(paraLines.join(" "));
    stats.equations += parsed.equations;
    stats.paragraphs += 1;
    bodyChunks.push(`<w:p><w:pPr><w:spacing w:before="40" w:after="140" w:line="310" w:lineRule="auto"/></w:pPr>${parsed.xml}</w:p>`);
  }

  const latinFont = opts.fontFamily === "serif" ? "Georgia" : "Calibri";
  const eastAsiaFont = opts.fontFamily === "serif" ? "SimSun" : "Microsoft YaHei";
  const docTitle = stripInlineMd(opts.title || "NavoKit Document").slice(0, 80);

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${bodyChunks.join("\n    ")}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="${latinFont}" w:hAnsi="${latinFont}" w:eastAsia="${eastAsiaFont}" w:cs="${latinFont}"/>
        <w:color w:val="111827"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:pPr><w:spacing w:after="140" w:line="300" w:lineRule="auto"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:keepNext/><w:spacing w:before="280" w:after="140"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="0B1220"/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:keepNext/><w:spacing w:before="240" w:after="100"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="0B1220"/><w:sz w:val="30"/><w:szCs w:val="30"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:keepNext/><w:spacing w:before="180" w:after="80"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="1E293B"/><w:sz w:val="25"/><w:szCs w:val="25"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading4">
    <w:name w:val="heading 4"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:keepNext/><w:spacing w:before="140" w:after="60"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="334155"/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr>
  </w:style>
</w:styles>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const nowIso = new Date().toISOString();
  const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>${escapeXml(docTitle)}</dc:title>
  <dc:creator>NavoKit</dc:creator>
  <dcterms:created xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">${nowIso}</dcterms:modified>
</cp:coreProperties>`;

  const zip = new JSZip();
  zip.file("[Content_Types].xml", contentTypesXml);
  zip.file("_rels/.rels", rootRelsXml);
  zip.file("docProps/core.xml", coreXml);
  zip.file("word/document.xml", documentXml);
  zip.file("word/styles.xml", stylesXml);
  zip.file("word/_rels/document.xml.rels", docRelsXml);

  const blob = await zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    compression: "DEFLATE",
  });

  return { blob, stats };
}
