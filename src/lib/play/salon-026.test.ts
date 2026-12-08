import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const piece = new URL("../../../docs/salon/SALON-026-v0.1.md", import.meta.url);
const older = new URL("../../../docs/salon/SALON-025-v1.2.md", import.meta.url);

test("SALON-026 keeps the supplied quiz and leaves the ledger", () => {
  const paper = readFileSync(piece);
  assert.equal(createHash("sha256").update(paper).digest("hex"), "5c3bb538db2f0b5e6ade7b54d5b73ae80cf215f22630cfed59c8dfeefbf69420");
  assert.equal(paper.length, 15446);
  const text = paper.toString("utf8");
  assert.equal(text.startsWith("# 孤独跑者问答室：外行人问，内行人问\n"), true);
  assert.equal(text.includes("**外11.**"), true);
  assert.equal(text.includes("**外12.**"), true);
  assert.equal(text.includes("**内8.**"), true);
  assert.equal(text.endsWith("https://play.civilisationfield.com/salon/how-the-forge-was-lit\n"), true);
  assert.equal(text.includes("TF SOLVED"), false);
  assert.equal(text.includes("not peer-reviewed"), true);
  assert.equal(createHash("sha256").update(readFileSync(older)).digest("hex"), "c0a2125a89559c2110f984991f703f0b85de1d320b81d15a2e02af7010347cc9");
  const ledger = readFileSync(ledgerPath, "utf8");
  assert.equal(ledger.includes("SALON-026"), false);
  assert.equal(ledger.includes("where-is-the-formula"), false);
});
