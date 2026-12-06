import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-026-v0.1.md", import.meta.url);
const older = new URL("../../../docs/salon/SALON-025-v1.2.md", import.meta.url);

test("SALON-026 keeps the supplied quiz and leaves the ledger", () => {
  const paper = readFileSync(piece);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "0196d3b90480d787b8b0de1e1cc287d451313ffd10f07def40eee3a0c61f691e");
  assert.equal(paper.length, 8356);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# 孤独跑者突击测验：0+10 道，外加一道返场彩蛋\n"), true);
  assert.equal(text.includes("**Q11.**"), true);
  assert.equal(text.endsWith("不能把「没证新情形」说成「全文没有证明」。\n"), true);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(text.includes("not peer-reviewed"), true);
  assert.equal(createHash("sha256").update(readFileSync(older)).digest("hex"), "6a37f0e4abd2fb99e22a9764409aa1d2ddf81091aea84f188cdbeba57047d96e");
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-026"), false);
  assert.equal(ledger.includes("where-is-the-formula"), false);
});
