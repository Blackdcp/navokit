// Pure browser-local bidirectional JSON <-> TOON (Token-Oriented Object Notation) converter.

type JsonPrimitive = string | number | boolean | null;
type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

function isPrimitive(v: JsonValue): v is JsonPrimitive {
  return v === null || typeof v === "string" || typeof v === "number" || typeof v === "boolean";
}

function isPlainObject(v: JsonValue): v is { [key: string]: JsonValue } {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function needsQuoting(str: string, inTabularCell = false): boolean {
  if (str.length === 0) return true;
  if (/^\s|\s$/.test(str)) return true;
  if (/^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)$/.test(str)) return true;
  if (/[\n\r\t":[\]{}\\]/.test(str)) return true;
  if (inTabularCell && str.includes(",")) return true;
  if (str.startsWith("- ")) return true;
  return false;
}

function formatScalar(v: JsonPrimitive, inTabularCell = false): string {
  if (v === null) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "null";
  return needsQuoting(v, inTabularCell) ? JSON.stringify(v) : v;
}

function formatKey(key: string): string {
  return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(key) ? key : JSON.stringify(key);
}

function isUniformObjectArray(arr: JsonValue[]): arr is Array<{ [key: string]: JsonPrimitive }> {
  if (arr.length === 0) return false;
  if (!isPlainObject(arr[0])) return false;
  const keys = Object.keys(arr[0]);
  if (keys.length === 0) return false;
  for (const item of arr) {
    if (!isPlainObject(item)) return false;
    const itemKeys = Object.keys(item);
    if (itemKeys.length !== keys.length) return false;
    for (let i = 0; i < keys.length; i += 1) {
      if (itemKeys[i] !== keys[i]) return false;
      if (!isPrimitive(item[keys[i]])) return false;
    }
  }
  return true;
}

function encodeValue(value: JsonValue, indent: number, keyPrefix?: string): string[] {
  const pad = "  ".repeat(indent);

  if (isPrimitive(value)) {
    const scalar = formatScalar(value, false);
    return [keyPrefix !== undefined ? `${pad}${keyPrefix}: ${scalar}` : `${pad}${scalar}`];
  }

  if (Array.isArray(value)) {
    const headerBase = keyPrefix !== undefined ? `${keyPrefix}[${value.length}]` : `[${value.length}]`;
    if (value.length === 0) {
      return [`${pad}${headerBase}:`];
    }
    if (value.every(isPrimitive)) {
      const joined = value.map(item => formatScalar(item, true)).join(",");
      return [`${pad}${headerBase}: ${joined}`];
    }
    if (isUniformObjectArray(value)) {
      const fields = Object.keys(value[0]);
      const fieldList = fields.map(formatKey).join(",");
      const lines = [`${pad}${headerBase}{${fieldList}}:`];
      const rowPad = "  ".repeat(indent + 1);
      for (const row of value) {
        lines.push(`${rowPad}${fields.map(f => formatScalar(row[f], true)).join(",")}`);
      }
      return lines;
    }
    const lines = [`${pad}${headerBase}:`];
    const itemPad = "  ".repeat(indent + 1);
    for (const item of value) {
      if (isPrimitive(item)) {
        lines.push(`${itemPad}- ${formatScalar(item, false)}`);
      } else if (isPlainObject(item)) {
        const entries = Object.entries(item);
        if (entries.length === 0) {
          lines.push(`${itemPad}- {}`);
        } else {
          entries.forEach(([k, v], idx) => {
            const sub = encodeValue(v, indent + 2, formatKey(k));
            if (idx === 0) {
              lines.push(`${itemPad}- ${sub[0].trimStart()}`);
              lines.push(...sub.slice(1));
            } else {
              lines.push(...sub);
            }
          });
        }
      } else {
        const sub = encodeValue(item, indent + 2);
        lines.push(`${itemPad}- ${sub[0].trimStart()}`);
        lines.push(...sub.slice(1));
      }
    }
    return lines;
  }

  // Plain object
  const entries = Object.entries(value);
  if (entries.length === 0) {
    return [keyPrefix !== undefined ? `${pad}${keyPrefix}: {}` : `${pad}{}`];
  }
  const lines: string[] = [];
  if (keyPrefix !== undefined) {
    lines.push(`${pad}${keyPrefix}:`);
  }
  const childIndent = keyPrefix !== undefined ? indent + 1 : indent;
  for (const [k, v] of entries) {
    lines.push(...encodeValue(v, childIndent, formatKey(k)));
  }
  return lines;
}

export function jsonToToon(jsonText: string): string {
  const parsed = JSON.parse(jsonText) as JsonValue;
  return encodeValue(parsed, 0).join("\n");
}

function splitCsvRow(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === "\\" && i + 1 < line.length) {
        cur += ch + line[i + 1];
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
        cur += ch;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
      cur += ch;
    } else if (ch === ",") {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseScalar(raw: string): JsonPrimitive {
  const s = raw.trim();
  if (s === "null") return null;
  if (s === "true") return true;
  if (s === "false") return false;
  if (s.startsWith('"') && s.endsWith('"')) {
    try {
      return JSON.parse(s) as string;
    } catch {
      return s.slice(1, -1);
    }
  }
  if (/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n)) return n;
  }
  return s;
}

function isQuotedScalar(raw: string): boolean {
  const s = raw.trim();
  return /^"(?:[^"\\]|\\.)*"$/.test(s);
}

