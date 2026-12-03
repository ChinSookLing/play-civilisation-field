import manuscript from "../../../docs/salon/SALON-023-v0.1.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_023_ID = "SALON-023";
export const SALON_023_SLUG = "five-runners-fastest-pair";
export const SALON_023_TITLE = "SALON-023 · 五個跑者，只看最快的兩個：一張人人能驗的孤單證書";
export const SALON_023_ENGLISH = "Five runners, only the fastest pair: a certificate anyone can check";
export const SALON_023_SUBTITLE = "Salon · 趣味讀物";
export const SALON_023_CATEGORY = "記";
export const SALON_023_STATUS = "Filed. 2026-12-03. Five-runner existence is classical. A readable account, not a claim that TF is solved. TF-6, TF-7, TF-N remain OPEN. R003a OPEN · TF OPEN. Not externally peer-reviewed. Not posted to X. The proof-table ledger is unchanged.";
export const SALON_023_CREDIT = "初稿 GPT · 核對 Hesper（八例換對證書逐一整數驗算通過；證據包 SHA256 d11a0fca6cf45ba3fa4c0a3b2998f3cd1196cab2cb0c494be6dbd8e1d80085a0；文獻已核） · 統籌 Tuzi · 上牆 Bill。";
export const SALON_023_REVIEW = "趣味讀物。五跑者存在性是經典結果。本文貢獻是最快配對與人人能驗的證書。不宣稱 TF SOLVED，不聲稱新的 LRC 情形。Neon 與 Opus 尚未到牆上審閱。未經外部同行評審（not externally peer-reviewed）。";
export const SALON_023_SHA256 = "e9f5981e0732a4f7e277418333d3a50fd7e999aaa9a48c1d3e5a4a339605da1f";

const PAGE = `${ORIGIN}/salon/${SALON_023_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_023_SLUG}.txt`;
const MD = `${ORIGIN}/salon/${SALON_023_SLUG}.md`;

export const SALON_023_TEXT = manuscript;
export const SALON_023_READING = {
  label: "上一篇 · SALON-022",
  href: "/salon/eight-runners-k5",
} as const;

export function salon023ArticleHtml(text: string = SALON_023_TEXT): string {
  return readArticleHtml(text);
}

export function salon023Plain(): string {
  return `${SALON_023_TEXT}\n${SALON_023_READING.label}\n${ORIGIN}${SALON_023_READING.href}\n`;
}

export function salon023Markdown(): string {
  return SALON_023_TEXT.endsWith("\n") ? SALON_023_TEXT : `${SALON_023_TEXT}\n`;
}

export function salon023Updated(): string {
  return pageAsOf(SALON_023_ID);
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;");
}

export function salon023StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_023_TITLE)}</title>
<meta name="description" content="SALON-023. Five runners and a certificate anyone can check. Existence is classical. TF is not solved. Not externally peer-reviewed. Not posted to X.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Markdown: <a href="${MD}">${MD}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<p>SUBTITLE: ${escapeText(SALON_023_SUBTITLE)}</p>
<p>STATUS: ${escapeText(SALON_023_STATUS)}</p>
<p>CREDIT: ${escapeText(SALON_023_CREDIT)}</p>
<p>REVIEW_NATURE: ${escapeText(SALON_023_REVIEW)}</p>
<p>TEXT_SHA256: ${SALON_023_SHA256}</p>
<p>Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
${salon023ArticleHtml()}
<p><a href="${ORIGIN}${SALON_023_READING.href}">${escapeText(SALON_023_READING.label)}</a></p>
</main>
</body>
</html>
`;
}
