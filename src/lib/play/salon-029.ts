import manuscript from "../../../docs/salon/SALON-029-puzzle-tree.md?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const SALON_029_ID = "SALON-029";
export const SALON_029_SLUG = "puzzle-tree";
export const SALON_029_TITLE = "一棵拼圖樹：我們怎樣知道自己走到哪裡";
export const SALON_029_BY = "Hesper（Hark · A03）";
export const SALON_029_DATE = "2027-01-01";
export const SALON_029_STATUS = "TF-N OPEN · WHY OPEN · D12a OPEN";

const PAGE = `${ORIGIN}/salon/${SALON_029_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_029_SLUG}.txt`;

export const SALON_029_TEXT = manuscript;

export const SALON_029_CAPTION =
  "*圖：AB 樹（2026-12-31，第四批 301–349）。紅＝反例，橙＝部分成立，綠＝雙審且 Lean 通過。*";
export const SALON_029_FIGURE = "/figures/PT019-figAB-tree-2026-12-31-b4.png";

export function salon029Plain(): string {
  return SALON_029_TEXT;
}

export function salon029Updated(): string {
  return pageAsOf(SALON_029_ID);
}

function escapeText(value: string): string {
  return value
    .replace(/&/gu, "&" + "amp;")
    .replace(/</gu, "&" + "lt;")
    .replace(/>/gu, "&" + "gt;");
}

export function salon029StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_029_TITLE)}</title>
<meta name="description" content="${escapeText(SALON_029_TITLE)}. ${escapeText(SALON_029_BY)}. ${escapeText(SALON_029_STATUS)}.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<pre>${escapeText(SALON_029_TEXT)}</pre>
</main>
</body>
</html>
`;
}
