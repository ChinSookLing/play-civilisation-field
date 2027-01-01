import { isoKualaLumpur } from "./sheet";

// Filled by scripts/page-times.mjs from git log -1 --format=%cI.
// Each value is the newest committer instant among that page's source files.
// pageAsOf converts it to +08:00. Missing ids stay "unknown".
export const PAGE_COMMITTED_AT: Record<string, string> = {
  "HOME": "2026-10-09T06:55:53+00:00",
  "FOR-AI": "2026-10-09T06:55:53+00:00",
  "ABOUT": "2026-10-09T06:55:53+00:00",
  "START": "2026-10-09T06:55:53+00:00",
  "LICENSE": "2026-10-09T06:55:53+00:00",
  "GAMES": "2026-10-09T06:55:53+00:00",
  "PSYCHE": "2026-10-09T06:55:53+00:00",
  "GATHERING": "2026-10-09T06:55:53+00:00",
  "PROOF-TABLE-RULES": "2026-10-03T12:07:13+00:00",
  "PROOF-TABLE-RULES-V0.5.1": "2026-10-03T12:07:13+00:00",
  "PROOF-TABLE-RULES-V0.5": "2026-10-03T12:07:13+00:00",
  "PROOF-TABLE-RULES-V0.3": "2026-10-03T12:07:13+00:00",
  "SALON": "2027-01-01T01:59:25+00:00",
  "ladder": "2026-10-03T04:19:28+00:00",
  "plain-water": "2026-10-03T04:19:28+00:00",
  "SALON-JEV-001": "2026-10-03T04:19:28+00:00",
  "SALON-006": "2027-01-01T01:59:25+00:00",
  "SALON-007": "2027-01-01T01:59:25+00:00",
  "SALON-005": "2026-10-09T06:55:53+00:00",
  "SALON-004": "2026-10-03T10:54:17+00:00",
  "PUCK": "2026-10-09T06:55:53+00:00",
  "LLMS": "2027-01-01T01:59:25+00:00",
  "NOTES": "2026-10-03T04:19:28+00:00",
};

export function pageAsOf(id: string): string {
  const raw = PAGE_COMMITTED_AT[id];
  if (!raw) return "unknown";
  return isoKualaLumpur(raw);
}