function unquoteKey(raw: string): string {
  const s = raw.trim();
  if (isQuotedScalar(s)) {
    try { return JSON.parse(s) as string; } catch { return s.slice(1, -1); }
  }
  return s;
}

interface LineEntry {
  indent: number;
  content: string;
}

function parseBlock(lines: LineEntry[], startIdx: number, minIndent: number): { value: JsonValue; nextIdx: number } {
  const first = lines[startIdx];
  if (isQuotedScalar(first.content)) {
    return { value: parseScalar(first.content), nextIdx: startIdx + 1 };
  }
  // Top-level tabular or inline array without key: [N]{...}: or [N]:
  const rootArrMatch = first.content.match(/^\[(\d+)\](?:\{([^}]*)\})?:\s*(.*)$/);
  if (rootArrMatch) {
    return parseArrayFromHeader(lines, startIdx, first.indent, Number(rootArrMatch[1]), rootArrMatch[2], rootArrMatch[3]);
  }

  // Object block
  const obj: { [key: string]: JsonValue } = {};
  let i = startIdx;
  while (i < lines.length && lines[i].indent >= minIndent) {
    const cur = lines[i];
    if (cur.indent > minIndent) {
      i += 1;
      continue;
    }
    const arrField = cur.content.match(/^("(?:[^"\\]|\\.)*"|[^:[\]]+)\[(\d+)\](?:\{([^}]*)\})?:\s*(.*)$/);
    if (arrField) {
      const key = unquoteKey(arrField[1]);
      const parsed = parseArrayFromHeader(lines, i, cur.indent, Number(arrField[2]), arrField[3], arrField[4]);
      obj[key] = parsed.value;
      i = parsed.nextIdx;
      continue;
    }
    const kvMatch = cur.content.match(/^("(?:[^"\\]|\\.)*"|[^:]+):\s*(.*)$/);
    if (!kvMatch) {
      throw new Error(`Invalid TOON line: "${cur.content}"`);
    }
    const key = unquoteKey(kvMatch[1]);
    const rest = kvMatch[2].trim();
    if (rest === "{}") {
      obj[key] = {};
      i += 1;
    } else if (rest.length > 0) {
      obj[key] = parseScalar(rest);
      i += 1;
    } else if (i + 1 < lines.length && lines[i + 1].indent > cur.indent) {
      const nested = parseBlock(lines, i + 1, lines[i + 1].indent);
      obj[key] = nested.value;
      i = nested.nextIdx;
    } else {
      obj[key] = null;
      i += 1;
    }
  }
  return { value: obj, nextIdx: i };
}

