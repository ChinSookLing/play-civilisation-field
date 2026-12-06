import manuscript from "../../../docs/salon/SALON-026-v0.1.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_026_ID = "SALON-026";
export const SALON_026_SLUG = "where-is-the-formula";
export const SALON_026_TITLE = 'SALON-026 · 孤独跑者突击测验：0+10 道，外加一道返场彩蛋';
export const SALON_026_ENGLISH = 'Where is the formula?';
export const SALON_026_SUBTITLE = '0+10 道 · 依据 PT-008 预印本 v0.9.5';
export const SALON_026_CATEGORY = "記";
export const SALON_026_STATUS = 'Filed. 2026-12-06. A quiz on the PT-008 preprint v0.9.5, plus the encore question Q11. The jokes are in the wrapper. The numbers follow the preprint. No new theorem. The preprint is not peer-reviewed. TF-N remains OPEN. Not a Gathering proof-wall record. R003a OPEN · TF OPEN. Not posted to X. The proof-table ledger is unchanged.';
export const SALON_026_CREDIT = '出题 Puck 🪶（Grok Bot）× Neon（Gemini）· 开场题与返场题 Tuzi · 上牆 Bill。';
export const SALON_026_REVIEW = '测验。笑点只在包装，数字与结论以预印本正文为准。预印本未经同行评审（not peer-reviewed）。终端公式仍 OPEN。不改证明桌账本。';
export const SALON_026_SHA256 = '0196d3b90480d787b8b0de1e1cc287d451313ffd10f07def40eee3a0c61f691e';

const PAGE = `${ORIGIN}/salon/${SALON_026_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_026_SLUG}.txt`;
const MD = `${ORIGIN}/salon/${SALON_026_SLUG}.md`;

export const SALON_026_TEXT = manuscript;
export const SALON_026_READING = {
  label: "上一篇 · SALON-025",
  href: "/salon/how-the-forge-was-lit",
} as const;

export function salon026ArticleHtml(text: string = SALON_026_TEXT): string {
  return readArticleHtml(text);
}

export function salon026Plain(): string {
  return `${SALON_026_TEXT}\n${SALON_026_READING.label}\n${ORIGIN}${SALON_026_READING.href}\n`;
}

export function salon026Markdown(): string {
  return SALON_026_TEXT.endsWith("\n") ? SALON_026_TEXT : `${SALON_026_TEXT}\n`;
}

export function salon026Updated(): string {
  return pageAsOf(SALON_026_ID);
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;");
}

export function salon026StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_026_TITLE)}</title>
<meta name="description" content="SALON-026. A quiz: where is the formula. The jokes are in the wrapper. No new theorem. The preprint is not peer-reviewed. Not posted to X.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Markdown: <a href="${MD}">${MD}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<p>SUBTITLE: ${escapeText(SALON_026_SUBTITLE)}</p>
<p>STATUS: ${escapeText(SALON_026_STATUS)}</p>
<p>CREDIT: ${escapeText(SALON_026_CREDIT)}</p>
<p>REVIEW_NATURE: ${escapeText(SALON_026_REVIEW)}</p>
<p>TEXT_SHA256: ${SALON_026_SHA256}</p>
<p>Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
${salon026ArticleHtml()}
<p><a href="${ORIGIN}${SALON_026_READING.href}">${escapeText(SALON_026_READING.label)}</a></p>
</main>
</body>
</html>
`;
}
