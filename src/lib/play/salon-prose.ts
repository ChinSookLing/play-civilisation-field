export type Inline =
  | { t: "text"; s: string }
  | { t: "br" }
  | { t: "em"; s: Inline[] }
  | { t: "strong"; s: Inline[] }
  | { t: "code"; s: string }
  | { t: "link"; href: string; s: Inline[] }
  | { t: "math"; s: string };

export type Block =
  | { t: "h"; level: number; s: Inline[] }
  | { t: "p"; raw: string; s: Inline[] }
  | { t: "hr" }
  | { t: "quote"; paras: Inline[][] }
  | { t: "ul"; items: Inline[][] }
  | { t: "table"; align: Array<"left" | "right" | "center">; head: Inline[][]; body: Inline[][][] }
  | { t: "math"; s: string };

function parseInline(input: string): Inline[] {
  const out: Inline[] = [];
  let i = 0;
  const pushText = (s: string) => {
    if (!s) return;
    const last = out[out.length - 1];
    if (last && last.t === "text") last.s += s;
    else out.push({ t: "text", s });
  };
  while (i < input.length) {
    if (input.startsWith("**", i)) {
      const j = input.indexOf("**", i + 2);
      if (j !== -1) {
        out.push({ t: "strong", s: parseInline(input.slice(i + 2, j)) });
        i = j + 2;
        continue;
      }
    }
    if (input[i] === "`") {
      const j = input.indexOf("`", i + 1);
      if (j !== -1) {
        out.push({ t: "code", s: input.slice(i + 1, j) });
        i = j + 1;
        continue;
      }
    }
    if (input[i] === "$" && input[i + 1] !== "$") {
      const j = input.indexOf("$", i + 1);
      if (j !== -1) {
        out.push({ t: "math", s: input.slice(i + 1, j) });
        i = j + 1;
        continue;
      }
    }
    if (input[i] === "[") {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)/u.exec(input.slice(i));
      if (m) {
        out.push({ t: "link", href: m[2], s: parseInline(m[1]) });
        i += m[0].length;
        continue;
      }
    }
    if (input[i] === "*" && input[i + 1] !== "*") {
      const j = input.indexOf("*", i + 1);
      if (j !== -1) {
        out.push({ t: "em", s: parseInline(input.slice(i + 1, j)) });
        i = j + 1;
        continue;
      }
    }
    pushText(input[i]);
    i += 1;
  }
  return out;
}

function paragraphInlines(lines: string[]): Inline[] {
  const out: Inline[] = [];
  lines.forEach((line, idx) => {
    let body = line;
    if (body.endsWith("\\")) body = body.slice(0, -1);
    else body = body.replace(/[ \t]+$/u, "");
    out.push(...parseInline(body));
    if (idx < lines.length - 1) out.push({ t: "br" });
  });
  return out;
}

function splitCells(line: string): string[] {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  return s.split("|").map((cell) => cell.trim());
}

function isAlign(line: string): boolean {
  return splitCells(line).every((cell) => /^:?-{3,}:?$/u.test(cell));
}

function alignOf(cell: string): "left" | "right" | "center" {
  const right = cell.endsWith(":");
  const left = cell.startsWith(":");
  if (left && right) return "center";
  if (right) return "right";
  return "left";
}

function isSpecial(line: string): boolean {
  const t = line.trim();
  if (t === "" || t === "---" || t === "$$") return true;
  if (line.startsWith("|") || line.startsWith(">") || line.startsWith("- ")) return true;
  return /^#{1,6}[ \t]/u.test(line);
}

export function parseSalon(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/gu, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "") {
      i += 1;
      continue;
    }
    if (line.trim() === "---") {
      blocks.push({ t: "hr" });
      i += 1;
      continue;
    }
    if (line.trim() === "$$") {
      i += 1;
      const body: string[] = [];
      while (i < lines.length && lines[i].trim() !== "$$") {
        body.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim() === "$$") i += 1;
      blocks.push({ t: "math", s: body.join(" ").trim() });
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(lines[i]);
        i += 1;
      }
      let headSrc = rows[0] ? splitCells(rows[0]) : [];
      let align: Array<"left" | "right" | "center"> = headSrc.map(() => "left");
      let bodySrc = rows.slice(1);
      if (rows[1] && isAlign(rows[1])) {
        align = splitCells(rows[1]).map(alignOf);
        bodySrc = rows.slice(2);
      }
      blocks.push({
        t: "table",
        align,
        head: [headSrc.map((cell) => parseInline(cell))],
        body: bodySrc.map((row) => splitCells(row).map((cell) => parseInline(cell))),
      });
      continue;
    }
    if (line.startsWith(">")) {
      const paras: string[][] = [[]];
      while (i < lines.length) {
        if (lines[i].startsWith(">")) {
          const inner = lines[i].replace(/^>\s?/u, "");
          if (inner.trim() === "") paras.push([]);
          else paras[paras.length - 1].push(inner);
          i += 1;
          continue;
        }
        if (lines[i].trim() === "" && i + 1 < lines.length && lines[i + 1].startsWith(">")) {
          paras.push([]);
          i += 1;
          continue;
        }
        break;
      }
      blocks.push({
        t: "quote",
        paras: paras.filter((p) => p.length).map((p) => paragraphInlines(p)),
      });
      continue;
    }
    const heading = /^(#{1,6})[ \t]+(.*)$/u.exec(line);
    if (heading) {
      blocks.push({ t: "h", level: heading[1].length, s: parseInline(heading[2]) });
      i += 1;
      continue;
    }
    if (line.startsWith("- ")) {
      const items: Inline[][] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(parseInline(lines[i].slice(2)));
        i += 1;
      }
      blocks.push({ t: "ul", items });
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && !isSpecial(lines[i])) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ t: "p", raw: para.join("\n"), s: paragraphInlines(para) });
  }
  return blocks;
}

function inlineText(nodes: Inline[]): string {
  return nodes
    .map((node) => {
      if (node.t === "text" || node.t === "code" || node.t === "math") return node.s;
      if (node.t === "br") return "\n";
      return inlineText(node.s);
    })
    .join("");
}

export function visibleText(blocks: Block[]): string {
  return blocks
    .map((block) => {
      if (block.t === "hr") return "";
      if (block.t === "math") return block.s;
      if (block.t === "h" || block.t === "p") return inlineText(block.s);
      if (block.t === "quote") return block.paras.map((p) => inlineText(p)).join("\n");
      if (block.t === "ul") return block.items.map((item) => inlineText(item)).join("\n");
      if (block.t === "table") {
        const rows = [...block.head, ...block.body];
        return rows.map((row) => row.map((cell) => inlineText(cell)).join("\t")).join("\n");
      }
      return "";
    })
    .filter((part) => part !== "")
    .join("\n");
}
