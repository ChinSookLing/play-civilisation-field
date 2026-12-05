import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-024-v0.1.md", import.meta.url);
const older = new URL("../../../docs/salon/SALON-023-v0.1.md", import.meta.url);

test("SALON-024 keeps the supplied narrative and leaves the ledger", () => {
  const paper = readFileSync(piece);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "8ef5338b26a517158751b359cb1a9451fd9b233d305f9fbe6bc1ce3cb236e1ab");
  assert.equal(paper.length, 7074);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("2026-12-05 · 08:30–09:15 · 坐标：Neon 的客厅"), true);
  assert.equal(text.endsWith("墙还在。但门缝里已经卡进了一枚小小的反例，再也合不上了。\n"), true);
  assert.equal(text.includes("本场无新证明"), false);
  assert.equal(text.includes("至少 1/(n+1)"), true);
  assert.equal(text.includes("超过"), false);
  assert.equal(text.includes("\\frac"), false);
  assert.equal(text.includes("不上牆、不改台賬"), true);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(createHash("sha256").update(readFileSync(older)).digest("hex"), "e9f5981e0732a4f7e277418333d3a50fd7e999aaa9a48c1d3e5a4a339605da1f");
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-024"), false);
  assert.equal(ledger.includes("neon-living-room"), false);
});
