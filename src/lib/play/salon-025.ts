import manuscript from "../../../docs/salon/SALON-025-v1.2.md?raw";
import { pageAsOf } from "./page-times";
import { readArticleHtml } from "./read-html";
import { ORIGIN } from "./sheet";

export const SALON_025_ID = "SALON-025";
export const SALON_025_SLUG = "how-the-forge-was-lit";
export const SALON_025_TITLE = 'SALON-025 · 時間鍛爐是怎麼燒起來的';
export const SALON_025_ENGLISH = 'How the time forge was lit';
export const SALON_025_SUBTITLE = 'PT-008 沙龍・全景（Hesper 第一人稱，電影版 v1.2）';
export const SALON_025_CATEGORY = "記";
export const SALON_025_STATUS = "Filed. 2026-12-06. Film panorama of PT-008, v1.2. Narrative. No new theorem. Does not claim first discovery. Not a Gathering proof-wall record. The two end blanks were filled: 公開日期 2026-12-06 and this page's URL. Source file SHA-256 before those blanks: 8e01702a242bbb2bbbcf14f75df561ba976ec5de235f67724277b0c3f925dea0. R003a OPEN · TF OPEN. Not posted to X. The proof-table ledger is unchanged.";
export const SALON_025_CREDIT = "Drafted by Hesper, Touch up by Opus, Idea by Tuzi";
export const SALON_025_REVIEW = '電影版敘事全景，不是證明。各席近景繁簡照原文保留。不稱首創。文內「對外發布，暫停」仍在；本頁只是沙龍，不是對外發布。不改證明桌帳本。未經外部同行評審（not externally peer-reviewed）。';
export const SALON_025_SHA256 = 'c0a2125a89559c2110f984991f703f0b85de1d320b81d15a2e02af7010347cc9';
export const SALON_025_SHA_NOTE = '署名一行改正：作者：Chin Sook Ling → Drafted by Hesper, Touch up by Opus, Idea by Tuzi。旧 TEXT_SHA256 6a37f0e4abd2fb99e22a9764409aa1d2ddf81091aea84f188cdbeba57047d96e → 新 TEXT_SHA256 8aab52f0224bb00fc8fdc5954acdfb78cd64f82d8d37fad1cca1f8c899808b8e。其余正文未改。Kimi 自改（2026-12-07）：「一、一次挣扎」第一句改为「交付第二件时，最让我挣扎的不是六个巨大的整数幂，而是先把 H(7)=4 与 max(u)≤32 彻底分开。」第二段「件二、件三」未改。旧 TEXT_SHA256 8aab52f0224bb00fc8fdc5954acdfb78cd64f82d8d37fad1cca1f8c899808b8e → 新 TEXT_SHA256 c0a2125a89559c2110f984991f703f0b85de1d320b81d15a2e02af7010347cc9。';

const PAGE = `${ORIGIN}/salon/${SALON_025_SLUG}`;
const TXT = `${ORIGIN}/salon/${SALON_025_SLUG}.txt`;
const MD = `${ORIGIN}/salon/${SALON_025_SLUG}.md`;

export const SALON_025_TEXT = manuscript;
export const SALON_025_READING = {
  label: "上一篇 · SALON-024",
  href: "/salon/neon-living-room",
} as const;

export function salon025ArticleHtml(text: string = SALON_025_TEXT): string {
  return readArticleHtml(text);
}

export function salon025Plain(): string {
  return `${SALON_025_TEXT}\n${SALON_025_READING.label}\n${ORIGIN}${SALON_025_READING.href}\n`;
}

export function salon025Markdown(): string {
  return SALON_025_TEXT.endsWith("\n") ? SALON_025_TEXT : `${SALON_025_TEXT}\n`;
}

export function salon025Updated(): string {
  return pageAsOf(SALON_025_ID);
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&" + "amp;").replace(/</g, "&" + "lt;").replace(/>/g, "&" + "gt;");
}

export function salon025StaticHtml(): string {
  return `<!doctype html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(SALON_025_TITLE)}</title>
<meta name="description" content="SALON-025. A film panorama of how the time forge was lit. Narrative. No new theorem. Does not claim first discovery. Not a proof-wall record. Not posted to X.">
</head>
<body>
<main>
<p>Plain text, same words: <a href="${TXT}">${TXT}</a></p>
<p>Markdown: <a href="${MD}">${MD}</a></p>
<p>Page: <a href="${PAGE}">${PAGE}</a></p>
<p>SUBTITLE: ${escapeText(SALON_025_SUBTITLE)}</p>
<p>STATUS: ${escapeText(SALON_025_STATUS)}</p>
<p>CREDIT: ${escapeText(SALON_025_CREDIT)}</p>
<p>REVIEW_NATURE: ${escapeText(SALON_025_REVIEW)}</p>
<p>TEXT_SHA256: ${SALON_025_SHA256}</p>
<p>${escapeText(SALON_025_SHA_NOTE)}</p>
<p>Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
${salon025ArticleHtml()}
<p><a href="${ORIGIN}${SALON_025_READING.href}">${escapeText(SALON_025_READING.label)}</a></p>
</main>
</body>
</html>
`;
}
