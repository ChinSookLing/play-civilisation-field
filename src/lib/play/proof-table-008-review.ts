import manuscript from "../../../docs/gathering/PT008-Gathering-v1.0.md?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const REVIEW_ID = "PT008-REVIEW";
export const REVIEW_SHA256 = "99b234d9c9256b9473e5fddee97d8a4f1a0e4f9e03ad28f88d433b7cd17c109e";
export const REVIEW_PAGE = `${ORIGIN}/gathering/proof-table-008/review`;
export const REVIEW_TXT = `${ORIGIN}/gathering/proof-table-008/review.txt`;
export const REVIEW_MD = `${ORIGIN}/gathering/proof-table-008/review.md`;
export const GEOGARDEN_PAGE = `${ORIGIN}/gathering/proof-table-008/geogarden`;
export const GEOGARDEN_MD = `${ORIGIN}/gathering/proof-table-008/geogarden.md`;
export const DEMO_JSON = `${ORIGIN}/gathering/proof-table-008/PT008-GeoGarden-Demo-Cases.json`;

export const REVIEW_MANUSCRIPT = manuscript;
export const REVIEW_TITLE = "PT-008 Gathering · AI 審讀紀錄與作者回覆";
export const REVIEW_STATUS =
  "Filed. 2026-12-07. Sealed public record for preprint v1.0. AI review and the author's responses. Not the preprint. Not externally peer-reviewed. TF-N remains OPEN. Not posted to X. The proof-table ledger is unchanged. Earlier PT-008 pages stay.";
export const REVIEW_CREDIT = "定稿 GPT-6.2 Sol · 授權 Tuzi · 上牆 Bill。";
export const REVIEW_NATURE =
  "公開的審讀紀錄與作者回覆。正文照定稿，不改字。不含預印本全文、diff 或審稿原件。任意 N 的終端公式仍開放。未經外部同行評審（not externally peer-reviewed）。";

export function reviewPlain(): string {
  return REVIEW_MANUSCRIPT;
}

export function reviewText(): string {
  return `Preprint · Time Forge: Certifiable Time Selection for Six and Seven Lonely Runners · DOI 10.5281/zenodo.24935120\nhttps://doi.org/10.5281/zenodo.24935120\n\n${REVIEW_MANUSCRIPT}`;
}

export function reviewUpdated(): string {
  return pageAsOf(REVIEW_ID);
}
