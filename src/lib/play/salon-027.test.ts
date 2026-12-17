import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-027-v1.1.md", import.meta.url);
const older = new URL("../../../docs/salon/SALON-027-v1.0.md", import.meta.url);

test("SALON-027 v1.1 keeps the three corrections and leaves v1.0", () => {
  const paper = readFileSync(piece);
  const v10 = readFileSync(older);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "1c37a29202265003879d2ccaaae3c5833084fe814f78ad8b0ba9555dd9b3298e");
  assert.equal(paper.length, 5185);
  assert.equal(createHash("sha256").update(v10).digest("hex"), "f738751cfd0fa7a4e1308dab2b187e15d5734ae3f7374b7e70a438828f1fb4d2");
  assert.equal(v10.length, 4952);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# 那封没被拆开的信\n"), true);
  assert.equal(text.endsWith("终端公式（TF）OPEN\n"), true);
  assert.equal(text.includes("对方礼貌地推了回来，并说明了他婉拒审阅的原则。"), true);
  assert.equal(text.includes("我们尊重他的选择，也不对他的立场作进一步推测。"), true);
  assert.equal(text.includes("Lean 本身允许带占位符（sorry）的证明编译，只会给出警告；所以我们的验收标准更严：证明必须通过 Lean 核心（kernel）检查，不留任何 sorry，并公开最终定理所依赖的公理清单，让任何人都能重现核验。"), true);
  assert.equal(text.includes("对方没有打开，礼貌地推了回来。"), false);
  assert.equal(text.includes("我们不知道他为什么婉拒，也不打算去猜。"), false);
  assert.equal(text.includes("不许留下占位符（sorry）；要么编译通过，要么报错。"), false);
  assert.equal(text.includes("发生学谬误（genetic fallacy）"), true);
  assert.equal(text.includes("请勿再建议“找人验证”"), true);
  assert.equal(text.includes("首创"), false);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(text.includes("SOLVED"), false);
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-027"), false);
  assert.equal(ledger.includes("the-unopened-letter"), false);
});
