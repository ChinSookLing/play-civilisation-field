import summary from "../../../docs/gathering/PT008-GeoGarden-Review-Summary.md?raw";
import cases from "../../../docs/gathering/PT008-GeoGarden-Demo-Cases.json?raw";
import { pageAsOf } from "./page-times";
import { ORIGIN } from "./sheet";

export const GEOGARDEN_ID = "PT008-GEOGARDEN";
export const GEOGARDEN_SHA256 = "230dc930c9afb0de80f049a83d92dc7f6db10824caf5018470604c935f4db150";
export const DEMO_CASES_SHA256 = "220d9470a37912024db87f7f0450e3ad1940d17569a6392bc98b1e3ee5df950d";
export const GEOGARDEN_PAGE = `${ORIGIN}/gathering/proof-table-008/geogarden`;
export const GEOGARDEN_MD = `${ORIGIN}/gathering/proof-table-008/geogarden.md`;
export const DEMO_JSON = `${ORIGIN}/gathering/proof-table-008/PT008-GeoGarden-Demo-Cases.json`;
export const REVIEW_PAGE = `${ORIGIN}/gathering/proof-table-008/review`;

export const GEOGARDEN_SUMMARY = summary;
export const DEMO_CASES = cases;
export const GEOGARDEN_TITLE = "GeoGarden · 六、七跑者選時器";
export const GEOGARDEN_STATUS =
  "Filed. v1.0.0. 2026-12-07. Integer-checkable demonstration for six and seven runners. Not the preprint. TF-N remains OPEN. Not externally peer-reviewed. Not posted to X. The proof-table ledger is unchanged.";

export function geogardenPlain(): string {
  return GEOGARDEN_SUMMARY;
}

export function geogardenUpdated(): string {
  return pageAsOf(GEOGARDEN_ID);
}
