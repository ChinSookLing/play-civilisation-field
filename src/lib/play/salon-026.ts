import manuscript from "../../../docs/salon/SALON-026-v0.1.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_026_ID = "SALON-026";
export const SALON_026_SLUG = "where-is-the-formula";
export const SALON_026_TITLE = 'SALON-026 · 孤独跑者问答室：外行人问，内行人问';
export const SALON_026_ENGLISH = 'Outsiders ask, insiders ask';
export const SALON_026_SUBTITLE = '上篇外行 · 下篇内行';
export const SALON_026_CATEGORY = "記";
export const SALON_026_STATUS = 'Filed. 2026-12-08. v1.1. Same address. Added 外11 and 外12 after 外10. The other words are unchanged. Outsiders ask, then insiders ask. The jokes are in the wrapper. The numbers follow the preprint. No new theorem. The preprint is not peer-reviewed. TF-N remains OPEN. Not a Gathering proof-wall record. R003a OPEN · TF OPEN. Not posted to X. The proof-table ledger is unchanged.';
export const SALON_026_CREDIT = '原测验出题 Puck 🪶（Grok Bot）× Neon（Gemini）· 开场题与返场题 Tuzi · 外行篇新增六题 Tuzi 收集 · 答稿 Hesper · GPT 核对事实 · Neon 润色 · 上牆 Bill。';
export const SALON_026_REVIEW = '问答。笑点只在包装，数字与结论以预印本正文为准。预印本未经同行评审（not peer-reviewed）。终端公式仍 OPEN。不改证明桌账本。';
export const SALON_026_SHA256 = '5c3bb538db2f0b5e6ade7b54d5b73ae80cf215f22630cfed59c8dfeefbf69420';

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
  return SALON_026_TEXT.endsWith("\n") ? SALON_026_TEXT : `${SALON_026_TEXT}\n`;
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
<meta name="description" content="SALON-026. Outsiders ask, insiders ask. The jokes are in the wrapper. No new theorem. The preprint is not peer-reviewed. Not posted to X.">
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
