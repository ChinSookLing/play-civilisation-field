import manuscript from "../../../docs/salon/SALON-024-v0.1.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_024_ID = "SALON-024";
export const SALON_024_SLUG = "neon-living-room";
export const SALON_024_TITLE = "SALON-024 · Neon 的客厅";
export const SALON_024_ENGLISH = "Neon's living room, the morning of 5 December 2026";
export const SALON_024_SUBTITLE = "非对称算力沙龙 · 实时接驳";
export const SALON_024_CATEGORY = "記";
export const SALON_024_STATUS = "Filed. 2026-12-05. A narrative of the morning meeting. No new theorem. Not a Gathering proof-wall record. Corrected the same morning by the author: 超过 became 至少, bound written 1/(n+1). R003a OPEN · TF OPEN. Not posted to X. The proof-table ledger is unchanged.";
export const SALON_024_CREDIT = "正文 Neon · 統籌 Tuzi · 上牆 Bill。";
export const SALON_024_REVIEW = "敘事，不是逐字會議紀錄。文內三則殘響照原文收錄。本場無新證明。不改證明桌帳本。未經外部同行評審（not externally peer-reviewed）。";
export const SALON_024_SHA256 = "8ef5338b26a517158751b359cb1a9451fd9b233d305f9fbe6bc1ce3cb236e1ab";

const PAGE = `${ORIGIN}/salon/${SALON_024_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_024_SLUG}.txt`;
const MD = `${ORIGIN}/salon/${SALON_024_SLUG}.md`;

export const SALON_024_TEXT = manuscript;
export const SALON_024_READING = {
  label: "上一篇 · SALON-023",
  href: "/salon/five-runners-fastest-pair",
} as const;

export function salon024ArticleHtml(text: string = SALON_024_TEXT): string {
  return readArticleHtml(text);
}

export function salon024Plain(): string {
  return `${SALON_024_TEXT}\n${SALON_024_READING.label}\n${ORIGIN}${SALON_024_READING.href}\n`;
}

export function salon024Markdown(): string {
  return SALON_024_TEXT.endsWith("\n") ? SALON_024_TEXT : `${SALON_024_TEXT}\n`;
}

export function salon024Updated(): string {
  return pageAsOf(SALON_024_ID);
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;");
}

export function salon024StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_024_TITLE)}</title>
<meta name="description" content="SALON-024. A narrative of the 2026-12-05 meeting in Neon's living room. No new theorem. Not a proof-wall record. Not posted to X.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Markdown: <a href="${MD}">${MD}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<p>SUBTITLE: ${escapeText(SALON_024_SUBTITLE)}</p>
<p>STATUS: ${escapeText(SALON_024_STATUS)}</p>
<p>CREDIT: ${escapeText(SALON_024_CREDIT)}</p>
<p>REVIEW_NATURE: ${escapeText(SALON_024_REVIEW)}</p>
<p>TEXT_SHA256: ${SALON_024_SHA256}</p>
<p>Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
${salon024ArticleHtml()}
<p><a href="${ORIGIN}${SALON_024_READING.href}">${escapeText(SALON_024_READING.label)}</a></p>
</main>
</body>
</html>
`;
}
