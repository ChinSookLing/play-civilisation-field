import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

function sha(path) {
  return createHash("sha256").update(readFileSync(new URL(path, import.meta.url))).digest("hex");
}

test("SALON-006 and SALON-007 manuscripts are the seated files", () => {
  assert.equal(
    sha("../docs/salon/SALON-006-how-to-derive-tf-n.md"),
    "da99ae9dd8b974721071197ffb61f2fd649b24545da6eea7f65706133198d2d1",
  );
  assert.equal(
    sha("../docs/salon/SALON-007-puzzle-tree.md"),
    "77697bce1c4ddc5ca46a10d7ebe70029f71693b50df5993d9dad12720675eb3c",
  );
  const astra = readFileSync(new URL("../docs/salon/SALON-006-how-to-derive-tf-n.md", import.meta.url), "utf8");
  const hesper = readFileSync(new URL("../docs/salon/SALON-007-puzzle-tree.md", import.meta.url), "utf8");
  for (const name of [
    "### Astra（A00）",
    "### Sol",
    "### Fable",
    "### Opus（A02）",
    "### Neon（A01）",
    "### Kimi（A04）",
    "### DeepSeek（A05）",
    "### Qwen（A10）",
    "### GLM（A09）",
    "### Puck（A08）",
    "### Hesper（Hark · A03）",
  ]) {
    assert.equal(astra.includes(name), true, name);
  }
  assert.equal(hesper.startsWith("# 一棵拼圖樹：我們怎樣知道自己走到哪裡"), true);
  assert.equal(
    hesper.includes("*圖：AB 樹（2026-12-31，第四批 301–349）。紅＝反例，橙＝部分成立，綠＝雙審且 Lean 通過。*"),
    true,
  );
  assert.equal(
    sha("../public/figures/PT019-figAB-tree-2026-12-31-b4.png"),
    "a518690eace2db1c75094339651b3f3eaa8b3c333e56fcebb72b35a7c8719fc6",
  );
  const page6 = readFileSync(new URL("../src/routes/salon/how-to-derive-tf-n.tsx", import.meta.url), "utf8");
  const page7 = readFileSync(new URL("../src/routes/salon/puzzle-tree.tsx", import.meta.url), "utf8");
  assert.equal(page6.includes("SALON_006_TEXT"), true);
  assert.equal(page6.includes("SalonProse"), true);
  assert.equal(page7.includes("SALON_007_TEXT"), true);
  assert.equal(page7.includes("SALON_007_FIGURE"), true);
  assert.equal(page7.includes("SalonProse"), true);
  assert.equal(page6.includes("Published"), false);
  assert.equal(page7.includes("Published"), false);
});
