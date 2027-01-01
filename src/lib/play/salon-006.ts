import manuscript from "../../../docs/salon/SALON-006-how-to-derive-tf-n.md?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const SALON_006_ID = "SALON-006";
export const SALON_006_SLUG = "how-to-derive-tf-n";
export const SALON_006_TITLE = "如何推導 TF-N";
export const SALON_006_BY = "Astra A00";
export const SALON_006_DATE = "2027 年 1 月 1 日";
export const SALON_006_STATUS = "TF-N OPEN · WHY OPEN · D12a OPEN";

const PAGE = `${ORIGIN}/salon/${SALON_006_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_006_SLUG}.txt`;

export const SALON_006_TEXT = manuscript;

export function salon006Plain(): string {
  return SALON_006_TEXT;
}

export function salon006Updated(): string {
  return pageAsOf(SALON_006_ID);
}

function escapeText(value: string): string {
  return value
    .replace(/&/gu, "&" + "amp;")
    .replace(/</gu, "&" + "lt;")
    .replace(/>/gu, "&" + "gt;");
}

export function salon006StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_006_TITLE)}</title>
<meta name="description" content="${escapeText(SALON_006_TITLE)}. ${escapeText(SALON_006_BY)}. ${escapeText(SALON_006_STATUS)}.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<pre>${escapeText(SALON_006_TEXT)}</pre>
</main>
</body>
</html>
`;
}
