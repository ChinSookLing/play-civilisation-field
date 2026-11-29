import manuscript from "../../../docs/salon/SALON-022-v0.1.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_022_ID = "SALON-022";
export const SALON_022_SLUG = "eight-runners-k5";
export const SALON_022_TITLE = "SALON-022 · 八跑者（T8）與倔犟的 K=5";
export const SALON_022_ENGLISH = "Eight Runners (T8) and the Stubborn K=5";
export const SALON_022_SUBTITLE = "八跑者 · 整數模型專案內結案（CLOSED）";
export const SALON_022_CATEGORY = "記";
export const SALON_022_STATUS = "Filed. 2026-11-29. T8 integer model closed inside the project, conditional on C48 and T2–T7. Not posted to X. The proof-table ledger is unchanged.";
export const SALON_022_CREDIT = "初稿 GPT · 數字核對 Hesper · 統籌 Tuzi · 上牆 Bill。";
export const SALON_022_REVIEW = "敘事改編（dramatised narrative）。戰場對講機對白為戲劇化重構，並非逐字紀錄。數學數據與貢獻取自本輪工作紀錄。未經外部同行評審（not externally peer-reviewed）。";
export const SALON_022_SHA256 = "d290afc3d7ee54ad72f1e21ed6dc29829389bd6a9373043886cc56b2e8019f06";

const PAGE = `${ORIGIN}/salon/${SALON_022_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_022_SLUG}.txt`;
const MD = `${ORIGIN}/salon/${SALON_022_SLUG}.md`;

export const SALON_022_TEXT = manuscript;
export const SALON_022_READING = {
  label: "上一篇 · SALON-021",
  href: "/salon/only-one-on-the-line",
} as const;

export function salon022Body(text: string = SALON_022_TEXT): string {
  return text.includes("\n---\n") ? text.split("\n---\n").slice(1).join("\n---\n") : text;
}

export function salon022ArticleHtml(text: string = SALON_022_TEXT): string {
  return readArticleHtml(salon022Body(text));
}

export function salon022Plain(): string {
  return `${SALON_022_TEXT}\n${SALON_022_READING.label}\n${ORIGIN}${SALON_022_READING.href}\n`;
}

export function salon022Markdown(): string {
  return SALON_022_TEXT.endsWith("\n") ? SALON_022_TEXT : `${SALON_022_TEXT}\n`;
}

export function salon022Updated(): string {
  return pageAsOf(SALON_022_ID);
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;");
}

export function salon022StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_022_TITLE)}</title>
<meta name="description" content="SALON-022. Eight runners, the stubborn K=5, and the project close of the integer model. Not externally peer-reviewed. Not posted to X.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Markdown: <a href="${MD}">${MD}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<p>SUBTITLE: ${escapeText(SALON_022_SUBTITLE)}</p>
<p>STATUS: ${escapeText(SALON_022_STATUS)}</p>
<p>CREDIT: ${escapeText(SALON_022_CREDIT)}</p>
<p>REVIEW_NATURE: ${escapeText(SALON_022_REVIEW)}</p>
<p>TEXT_SHA256: ${SALON_022_SHA256}</p>
<p>Not posted to X. The proof-table ledger is unchanged.</p>
${salon022ArticleHtml()}
<p><a href="${ORIGIN}${SALON_022_READING.href}">${escapeText(SALON_022_READING.label)}</a></p>
</main>
</body>
</html>
`;
}
