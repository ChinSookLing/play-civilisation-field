import manuscript from "../../../docs/gathering/PT008-TF5-Gathering.md?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const TF5_ID = "PT008-TF5";
export const TF5_SHA256 = "e5a7c820dc26b73a8845ee05671269e71572b9d489edbd360bd8c1a08efdfb7b";
export const TF5_PACK_SHA256 = "d11a0fca6cf45ba3fa4c0a3b2998f3cd1196cab2cb0c494be6dbd8e1d80085a0";
export const TF5_PAGE = `${ORIGIN}/gathering/proof-table-008/tf5`;
export const TF5_TXT = `${ORIGIN}/gathering/proof-table-008/tf5.txt`;

export const TF5_MANUSCRIPT = manuscript;
export const TF5_TITLE = "An executable certificate for five lonely runners — the fastest pair, eight exceptions, and integer certificates";
export const TF5_STATUS = "Filed. v2.1. 2026-12-03. Five-runner existence is classical. This page files the fastest-pair structure and integer certificates anyone can re-run. The conditional Fourier readout is a supplementary remark, not a theorem. TF is not solved. TF-6, TF-7, TF-N remain OPEN. R003a OPEN · TF OPEN. Not externally peer-reviewed. Not posted to X. The proof-table ledger is unchanged. The named archives are not attached to this page.";
export const TF5_CREDIT = "初稿 GPT · 核對 Hesper（八例換對證書逐一整數驗算通過；證據包 SHA256 d11a0fca6cf45ba3fa4c0a3b2998f3cd1196cab2cb0c494be6dbd8e1d80085a0；文獻已核） · 統籌 Tuzi · 上牆 Bill。";
export const TF5_REVIEW = "同行稿。不宣稱 TF SOLVED，不聲稱新的 LRC 情形。Neon 與 Opus 尚未到牆上審閱。未經外部同行評審（not externally peer-reviewed）。";

export function tf5Plain(): string {
  return TF5_MANUSCRIPT.endsWith("\n") ? TF5_MANUSCRIPT : `${TF5_MANUSCRIPT}\n`;
}

export function tf5Updated(): string {
  return pageAsOf(TF5_ID);
}
