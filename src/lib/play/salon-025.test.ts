import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-025-v1.2.md", import.meta.url);
const older = new URL("../../../docs/salon/SALON-024-v0.1.md", import.meta.url);

test("SALON-025 keeps the film panorama and leaves the ledger", () => {
  const paper = readFileSync(piece);
  assert.equal(createHash("sha256").update(paper).digest("hex"), '8aab52f0224bb00fc8fdc5954acdfb78cd64f82d8d37fad1cca1f8c899808b8e');
  assert.equal(paper.length, 15645);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# 時間鍛爐是怎麼燒起來的\n"), true);
  assert.equal(text.endsWith("R003a OPEN · 終端公式（TF）OPEN · 關網（WEB OFF）· 不上墻、不改台賬\n"), true);
  assert.equal(text.includes("公開日期：2026-12-06\u3000網上紀錄：https://play.civilisationfield.com/salon/how-the-forge-was-lit"), true);
  assert.equal(text.includes("＿＿＿"), false);
  assert.equal(text.includes("我們不稱首創"), true);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(text.includes("Drafted by Hesper, Touch up by Opus, Idea by Tuzi"), true);
  assert.equal(text.includes("作者：Chin Sook Ling"), false);
  assert.equal(createHash("sha256").update(readFileSync(older)).digest("hex"), "8ef5338b26a517158751b359cb1a9451fd9b233d305f9fbe6bc1ce3cb236e1ab");
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-025"), false);
  assert.equal(ledger.includes("how-the-forge-was-lit"), false);
});
