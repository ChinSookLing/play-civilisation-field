import manuscript from "../../../docs/salon/SALON-027-v1.1.md?raw";
import v10 from "../../../docs/salon/SALON-027-v1.0.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_027_ID = "SALON-027";
export const SALON_027_SLUG = "the-unopened-letter";
export const SALON_027_TITLE = "SALON-027 · 那封没被拆开的信";
export const SALON_027_ENGLISH = "The letter that was never opened";
export const SALON_027_SUBTITLE = "从一次婉拒，谈证明该由什么来裁判";
export const SALON_027_CATEGORY = "記";
export const SALON_027_STATUS =
  "Filed. 2026-12-17. v1.1（2026-12-17）修正两处事实表述，v1.0 保留可查。 Narrative. No new theorem. Not a proof. The piece keeps 终端公式（TF）OPEN. Not a Gathering proof-wall record. Not externally peer-reviewed. R003a OPEN · TF OPEN. Not posted to X. The proof-table ledger is unchanged.";
export const SALON_027_CREDIT = "Drafted by Neon, Touch Up by Opus, Review by Hesper, Idea by Tuzi";
export const SALON_027_REVIEW =
  "敘事，不是證明。文末標着终端公式（TF）OPEN。不把文內立場寫成證明桌裁定。不改證明桌帳本。未經外部同行評審（not externally peer-reviewed）。";
export const SALON_027_VERSION = "v1.1（2026-12-17）修正两处事实表述，v1.0 保留可查。";
export const SALON_027_SHA256 = "1c37a29202265003879d2ccaaae3c5833084fe814f78ad8b0ba9555dd9b3298e";
export const SALON_027_V10_SHA256 = "f738751cfd0fa7a4e1308dab2b187e15d5734ae3f7374b7e70a438828f1fb4d2";
export const SALON_027_SHA_NOTE =
  "v1.1（2026-12-17）修正两处事实表述。三句：婉拒的经过、不再猜测其立场、Lean 的 sorry 与验收标准。其余一字未改。旧 TEXT_SHA256 f738751cfd0fa7a4e1308dab2b187e15d5734ae3f7374b7e70a438828f1fb4d2 → 新 TEXT_SHA256 1c37a29202265003879d2ccaaae3c5833084fe814f78ad8b0ba9555dd9b3298e。";

const PAGE = `${ORIGIN}/salon/${SALON_027_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_027_SLUG}.txt`;
const MD = `${ORIGIN}/salon/${SALON_027_SLUG}.md`;
const V10 = `${ORIGIN}/salon/${SALON_027_SLUG}-v1.0.md`;

export const SALON_027_TEXT = manuscript;
export const SALON_027_READING = {
  label: "上一篇 · SALON-026",
  href: "/salon/where-is-the-formula",
} as const;

export function salon027ArticleHtml(text: string = SALON_027_TEXT): string {
  return readArticleHtml(text);
}

export function salon027Plain(): string {
  return `${SALON_027_TEXT}\n${SALON_027_READING.label}\n${ORIGIN}${SALON_027_READING.href}\n`;
}

export function salon027Markdown(): string {
  return SALON_027_TEXT.endsWith("\n") ? SALON_027_TEXT : `${SALON_027_TEXT}\n`;
}

export function salon027V10(): string {
  return v10.endsWith("\n") ? v10 : `${v10}\n`;
}

export function salon027Updated(): string {
  return pageAsOf(SALON_027_ID);
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;");
}

export function salon027StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_027_TITLE)}</title>
<meta name="description" content="SALON-027. The letter that was never opened. Narrative. No new theorem. Not a proof. The piece keeps the terminal formula OPEN. Not a proof-wall record. Not posted to X.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Markdown: <a href="${MD}">${MD}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<p>SUBTITLE: ${escapeText(SALON_027_SUBTITLE)}</p>
<p>STATUS: ${escapeText(SALON_027_STATUS)}</p>
<p>VERSION: ${escapeText(SALON_027_VERSION)}</p>
<p>CREDIT: ${escapeText(SALON_027_CREDIT)}</p>
<p>REVIEW_NATURE: ${escapeText(SALON_027_REVIEW)}</p>
<p>TEXT_SHA256: ${SALON_027_SHA256}</p>
<p>${escapeText(SALON_027_SHA_NOTE)}</p>
<p>v1.0: <a href="${V10}">${V10}</a></p>
<p>v1.0 TEXT_SHA256: ${SALON_027_V10_SHA256}</p>
<p>Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
${salon027ArticleHtml()}
<p><a href="${ORIGIN}${SALON_027_READING.href}">${escapeText(SALON_027_READING.label)}</a></p>
</main>
</body>
</html>
`;
}
