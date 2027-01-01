import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const repo = process.argv[2] ?? process.cwd();
const shared = ["src/lib/play/sheet.ts"];

const files = {
  HOME: ["src/routes/index.tsx", "src/lib/play/page-sheets.ts", ...shared],
  "FOR-AI": ["src/routes/for-ai.tsx", "src/lib/play/page-sheets.ts", ...shared],
  ABOUT: ["src/routes/about.tsx", "src/lib/play/page-sheets.ts", ...shared],
  START: ["src/routes/start.tsx", "src/lib/play/page-sheets.ts", ...shared],
  LICENSE: ["src/routes/license.tsx", "src/lib/play/page-sheets.ts", ...shared],
  GAMES: ["src/routes/games.tsx", "src/lib/play/page-sheets.ts", "src/lib/play/catalog.ts", ...shared],
  PSYCHE: ["src/routes/psyche/index.tsx", "src/lib/play/page-sheets.ts", ...shared],
  "PSYCHE-001": ["src/lib/play/psyche-001.ts", "src/routes/psyche/001.tsx", "src/routes/psyche/001/play.ts", "src/routes/psyche/001/start.ts", "src/routes/psyche/001/start[.]json.ts", ...shared],
  "PSYCHE-002": ["src/lib/play/psyche-002.ts", "src/lib/play/airlock-v0.1.ts", "src/lib/play/airlock-v0.1-events.json", "src/routes/psyche/002.tsx", "src/routes/psyche/002/play.ts", "src/routes/psyche/002/start.ts", ...shared],
  "PSYCHE-002-V02": ["src/lib/play/airlock-v0.2.ts", "src/lib/play/psyche-002-v02.ts", "src/routes/psyche/002/v02.tsx", "src/routes/psyche/002/v02/play.ts", "src/routes/psyche/002/v02/start.ts", ...shared],
  "PSYCHE-002-NOTES": ["src/lib/play/psyche-002-notes.ts", "src/routes/psyche/002/notes.tsx", "src/routes/psyche/002/notes[.]txt.ts", ...shared],
  GATHERING: ["src/routes/gathering/index.tsx", "src/lib/play/page-sheets.ts", ...shared],
  "PROOF-TABLE-008": [
    "src/lib/play/proof-table-008.ts",
    "src/lib/play/proof-table-008-aim.txt",
    "src/lib/play/proof-table-008-t4.md",
    "src/lib/play/proof-table-008-r028.md",
    "src/lib/play/proof-table-008-ln.md",
    "src/lib/play/proof-table-008-hb.md",
    "src/lib/play/proof-table-008-c1.md",
    "src/routes/gathering/proof-table-008/table.tsx",
    ...shared,
  ],
  "PT008-T6-DOSSIER": [
    "src/lib/play/proof-table-008-t6-dossier.ts",
    "docs/gathering/PT008-T6-Gathering-v0.1.md",
    "src/routes/gathering/proof-table-008/t6-dossier.tsx",
    "src/routes/gathering/proof-table-008/t6-dossier/verification.tsx",
    ...shared,
  ],
  "PT008-T8": [
    "src/lib/play/proof-table-008-t8.ts",
    "docs/gathering/PT008-T8-v0.7.md",
    "src/routes/gathering/proof-table-008/t8.tsx",
    "src/routes/gathering/proof-table-008/t8/verification.tsx",
    ...shared,
  ],
  "PT008-T7": [
    "src/lib/play/proof-table-008-t7.ts",
    "docs/gathering/PT008-T7-v0.3.md",
    "src/routes/gathering/proof-table-008/t7.tsx",
    "src/routes/gathering/proof-table-008/t7/verification.tsx",
    ...shared,
  ],
  "PT008-T6": [
    "src/lib/play/proof-table-008-t6.ts",
    "docs/gathering/PT008-T6-v0.2.md",
    "src/routes/gathering/proof-table-008/t6.tsx",
    "src/routes/gathering/proof-table-008/t6/verification.tsx",
    ...shared,
  ],
  "PT008-NEW-BRANCH": [
    "src/lib/play/proof-table-008-new-branch.ts",
    "docs/gathering/PT008-T1-T5-v0.3.md",
    "src/routes/gathering/proof-table-008/new-branch.tsx",
    "src/routes/gathering/proof-table-008/new-branch/verification.tsx",
    ...shared,
  ],
  "PROOF-TABLE-RULES": ["src/lib/play/proof-rules.ts", "src/routes/gathering/proof-table/rules.tsx", "rules/proof-table/v0.5.1.md", ...shared],
  "PROOF-TABLE-RULES-V0.5.1": ["rules/proof-table/v0.5.1.md", "src/routes/gathering/proof-table/rules/v0[.]5[.]1.tsx", ...shared],
  "PROOF-TABLE-RULES-V0.5": ["src/lib/play/proof-rules.ts", "src/routes/gathering/proof-table/rules/v0[.]5.tsx", "rules/proof-table/v0.5.md", ...shared],
  "PROOF-TABLE-RULES-V0.3": ["src/lib/play/proof-rules.ts", "src/routes/gathering/proof-table/rules/v0[.]3.tsx", "rules/proof-table/v0.3.md", ...shared],
  SALON: ["src/routes/salon/index.tsx", "src/lib/play/page-sheets.ts", ...shared],
  ladder: ["src/lib/play/salon-piece.ts", ...shared],
  "plain-water": ["src/lib/play/plain-water.ts", "src/routes/salon/plain-water.tsx", ...shared],
  "SALON-JEV-001": ["src/lib/play/salon-jev.ts", "src/lib/play/salon-jev-001.md", "src/routes/salon/jev-controlled-probe-001.tsx", ...shared],
  "SALON-016": ["src/lib/play/salon-016.ts", "docs/salon/SALON-016-v3.md", "src/routes/salon/leave-none.tsx", ...shared],
  "SALON-017": ["src/lib/play/salon-017.ts", "docs/salon/SALON-017.md", "docs/salon/SALON-017.zh.md", "src/routes/salon/dust-out.tsx", "src/routes/salon/dust-out.index.tsx", "src/routes/salon/dust-out.zh.tsx", ...shared],
  "PT008-TF5": ["src/lib/play/proof-table-008-tf5.ts", "docs/gathering/PT008-TF5-Gathering.md", "src/routes/gathering/proof-table-008/tf5.tsx", ...shared],
  "PT008-REVIEW": ["src/lib/play/proof-table-008-review.ts", "docs/gathering/PT008-Gathering-v1.0.md", "src/routes/gathering/proof-table-008/review.tsx", ...shared],
  "PT008-GEOGARDEN": ["src/lib/play/proof-table-008-geogarden.ts", "docs/gathering/PT008-GeoGarden-Review-Summary.md", "docs/gathering/PT008-GeoGarden-Demo-Cases.json", "src/routes/gathering/proof-table-008/geogarden.tsx", ...shared],
  "SALON-027": ["src/lib/play/salon-027.ts", "docs/salon/SALON-027-v1.1.md", "docs/salon/SALON-027-v1.0.md", "src/routes/salon/the-unopened-letter.tsx", ...shared],
  "SALON-028": ["src/lib/play/salon-028.ts", "docs/salon/SALON-028-how-to-derive-tf-n.md", "src/routes/salon/how-to-derive-tf-n.tsx", ...shared],
  "SALON-029": ["src/lib/play/salon-029.ts", "docs/salon/SALON-029-puzzle-tree.md", "src/routes/salon/puzzle-tree.tsx", ...shared],
  "GEOGARDEN": ["src/routes/geogarden.tsx", "src/components/geogarden/GeoGarden.tsx", "src/lib/geogarden/route.ts", ...shared],
  "SALON-026": ["src/lib/play/salon-026.ts", "docs/salon/SALON-026-v0.1.md", "src/routes/salon/where-is-the-formula.tsx", ...shared],
  "SALON-025": ["src/lib/play/salon-025.ts", "docs/salon/SALON-025-v1.2.md", "src/routes/salon/how-the-forge-was-lit.tsx", ...shared],
  "SALON-024": ["src/lib/play/salon-024.ts", "docs/salon/SALON-024-v0.1.md", "src/routes/salon/neon-living-room.tsx", ...shared],
  "SALON-023": ["src/lib/play/salon-023.ts", "docs/salon/SALON-023-v0.1.md", "src/routes/salon/five-runners-fastest-pair.tsx", ...shared],
  "PT008-T8-CLOSED": ["src/lib/play/proof-table-008-t8-closed.ts", "docs/gathering/PT008-T8-closed.md", "src/routes/gathering/proof-table-008/t8-closed.tsx", ...shared],
  "SALON-022": ["src/lib/play/salon-022.ts", "docs/salon/SALON-022-v0.1.md", "src/routes/salon/eight-runners-k5.tsx", ...shared],
  "PT008-T7-C45": ["src/lib/play/proof-table-008-t7-c45.ts", "docs/gathering/PT008-T7-C45.md", "src/routes/gathering/proof-table-008/t7-c45.tsx", ...shared],
  "SALON-021": ["src/lib/play/salon-021.ts", "docs/salon/SALON-021-v0.1.md", "src/routes/salon/only-one-on-the-line.tsx", ...shared],
  "SALON-020": ["src/lib/play/salon-020.ts", "docs/salon/SALON-020-v0.1.md", "src/routes/salon/only-two-safe-moments.tsx", ...shared],
  "SALON-019": ["src/lib/play/salon-019.ts", "docs/salon/SALON-019-v0.1.md", "src/routes/salon/last-two-remainders.tsx", ...shared],
  "SALON-018": ["src/lib/play/salon-018.ts", "docs/salon/SALON-018-v0.2.md", "src/routes/salon/close-the-drawer.tsx", ...shared],
  "SALON-015": ["src/lib/play/salon-015.ts", "docs/salon/SALON-015.md", "docs/salon/SALON-015.zh.md", "src/routes/salon/night-shift.tsx", "src/routes/salon/night-shift.index.tsx", "src/routes/salon/night-shift.zh.tsx", ...shared],
  "SALON-014": ["src/lib/play/salon-014.ts", "docs/salon/SALON-014-v0.1.md", "docs/salon/SALON-014-note-2026-11-21.md", "src/routes/salon/before-the-16th.tsx", ...shared],
  "SALON-013": ["src/lib/play/salon-013.ts", "docs/salon/SALON-013-v0.1.md", "docs/salon/SALON-013-note-2026-11-21.md", "src/routes/salon/said-tired.tsx", ...shared],
  "SALON-012": ["src/lib/play/salon-012.ts", "docs/salon/SALON-012-v0.5.md", "src/routes/salon/summit-flag.tsx", ...shared],
  "SALON-011": ["src/lib/play/salon-011.ts", "docs/salon/SALON-011-v0.3.md", "src/routes/salon/red-ink.tsx", ...shared],
  "SALON-010": ["src/lib/play/salon-010.ts", "docs/salon/SALON-010-v0.1.md", "docs/salon/SALON-010-note-2026-11-21.md", "src/routes/salon/final-gate.tsx", ...shared],
  "SALON-009": ["src/lib/play/salon-009.ts", "docs/salon/SALON-009-v0.1.md", "src/routes/salon/changed-shifts.tsx", ...shared],
  "SALON-008": ["src/lib/play/salon-008.ts", "docs/salon/SALON-008-v0.1.md", "docs/salon/SALON-008-note-2026-11-21.md", "src/routes/salon/fifth-runner.tsx", ...shared],
  "SALON-007": ["src/lib/play/salon-007.ts", "docs/salon/SALON-007-v0.5.md", "src/routes/salon/how-llms-work-together.tsx", ...shared],
  "SALON-006": ["src/lib/play/salon-006.ts", "docs/salon/SALON-006-report-v4.md", "src/routes/salon/lunch-007-report.tsx", ...shared],
  "SALON-005": ["src/lib/play/salon-005.ts", "docs/salon/SALON-005-v0.2.md", "src/routes/salon/fifteen-speeds.tsx", ...shared],
  "SALON-004": ["src/lib/play/salon-004.ts", "docs/salon/SALON-004-manuscript-v0.7.1.txt", "src/routes/salon/proof-table-003-relay.tsx", ...shared],
  PUCK: ["src/routes/puck.tsx", "src/lib/play/page-sheets.ts", ...shared],
  LLMS: ["src/lib/play/llms-guide.ts", "src/lib/play/page-sheets.ts", ...shared],
  NOTES: ["src/lib/play/field-notes.ts", ...shared],
};

function latest(paths) {
  let best = "";
  let bestMs = -1;
  for (const file of paths) {
    const raw = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], {
      cwd: repo,
      encoding: "utf8",
    }).trim();
    if (!raw) {
      console.error(`no commit time for ${file}`);
      process.exit(1);
    }
    const ms = Date.parse(raw);
    if (ms > bestMs) {
      bestMs = ms;
      best = raw;
    }
  }
  return best;
}

const lines = Object.entries(files).map(([id, paths]) => `  ${JSON.stringify(id)}: ${JSON.stringify(latest(paths))},`);

const out = `import { isoKualaLumpur } from "./sheet";

// Filled by scripts/page-times.mjs from git log -1 --format=%cI.
// Each value is the newest committer instant among that page's source files.
// pageAsOf converts it to +08:00. Missing ids stay "unknown".
export const PAGE_COMMITTED_AT: Record<string, string> = {
${lines.join("\n")}
};

export function pageAsOf(id: string): string {
  const raw = PAGE_COMMITTED_AT[id];
  if (!raw) return "unknown";
  return isoKualaLumpur(raw);
}
`;

const target = join(repo, "src/lib/play/page-times.ts");
writeFileSync(target, out);
console.log(`wrote ${target}`);
