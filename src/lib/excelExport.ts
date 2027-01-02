import JSZip from "jszip";

export interface ExtractedTable {
  id: string;
  name: string;
  headers: string[];
  rows: string[][];
}

export interface TableParseOptions {
  stripMarkdownSyntax?: boolean;
  trimCells?: boolean;
}

function cleanCell(raw: string, opts: TableParseOptions): string {
  let val = raw.replace(/<br\s*\/?>/gi, "\n");
  if (opts.stripMarkdownSyntax !== false) {
    val = val
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/__(.+?)__/g, "$1")
      .replace(/\*(.+?)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/~~(.+?)~~/g, "$1");
  }
  return opts.trimCells !== false ? val.trim() : val;
}

function sanitizeSheetName(raw: string, fallback: string, used: Set<string>): string {
  const cleaned = raw
    .replace(/^#+\s*/, "")
    .replace(/[*_`~]/g, "")
    .replace(/[\\/?*[\]:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 28);
  const base = cleaned || fallback;
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate.toLowerCase())) {
    candidate = `${base.slice(0, 25)} ${suffix}`;
    suffix += 1;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}

function isSeparatorRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
  const cells = trimmed.replace(/^\|/, "").replace(/\|$/, "").split("|");
  return cells.length >= 2 && cells.every(c => /^:?-+:?$/.test(c.trim()));
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let cur = "";
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === "\\" && trimmed[i + 1] === "|") {
      cur += "|";
      i += 1;
    } else if (trimmed[i] === "|") {
      cells.push(cur);
      cur = "";
    } else {
      cur += trimmed[i];
    }
  }
  cells.push(cur);
  return cells;
}

export function extractTablesFromInput(input: string, opts: TableParseOptions = {}): ExtractedTable[] {
  const tables: ExtractedTable[] = [];
  const usedNames = new Set<string>();

  let markdownSource = input;

  // 1. Check HTML <table> blocks if pasted as HTML markup
  if (/<table\b/i.test(input) && typeof DOMParser !== "undefined") {
    try {
      const doc = new DOMParser().parseFromString(input, "text/html");
      const htmlTables = Array.from(doc.querySelectorAll("table"));
      htmlTables.forEach((tbl, idx) => {
        const trs = Array.from(tbl.querySelectorAll("tr"));
        if (!trs.length) return;
        const matrix = trs.map(tr =>
          Array.from(tr.querySelectorAll("th, td")).map(cell => cleanCell(cell.textContent ?? "", opts)),
        );
        const colCount = Math.max(...matrix.map(r => r.length), 1);
        const normalized = matrix.map(r => Array.from({ length: colCount }, (_, i) => r[i] ?? ""));
        const headers = normalized[0];
        const rows = normalized.slice(1);
        tables.push({
          id: `html-table-${idx + 1}`,
          name: sanitizeSheetName(`Table ${idx + 1}`, `Table ${idx + 1}`, usedNames),
          headers,
          rows,
        });
      });
      if (htmlTables.length > 0) {
        markdownSource = input.replace(/<table\b[\s\S]*?<\/table>/gi, "\n");
      }
    } catch {
      // Fallback to full Markdown parser
    }
  }

  // 2. Parse Markdown GFM tables (plus track nearest preceding heading for sheet naming)
  const lines = markdownSource.replace(/\r\n?/g, "\n").split("\n");
  let lastHeading = "";
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    const hMatch = trimmed.match(/^#{1,6}\s+(.+)$/);
    if (hMatch) {
      lastHeading = hMatch[1].trim();
      i += 1;
      continue;
    }

    if (i + 1 < lines.length && trimmed.includes("|") && isSeparatorRow(lines[i + 1])) {
      const rawHeaders = splitRow(trimmed).map(cell => cleanCell(cell, opts));
      const rawRows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|") && !isSeparatorRow(lines[i])) {
        rawRows.push(splitRow(lines[i]).map(cell => cleanCell(cell, opts)));
        i += 1;
      }
      const colCount = Math.max(rawHeaders.length, ...rawRows.map(r => r.length), 1);
      const headers = Array.from({ length: colCount }, (_, idx) => rawHeaders[idx] ?? `Col ${idx + 1}`);
      const rows = rawRows.map(r => Array.from({ length: colCount }, (_, idx) => r[idx] ?? ""));
      const idx = tables.length + 1;
      tables.push({
        id: `md-table-${idx}`,
        name: sanitizeSheetName(lastHeading, `Table ${idx}`, usedNames),
        headers,
        rows,
      });
      lastHeading = "";
      continue;
    }

    i += 1;
  }

  return tables;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colLetter(index: number): string {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function parseNumericCell(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return null;
  // Preserve leading-zero identifiers (e.g. "00123", "-007") as text strings
  const unsigned = trimmed.startsWith("-") ? trimmed.slice(1) : trimmed;
  if (/^0\d+/.test(unsigned)) return null;
  // Preserve large IDs exceeding Excel's 15-significant-digit IEEE-754 precision
  const digitsOnly = unsigned.replace(".", "");
  if (digitsOnly.length > 15) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function buildWorksheetXml(table: ExtractedTable, detectNumbers: boolean): string {
  const allRows = [table.headers, ...table.rows];
  const colWidths = table.headers.map((header, colIdx) => {
    let maxLen = header.length;
    for (const row of table.rows) {
      const cell = row[colIdx] ?? "";
      // Approximate visual width (CJK chars count as ~2)
      const visual = Array.from(cell).reduce((sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 2 : 1), 0);
      if (visual > maxLen) maxLen = visual;
    }
    return Math.min(48, Math.max(12, maxLen + 4));
  });

  const colsXml = colWidths
    .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
    .join("");

  const rowsXml = allRows
    .map((row, rowIdx) => {
      const rNum = rowIdx + 1;
      const isHeader = rowIdx === 0;
      const cellsXml = row
        .map((cell, colIdx) => {
          const ref = `${colLetter(colIdx)}${rNum}`;
          const styleIdx = isHeader ? 1 : 0;
          const numeric = !isHeader && detectNumbers ? parseNumericCell(cell) : null;
          if (numeric !== null) {
            return `<c r="${ref}" s="${styleIdx}"><v>${numeric}</v></c>`;
          }
          return `<c r="${ref}" s="${styleIdx}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(cell)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rNum}"${isHeader ? ` ht="24" customHeight="1"` : ""}>${cellsXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;
}

export async function generateExcelXlsxBlob(tables: ExtractedTable[], detectNumbers = true): Promise<Blob> {
  if (!tables.length) throw new Error("No tables to export.");

  const zip = new JSZip();

  const sheetOverrides = tables
    .map((_, idx) => `<Override PartName="/xl/worksheets/sheet${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)
    .join("\n  ");

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  ${sheetOverrides}
</Types>`,
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
  );

  const sheetsXml = tables
    .map((tbl, idx) => `<sheet name="${escapeXml(tbl.name)}" sheetId="${idx + 1}" r:id="rId${idx + 1}"/>`)
    .join("\n    ");

  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    ${sheetsXml}
  </sheets>
</workbook>`,
  );

  const sheetRels = tables
    .map((_, idx) => `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${idx + 1}.xml"/>`)
    .join("\n  ");

  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${sheetRels}
  <Relationship Id="rId${tables.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
  );

  zip.file(
    "xl/styles.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><color rgb="FF111827"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF0B1220"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>`,
  );

  tables.forEach((tbl, idx) => {
    zip.file(`xl/worksheets/sheet${idx + 1}.xml`, buildWorksheetXml(tbl, detectNumbers));
  });

  return zip.generateAsync({
    type: "blob",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    compression: "DEFLATE",
  });
}

function neutralizeSpreadsheetFormula(field: string): string {
  const trimmed = field.trimStart();
  if (!trimmed) return field;
  const first = trimmed[0];
  // Allow legitimate negative numbers like -42.5 while neutralizing formula triggers (=, +, -, @)
  if (first === "-" && /^-\d+(\.\d+)?$/.test(trimmed.trim())) {
    return field;
  }
  if (first === "=" || first === "+" || first === "-" || first === "@" || field[0] === "\t" || field[0] === "\r") {
    return `'${field}`;
  }
  return field;
}

export function tableToCsv(table: ExtractedTable, delimiter: "," | "\t" = ","): string {
  const escapeField = (raw: string) => {
    const field = neutralizeSpreadsheetFormula(raw);
    if (delimiter === "\t") return field.replace(/\t/g, " ").replace(/\r?\n/g, " ");
    if (/[",\r\n]/.test(field)) return `"${field.replace(/"/g, '""')}"`;
    return field;
  };
  return [table.headers, ...table.rows].map(row => row.map(escapeField).join(delimiter)).join("\r\n");
}
