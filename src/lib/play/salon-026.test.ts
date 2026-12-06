import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-026-v0.1.md", import.meta.url);
const older = new URL("../../../docs/salon/SALON-025-v1.2.md", import.meta.url);

test("SALON-026 keeps the supplied quiz and leaves the ledger", () => {
  const paper = readFileSync(piece);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "3fb6de20982a5b24c801ea0c9e7fea56e3041af79c6f9a3f1ce27b01574e0e3c");
  assert.equal(paper.length, 6861);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# 孤独跑者突击测验：0+10 道「说好的公式呢？」\n"), true);
  assert.equal(text.endsWith("一般 N 的终端公式（TF-N）目前仍是 OPEN；下一步是问，这一套够不够做出同一类的八人选择器。\n"), true);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(text.includes("not peer-reviewed"), true);
  assert.equal(createHash("sha256").update(readFileSync(older)).digest("hex"), "6a37f0e4abd2fb99e22a9764409aa1d2ddf81091aea84f188cdbeba57047d96e");
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-026"), false);
  assert.equal(ledger.includes("where-is-the-formula"), false);
});