function parseArrayFromHeader(
  lines: LineEntry[],
  headerIdx: number,
  headerIndent: number,
  declaredLen: number,
  fieldsRaw: string | undefined,
  inlineRest: string,
): { value: JsonValue[]; nextIdx: number } {
  const rest = inlineRest.trim();
  if (fieldsRaw !== undefined) {
    const fields = splitCsvRow(fieldsRaw).map(unquoteKey);
    const rows: Array<{ [key: string]: JsonValue }> = [];
    let i = headerIdx + 1;
    while (i < lines.length && lines[i].indent > headerIndent) {
      const cells = splitCsvRow(lines[i].content);
      if (cells.length !== fields.length) {
        throw new Error(`TOON tabular row has ${cells.length} cell(s), expected ${fields.length}: "${lines[i].content}"`);
      }
      const rowObj: { [key: string]: JsonValue } = {};
      fields.forEach((f, idx) => {
        rowObj[f] = parseScalar(cells[idx]);
      });
      rows.push(rowObj);
      i += 1;
    }
    if (rows.length !== declaredLen) {
      throw new Error(`TOON tabular array declared [${declaredLen}] rows, found ${rows.length}.`);
    }
    return { value: rows, nextIdx: i };
  }

  if (rest.length > 0) {
    const values = splitCsvRow(rest).map(parseScalar);
    if (values.length !== declaredLen) {
      throw new Error(`TOON inline array declared [${declaredLen}] items, found ${values.length}.`);
    }
    return { value: values, nextIdx: headerIdx + 1 };
  }

  // Indented "- " list items
  const items: JsonValue[] = [];
  let i = headerIdx + 1;
  while (i < lines.length && lines[i].indent > headerIndent) {
    const cur = lines[i];
    if (cur.content.startsWith("- ")) {
      const afterDash = cur.content.slice(2).trim();
      if (afterDash === "{}") {
        items.push({});
        i += 1;
      } else if (isQuotedScalar(afterDash)) {
        items.push(parseScalar(afterDash));
        i += 1;
      } else if (/^\[(\d+)\](?:\{([^}]*)\})?:/.test(afterDash)) {
        // Nested array starting on dash line; place header at indent+1 so children at indent+2 stay strictly nested
        const synth: LineEntry[] = [{ indent: cur.indent + 1, content: afterDash }];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > cur.indent) {
          synth.push(lines[j]);
          j += 1;
        }
        items.push(parseBlock(synth, 0, cur.indent + 1).value);
        i = j;
      } else if (/^("(?:[^"\\]|\\.)*"|[^:]+):/.test(afterDash)) {
        // Object item starting on dash line
        const synth: LineEntry[] = [{ indent: cur.indent + 2, content: afterDash }];
        let j = i + 1;
        while (j < lines.length && lines[j].indent > cur.indent) {
          synth.push(lines[j]);
          j += 1;
        }
        items.push(parseBlock(synth, 0, cur.indent + 2).value);
        i = j;
      } else {
        items.push(parseScalar(afterDash));
        i += 1;
      }
    } else {
      i += 1;
    }
  }
  if (items.length !== declaredLen) {
    throw new Error(`TOON list array declared [${declaredLen}] items, found ${items.length}.`);
  }
  return { value: items, nextIdx: i };
}

export function toonToJson(toonText: string): string {
  const rawLines = toonText.replace(/\r\n?/g, "\n").split("\n");
  const lines: LineEntry[] = [];
  for (const raw of rawLines) {
    if (!raw.trim()) continue;
    const indent = raw.length - raw.trimStart().length;
    lines.push({ indent, content: raw.trim() });
  }
  if (!lines.length) throw new Error("Empty TOON input.");
  if (
    lines.length === 1 &&
    (isQuotedScalar(lines[0].content) || (!lines[0].content.includes(":") && !lines[0].content.startsWith("[")))
  ) {
    return JSON.stringify(parseScalar(lines[0].content), null, 2);
  }
  const { value } = parseBlock(lines, 0, lines[0].indent);
  return JSON.stringify(value, null, 2);
}

/** Lightweight GPT/Claude-style BPE token approximation (~3.7 chars per JSON token vs ~4.1 per compact token). */
export function estimateTokens(text: string): number {
  if (!text.trim()) return 0;
  const pieces = text.match(/[\w]+|[^\s\w]|\n/g) ?? [];
  let total = 0;
  for (const p of pieces) {
    total += p.length <= 4 ? 1 : Math.ceil(p.length / 4);
  }
  return total;
}
