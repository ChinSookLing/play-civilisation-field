import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { alignBodies, parseBodies } from "./align.ts";
import { atTime, readRunner } from "./view.ts";
import { qstr } from "./rational.ts";
import { solve } from "./route.ts";
import { chainPoints, verifyCertificate } from "./verify.ts";

function py(args: string[]) {
  const routePy = process.env.GEOGARDEN_ROUTE_PY ?? "/tmp/route.py";
  const raw = execFileSync("python3", [routePy, ...args], { encoding: "utf8" });
  return JSON.parse(raw);
}

function same(a: unknown, b: unknown, label: string) {
  assert.deepEqual(a, b, label);
}

const cases: { args: string[]; V: bigint[]; n: number; control?: boolean; terminal?: boolean }[] = [
  { args: ["4", "1", "11", "12"], n: 4, V: [1n, 11n, 12n] },
  { args: ["4", "-2", "2", "4"], n: 4, V: [-2n, 2n, 4n] },
  { args: ["--terminal-only", "2", "1"], n: 2, V: [1n], terminal: true },
  { args: ["8", "2", "6", "7", "9", "12", "16", "20"], n: 8, V: [2n, 6n, 7n, 9n, 12n, 16n, 20n] },
  { args: ["--terminal-only", "8", "2", "6", "7", "9", "12", "16", "20"], n: 8, V: [2n, 6n, 7n, 9n, 12n, 16n, 20n], terminal: true },
  { args: ["--control", "4", "1", "3", "4", "7"], n: 4, V: [1n, 3n, 4n, 7n], control: true },
];

for (const c of cases) {
  const got = solve(c.n, c.V, { control: c.control, terminalOnly: c.terminal });
  const exp = py(c.args);
  same(got.status, exp.status, c.args.join(" ") + " status");
  same(got.stage, exp.stage, "stage");
  same(got.t ?? null, exp.t ?? null, "t");
  same(got.checks, exp.checks, "checks");
  same(got.D3 ?? null, exp.D3 ?? null, "D3");
  same(got.chain ?? null, exp.chain ?? null, "chain");
  same(got.gcd, exp.gcd, "gcd");
  same(got.normalized, exp.normalized, "U");
  const verdict = verifyCertificate(got, {
    N: c.n,
    V: c.V.map(String),
    domain: c.control ? "CONTROL" : "OMEGA",
  });
  assert.equal(verdict.ok, true, JSON.stringify(verdict));
}

const four = solve(4, [1n, 11n, 12n]);
assert.equal(four.t, "19/48");
assert.deepEqual(
  four.D3!.map((row) => row[3]),
  ["28", "20", "0"],
);
const tampered = structuredClone(four);
tampered.D3![2][3] = "1";
const bad = verifyCertificate(tampered, { N: 4, V: ["1", "11", "12"] });
assert.equal(bad.ok, false);
if (!bad.ok) assert.match(bad.field, /D3\[2\]\.delta/);
const unreduced = structuredClone(four);
unreduced.t = "38/96";
unreduced.a = "38";
unreduced.D = "96";
const badT = verifyCertificate(unreduced, { N: 4, V: ["1", "11", "12"] });
assert.equal(badT.ok, false);

const ctrl = solve(4, [1n, 3n, 4n, 7n], { control: true });
const pts = chainPoints(ctrl.chain!, 4).map((p) => `${p.n}/${p.d}`);
assert.deepEqual(pts, ["0/1", "1/4", "5/16", "5/12", "13/28", "9/16"]);
const dropped = structuredClone(ctrl);
dropped.chain = dropped.chain!.slice(0, -1);
assert.equal(verifyCertificate(dropped, { N: 4, V: ["1", "3", "4", "7"], domain: "CONTROL" }).ok, false);
assert.equal(verifyCertificate(ctrl, { N: 4, V: ["1", "11", "12"], domain: "OMEGA" }).ok, false);

