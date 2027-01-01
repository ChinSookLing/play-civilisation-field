import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import katex from "katex";
import { parseSalon, visibleText } from "../src/lib/play/salon-prose.ts";

function read(name: string): string {
  return readFileSync(new URL(`../docs/salon/${name}`, import.meta.url), "utf8");
}

function squash(s: string): string {
  return s.replace(/\s+/gu, "");
}

function stripSyntax(md: string): string {
  const lines = md.replace(/\r\n/gu, "\n").split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === "---") {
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
      out.push(body.join(" "));
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(lines[i]);
        i += 1;
      }
      const kept = rows.filter((row) => !splitCells(row).every((cell) => /^:?-{3,}:?$/u.test(cell)));
      out.push(kept.map((row) => splitCells(row).join("\t")).join("\n"));
      continue;
    }
    let body = line;
    if (body.startsWith(">")) body = body.replace(/^>\s?/u, "");
    body = body.replace(/^#{1,6}[ \t]+/u, "");
    body = body.replace(/^- /u, "");
    if (body.endsWith("\\")) body = body.slice(0, -1);
    else body = body.replace(/[ \t]+$/u, "");
    body = body.replace(/\[([^\]]+)\]\([^)\s]+\)/gu, "$1");
    body = body.replaceAll("**", "").replaceAll("`", "").replaceAll("$", "").replaceAll("*", "");
    out.push(body);
    i += 1;
  }
  return out.filter((line) => line !== "").join("\n");
}

function splitCells(line: string): string[] {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  return s.split("|").map((cell) => cell.trim());
}

function check(name: string) {
  const md = read(name);
  const blocks = parseSalon(md);
  const got = squash(visibleText(blocks));
  const want = squash(stripSyntax(md));
  if (got !== want) {
    let n = 0;
    while (n < got.length && n < want.length && got[n] === want[n]) n += 1;
    assert.fail(`${name} at ${n}\nGOT ${got.slice(n, n + 80)}\nWANT ${want.slice(n, n + 80)}`);
  }
  for (const block of blocks) {
    if (block.t === "math") {
      katex.renderToString(block.s, { displayMode: true, throwOnError: true });
    }
  }
  const walk = (nodes: { t: string; s?: unknown }[]) => {
    for (const node of nodes) {
      if (node.t === "math" && typeof node.s === "string") {
        katex.renderToString(node.s, { displayMode: false, throwOnError: true });
      } else if (Array.isArray(node.s)) walk(node.s as { t: string; s?: unknown }[]);
    }
  };
  for (const block of blocks) {
    if (block.t === "h" || block.t === "p") walk(block.s);
    if (block.t === "ul") block.items.forEach(walk);
    if (block.t === "quote") block.paras.forEach(walk);
    if (block.t === "table") {
      block.head.forEach((row) => row.forEach(walk));
      block.body.forEach((row) => row.forEach(walk));
    }
  }
}

test("salon prose keeps every manuscript character and every formula", () => {
  check("SALON-006-how-to-derive-tf-n.md");
  check("SALON-007-puzzle-tree.md");
  const tree = read("SALON-007-puzzle-tree.md");
  const caption = "*圖：AB 樹（2026-12-31，第四批 301–349）。紅＝反例，橙＝部分成立，綠＝雙審且 Lean 通過。*";
  assert.equal(tree.includes(caption), true);
  const blocks = parseSalon(tree);
  assert.equal(blocks.some((b) => b.t === "p" && b.raw.trim() === caption), true);
});
