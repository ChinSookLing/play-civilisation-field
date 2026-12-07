import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { readArticleHtml } from "./read-html.ts";

const gathering = new URL("../../../docs/gathering/PT008-Gathering-v1.0.md", import.meta.url);
const summary = new URL("../../../docs/gathering/PT008-GeoGarden-Review-Summary.md", import.meta.url);
const cases = new URL("../../../docs/gathering/PT008-GeoGarden-Demo-Cases.json", import.meta.url);
const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);

test("PT-008 v1.0 public files stay sealed and leave the ledger", () => {
  const paper = readFileSync(gathering);
  const note = readFileSync(summary);
  const demo = readFileSync(cases);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "99b234d9c9256b9473e5fddee97d8a4f1a0e4f9e03ad28f88d433b7cd17c109e");
  assert.equal(createHash("sha256").update(note).digest("hex"), "230dc930c9afb0de80f049a83d92dc7f6db10824caf5018470604c935f4db150");
  assert.equal(createHash("sha256").update(demo).digest("hex"), "220d9470a37912024db87f7f0450e3ad1940d17569a6392bc98b1e3ee5df950d");
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# PT-008 Gathering · AI 審讀紀錄與作者回覆\n"), true);
  assert.equal(text.includes("歡迎人類同行以 v1.0 的節號、行號與制品雜湊提出具體問題。"), true);
  const html = readArticleHtml(text);
  assert.equal(html.includes("katex"), true);
  assert.equal(html.includes("font-mono\">$"), false);
  assert.equal(html.includes("審讀與裁定沿革"), true);
  const noteHtml = readArticleHtml(note.toString("utf8"));
  assert.equal(noteHtml.includes("katex"), true);
  assert.equal(noteHtml.includes("font-mono\">$"), false);
  assert.equal(note.toString("utf8").includes("TF-N"), true);
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("99b234d9"), false);
  assert.equal(ledger.includes("proof-table-008/review"), false);
});