const bodies = parseBodies([
  { id: "A", phase: "0/1", speed: "3" },
  { id: "B", phase: "1/4", speed: "2" },
  { id: "C", phase: "1/2", speed: "1" },
]);
if (typeof bodies === "string") throw new Error(bodies);
const aligned = alignBodies(bodies);
assert.equal(aligned.status, "ALIGNED");
if (aligned.status === "ALIGNED") {
  assert.equal(aligned.t, "1/4");
  assert.equal(aligned.phase, "3/4");
}
const moved = bodies.map((b) => (b.id === "C" ? { ...b, phase: qstr("0/1") } : b));
assert.equal(alignBodies(moved).status, "NO_ALIGNMENT_IN_WINDOW");
const together = parseBodies([
  { id: "A", phase: "1/5", speed: "2" },
  { id: "B", phase: "1/5", speed: "2" },
  { id: "C", phase: "1/5", speed: "2" },
]);
if (typeof together === "string") throw new Error(together);
assert.equal(alignBodies(together).status, "ALWAYS_ALIGNED");
const split = parseBodies([
  { id: "A", phase: "0/1", speed: "2" },
  { id: "B", phase: "1/3", speed: "2" },
]);
if (typeof split === "string") throw new Error(split);
assert.equal(alignBodies(split).status, "NO_ALIGNMENT_IN_WINDOW");

assert.throws(() => solve(4, [1n, 0n, 2n]), /非零/);
assert.throws(() => solve(4, [1n, 2n, 3n, 4n]), /N/);

const fourTooMany = readRunner("4", "1 11 12 13", false, "1");
assert.equal(fourTooMany.ok, false);
const zeroSpeed = readRunner("4", "1, 0, 12", false, "1");
assert.equal(zeroSpeed.ok, false);
const rel = readRunner("4", "-2, 2, 4", false, "1");
assert.equal(rel.ok, true);
if (rel.ok) {
  const rows = atTime(4, rel.V, qstr("1/8"));
  assert.deepEqual(rows.map((row) => row.r.toString()), ["6", "2", "4"]);
}
const abs = readRunner("3", "5, 8, 1", true, "2");
assert.equal(abs.ok, true);
if (abs.ok) {
  assert.deepEqual(abs.V.map(String), ["-3", "-7"]);
  assert.deepEqual(abs.rows, [1, 3]);
}

const wide = parseBodies([
  { id: "A", phase: "0/1", speed: "0" },
  { id: "B", phase: "0/1", speed: "0" },
  { id: "C", phase: "0/1", speed: "1073741824" },
]);
if (typeof wide === "string") throw new Error(wide);
const wideHit = alignBodies(wide);
assert.equal(wideHit.status, "ALIGNED");
if (wideHit.status === "ALIGNED") {
  assert.equal(wideHit.t, "1/1073741824");
  assert.equal(wideHit.phase, "0");
}

const plain = solve(4, [1n, 11n, 12n]);
const terminal = solve(4, [1n, 11n, 12n], { terminalOnly: true });
const snap = { N: 4, V: ["1", "11", "12"], mode: "default" as const };
assert.equal(verifyCertificate(plain, snap).ok, true);
const wrongMode = verifyCertificate(terminal, snap);
assert.equal(wrongMode.ok, false);
if (!wrongMode.ok) assert.equal(wrongMode.field, "mode");
const missingMode = structuredClone(plain) as Record<string, unknown>;
delete missingMode.mode;
const noMode = verifyCertificate(missingMode, snap);
assert.equal(noMode.ok, false);
if (!noMode.ok) assert.equal(noMode.field, "mode");
const forgedStage = structuredClone(plain) as Record<string, unknown>;
forgedStage.stage = "R9";
const badStage = verifyCertificate(forgedStage, snap);
assert.equal(badStage.ok, false);
if (!badStage.ok) assert.equal(badStage.field, "stage");

console.log("geogarden checks ok");
