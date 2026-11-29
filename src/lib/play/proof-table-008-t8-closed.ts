import manuscript from "../../../docs/gathering/PT008-T8-closed.md?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const T8_CLOSED_ID = "PT008-T8-CLOSED";
export const T8_CLOSED_SHA256 = "ff0d392abc2eef0ea50204f121a42054b7eb9093e6e62fd7fdf1ee74ace2abe9";
export const T8_CLOSED_PAGE = `${ORIGIN}/gathering/proof-table-008/t8-closed`;
export const T8_CLOSED_TXT = `${ORIGIN}/gathering/proof-table-008/t8-closed.txt`;
export const T8_CLOSED_GLOBAL = `${ORIGIN}/gathering/proof-table-008/t8-closed/PT008-T8-global-CLOSED.zip`;
export const T8_CLOSED_GLOBAL_SHA256 = "d972f810a5db1c98182cfe4bfadd80b533de57ce57f2c311b453fe220330805b";
export const T8_CLOSED_K5 = `${ORIGIN}/gathering/proof-table-008/t8-closed/PT008-TF-R003a-K5G-rev.zip`;
export const T8_CLOSED_K5_SHA256 = "903acb0c2a82b687e964d377caf466fa2f6335710dc5634151747237adb570c0";
export const T8_CLOSED_KIMI = `${ORIGIN}/gathering/proof-table-008/t8-closed/PT008-T8-Kimi-independent-review.md`;
export const T8_CLOSED_KIMI_SHA256 = "9c954fd58720ba0730a3c0fe6a6da7b1cc870faaeb4f248b81e9a49eb5683cd6";

export const T8_CLOSED_MANUSCRIPT = manuscript;
export const T8_CLOSED_TITLE = "八位跑者 · 整數選時與三個邊界例";
export const T8_CLOSED_STATUS = "Filed. 2026-11-29. T8 integer model closed inside the project, conditional on C48 and T2–T7. Not externally peer-reviewed. Not posted to X. The proof table stays OPEN. The earlier T8 page stays.";

export function t8ClosedPlain(): string {
  return T8_CLOSED_MANUSCRIPT.endsWith("\n") ? T8_CLOSED_MANUSCRIPT : `${T8_CLOSED_MANUSCRIPT}\n`;
}

export function t8ClosedUpdated(): string {
  return pageAsOf(T8_CLOSED_ID);
}
