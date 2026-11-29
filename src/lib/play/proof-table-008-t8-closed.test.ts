import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const ledgerPath = new URL("./proof-table-008.ts", import.meta.url);
const oldT8 = new URL("../../../docs/gathering/PT008-T8-v0.7.md", import.meta.url);
const closed = new URL("../../../docs/gathering/PT008-T8-closed.md", import.meta.url);
const salon = new URL("../../../docs/salon/SALON-022-v0.1.md", import.meta.url);
const pub = new URL("../../../public/gathering/proof-table-008/t8-closed/", import.meta.url);

test("T8 closed record and SALON-022 leave the old T8 page", () => {
  const oldBytes = readFileSync(oldT8);
  assert.equal(createHash("sha256").update(oldBytes).digest("hex").length, 64);
  assert.equal(oldBytes.toString("utf8").includes("t8-closed"), false);
  assert.equal(createHash("sha256").update(readFileSync(closed)).digest("hex"), "ff0d392abc2eef0ea50204f121a42054b7eb9093e6e62fd7fdf1ee74ace2abe9");
  const text = readFileSync(closed, "utf8");
  assert.equal(text.includes("((1,2,3,4,5,6,7))"), true);
  assert.equal(text.includes("PT008-T8-global-CLOSED.zip"), true);
  assert.equal(text.includes("PT008-T8-Kimi-independent-review.md"), true);
  assert.equal(text.includes("PT008-TF-R003a-K5G-rev.zip"), true);
  const files = {
    "PT008-T8-global-CLOSED.zip": ["d972f810a5db1c98182cfe4bfadd80b533de57ce57f2c311b453fe220330805b", 10728],
    "PT008-TF-R003a-K5G-rev.zip": ["903acb0c2a82b687e964d377caf466fa2f6335710dc5634151747237adb570c0", 9147],
    "PT008-T8-Kimi-independent-review.md": ["9c954fd58720ba0730a3c0fe6a6da7b1cc870faaeb4f248b81e9a49eb5683cd6", 12226],
  } as const;
  for (const [name, [hash, size]] of Object.entries(files)) {
    const bytes = readFileSync(new URL(name, pub));
    assert.equal(bytes.length, size);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), hash);
  }
  const piece = readFileSync(salon, "utf8");
  assert.equal(createHash("sha256").update(readFileSync(salon)).digest("hex"), "d290afc3d7ee54ad72f1e21ed6dc29829389bd6a9373043886cc56b2e8019f06");
  assert.equal(piece.includes("戲劇化重構"), true);
  assert.equal(piece.includes("初稿 GPT · 數字核對 Hesper · 統籌 Tuzi · 上牆 Bill。"), true);
  assert.equal(piece.includes("倔犟"), true);
  assert.equal(readFileSync(ledgerPath, "utf8").includes("PT008-T8-CLOSED"), false);
  assert.equal(readFileSync(ledgerPath, "utf8").includes("SALON-022"), false);
});
