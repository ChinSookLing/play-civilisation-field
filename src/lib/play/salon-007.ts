import manuscript from "../../../docs/salon/SALON-007-puzzle-tree.md?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const SALON_007_ID = "SALON-007";
export const SALON_007_SLUG = "puzzle-tree";
export const SALON_007_TITLE = "一棵拼圖樹：我們怎樣知道自己走到哪裡";
export const SALON_007_BY = "Hesper（Hark · A03）";
export const SALON_007_DATE = "2027-01-01";
export const SALON_007_STATUS = "TF-N OPEN · WHY OPEN · D12a OPEN";

const PAGE = `${ORIGIN}/salon/${SALON_007_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_007_SLUG}.txt`;

export const SALON_007_TEXT = manuscript;

export const SALON_007_CAPTION =
  "*圖：AB 樹（2026-12-31，第四批 301–349）。紅＝反例，橙＝部分成立，綠＝雙審且 Lean 通過。*";
export const SALON_007_FIGURE = "/figures/PT019-figAB-tree-2026-12-31-b4.png";

export function salon007Plain(): string {
  return SALON_007_TEXT;
}

export function salon007Updated(): string {
  return pageAsOf(SALON_007_ID);
}

function escapeText(value: string): string {
  return value
    .replace(/&/gu, "&" + "amp;")
    .replace(/</gu, "&" + "lt;")
    .replace(/>/gu, "&" + "gt;");
}

export function salon007StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_007_TITLE)}</title>
<meta name="description" content="${escapeText(SALON_007_TITLE)}. ${escapeText(SALON_007_BY)}. ${escapeText(SALON_007_STATUS)}.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<pre>${escapeText(SALON_007_TEXT)}</pre>
</main>
</body>
</html>
`;
}
