import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { adaptTf5Delimiters, readTf5ArticleHtml } from "./proof-table-008-tf5-read.ts";
import { readArticleHtml } from "./read-html.ts";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const gathering = new URL("../../../docs/gathering/PT008-TF5-Gathering.md", import.meta.url);
const salon = new URL("../../../docs/salon/SALON-023-v0.1.md", import.meta.url);
const closed = new URL("../../../docs/gathering/PT008-T8-closed.md", import.meta.url);

test("TF5 and SALON-023 keep the manuscript bytes and leave the ledger", () => {
  const paper = readFileSync(gathering);
  const piece = readFileSync(salon);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "e5a7c820dc26b73a8845ee05671269e71572b9d489edbd360bd8c1a08efdfb7b");
  assert.equal(paper.length, 31017);
  assert.equal(createHash("sha256").update(piece).digest("hex"), "e9f5981e0732a4f7e277418333d3a50fd7e999aaa9a48c1d3e5a4a339605da1f");
  assert.equal(piece.length, 3162);
  const text = paper.toString("utf8");
  const story = piece.toString("utf8");
  assert.equal(text.endsWith("R003a OPEN · TF OPEN\n"), true);
  assert.equal(text.includes("integer certificates"), true);
  assert.equal(text.includes("Supplementary remark on conditional Fourier readout"), true);
  assert.equal(text.includes("**Conditional remark.**"), true);
  assert.equal(text.includes("exact readout"), false);
  assert.equal(text.includes("Theorem 3"), false);
  assert.equal(story.includes("R003a OPEN · TF OPEN"), true);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(story.includes("TF SOLVED"), false);
  assert.equal(text.includes("TF-6, TF-7 and TF-N remain open."), true);
  assert.equal(createHash("sha256").update(readFileSync(closed)).digest("hex"), "ff0d392abc2eef0ea50204f121a42054b7eb9093e6e62fd7fdf1ee74ace2abe9");
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("PT008-TF5"), false);
  assert.equal(ledger.includes("SALON-023"), false);
  assert.equal(ledger.includes("tf5"), false);
});

test("the TF5 reader renders the new delimiters and does not change a T6-style page", () => {
  const sample = [
    "Outside \\(a+b\\).",
    "",
    "~~~text",
    "keep \\(a+b\\)",
    "~~~",
    "",
    "\\[",
    "x+y",
    "\\]",
    "",
    "| a | b |",
    "|---|---|",
    "| \\(1\\) | \\(2\\) |",
  ].join("\n");
  const html = readTf5ArticleHtml(sample);
  assert.equal(html.includes("Outside \\(a+b\\)"), false);
  assert.equal(html.includes("keep \\(a+b\\)"), true);
  assert.equal(html.includes("katex"), true);
  assert.equal(html.includes("<td>"), true);
  const old = readArticleHtml("A $$x$$\n\n```\nkeep\n```\n");
  assert.equal(old.includes("keep"), true);
  assert.equal(old.includes("katex"), true);
  const paper = readFileSync(gathering, "utf8");
  const adapted = adaptTf5Delimiters(paper);
  assert.equal(adapted.includes("\\["), false);
  assert.equal(adapted.includes("\\("), false);
  assert.equal(adapted.includes("~~~"), false);
  const rendered = readTf5ArticleHtml(paper);
  assert.equal(rendered.includes("The eight exceptions"), true);
  assert.equal(rendered.includes("from fractions import Fraction"), true);
  assert.equal(rendered.includes("<pre>"), true);
  assert.equal(rendered.includes("katex"), true);
  const story = readArticleHtml(readFileSync(salon, "utf8"));
  assert.equal(story.includes("八個調皮鬼"), true);
  assert.equal(story.includes("R003a OPEN · TF OPEN"), true);
});
