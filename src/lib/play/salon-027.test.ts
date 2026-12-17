import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-027-v0.1.md", import.meta.url);

test("SALON-027 keeps the supplied letter and leaves the ledger", () => {
  const paper = readFileSync(piece);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "f738751cfd0fa7a4e1308dab2b187e15d5734ae3f7374b7e70a438828f1fb4d2");
  assert.equal(paper.length, 4952);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# 那封没被拆开的信\n"), true);
  assert.equal(text.endsWith("终端公式（TF）OPEN\n"), true);
  assert.equal(text.includes("**——从一次婉拒，谈证明该由什么来裁判**"), true);
  assert.equal(text.includes("发生学谬误（genetic fallacy）"), true);
  assert.equal(text.includes("占位符（sorry）"), true);
  assert.equal(text.includes("请勿再建议“找人验证”"), true);
  assert.equal(text.includes("最终证明一律以 LEAN 完成。"), true);
  assert.equal(text.includes("我们专注 TF-N——它比原猜想更高一层。"), true);
  assert.equal(text.includes("首创"), false);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(text.includes("SOLVED"), false);
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-027"), false);
  assert.equal(ledger.includes("the-unopened-letter"), false);
});
