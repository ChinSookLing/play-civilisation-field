/**
 * Independent of route.ts. Checks one certificate against the caller's input snapshot.
 * A passing NO in OMEGA is a candidate for review, not an announcement.
 */
import { cmp, gcd, le, q, sub, ZERO, type Q } from "./rational.ts";

export type Verdict =
  | { ok: true; kind: "YES" | "NO"; note?: string }
  | { ok: false; field: string; detail: string };

function dec(x: unknown): bigint | null {
  if (typeof x !== "string" || !/^-?(0|[1-9][0-9]*)$/.test(x)) return null;
  return BigInt(x);
}

const STAGES = new Set(["R1", "R2", "R3", "R4", "R5", "C1", "C2", "C3", "C4", "C5", "C6", "G1"]);
const MODE_STAGES: Record<string, string[]> = {
  default: ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4", "C5", "C6", "R5"],
  early: ["R1", "R2", "C2", "R3", "R4", "C1", "C3", "C4", "C5", "C6", "R5"],
  gates: ["G1", "C5", "C6", "R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4", "R5"],
  classic: ["R1", "R2", "R3", "R4", "R5"],
  terminal: ["R5"],
};

function modeStages(mode: string): string[] | null {
  if (MODE_STAGES[mode]) return MODE_STAGES[mode];
  if (!mode.startsWith("audit/")) return null;
  const parts = mode.slice("audit/".length).split(",").filter(Boolean);
  if (!parts.length || parts.some((p) => !STAGES.has(p))) return null;
  return parts;
}

function readChecks(checks: unknown): string | null {
  if (checks == null || typeof checks !== "object" || Array.isArray(checks)) return "檢查次數格式不對";
  const entries = Object.entries(checks);
  if (entries.length === 0) return "檢查次數格式不對";
  for (const [key, value] of entries) {
    if (!STAGES.has(key)) return "檢查次數格式不對";
    if (typeof value !== "number" || !Number.isInteger(value) || value < 0) return "檢查次數格式不對";
    if (!Number.isSafeInteger(value)) return "此裝置未支援";
  }
  return null;
}
function fracText(n: bigint, d: bigint): string {
  const g = gcd(n, d);
  const N = n / g;
  const D = d / g;
  return D === 1n ? N.toString() : `${N}/${D}`;
}

export function verifyCertificate(
  cert: Record<string, unknown>,
  snapshot?: { N: number; V: string[]; domain?: "OMEGA" | "CONTROL"; mode?: string },
): Verdict {
  const domain = cert.domain;
  if (domain !== "OMEGA" && domain !== "CONTROL") return { ok: false, field: "domain", detail: "域必須是 OMEGA 或 CONTROL" };
  if (snapshot && domain !== (snapshot.domain ?? "OMEGA")) {
    return { ok: false, field: "domain", detail: "證書的域與本次頁面不一致" };
  }
  if (typeof cert.N !== "number" || !Number.isInteger(cert.N) || cert.N < 2) {
    return { ok: false, field: "N", detail: "N 必須是 ≥ 2 的整數" };
  }
  if (!Number.isSafeInteger(cert.N)) return { ok: false, field: "N", detail: "此裝置未支援" };
  const N = cert.N;
  if (!Array.isArray(cert.V)) return { ok: false, field: "V", detail: "速度列缺失" };
  const V: bigint[] = [];
  for (const item of cert.V) {
    const v = dec(item);
    if (v === null || v === 0n) return { ok: false, field: "V", detail: "速度必須是非零整數字串" };
    V.push(v);
  }
  const expectLen = N - 1 + (domain === "CONTROL" ? 1 : 0);
  if (V.length !== expectLen) return { ok: false, field: "V", detail: `這一域需要 ${expectLen} 個速度` };
  if (snapshot) {
    if (snapshot.N !== N || snapshot.V.length !== V.length || snapshot.V.some((v, i) => v !== V[i].toString())) {
      return { ok: false, field: "V", detail: "證書速度與頁面輸入快照不一致" };
    }
  }
  let g = 0n;
  for (const v of V) g = gcd(g, v);
  const U = [...new Set(V.map((v) => (v < 0n ? -v : v) / g))].sort((a, b) => (a < b ? -1 : 1));
  const cg = dec(cert.gcd);
  if (cg !== g) return { ok: false, field: "gcd", detail: `公因數應為 ${g}` };
  if (!Array.isArray(cert.normalized)) return { ok: false, field: "normalized", detail: "缺少正規化列" };
  const norm = cert.normalized.map(dec);
  if (norm.some((x) => x === null) || norm.length !== U.length || norm.some((x, i) => x !== U[i])) {
    return { ok: false, field: "normalized", detail: "正規化列與速度不一致" };
  }
  if (cert.version !== "1.1-rc1") return { ok: false, field: "version", detail: "版本不是 1.1-rc1" };
  if (typeof cert.mode !== "string" || modeStages(cert.mode) === null) {
    return { ok: false, field: "mode", detail: "缺少或無法辨認的模式" };
  }
  if (snapshot?.mode && cert.mode !== snapshot.mode) {
    return { ok: false, field: "mode", detail: "證書模式與本次頁面不一致" };
  }
  if (typeof cert.stage !== "string" || !STAGES.has(cert.stage)) {
    return { ok: false, field: "stage", detail: "缺少或無法辨認的階段" };
  }
  const checksDetail = readChecks(cert.checks);
  if (checksDetail) return { ok: false, field: "checks", detail: checksDetail };
  const allowed = modeStages(cert.mode) ?? [];
  const status = cert.status;
  if (status !== "YES" && status !== "NO" && status !== "NEXT" && status !== "INCOMPLETE") {
    return { ok: false, field: "status", detail: "無法辨認的狀態" };
  }
  if (status === "NO" || status === "YES") {
    if (!allowed.includes(cert.stage)) return { ok: false, field: "stage", detail: "這個階段不屬於該模式" };
  }

  if (cert.status === "YES") {
    const a = dec(cert.a);
    const D = dec(cert.D);
    if (a === null || D === null) return { ok: false, field: "a", detail: "a 與 D 必須是整數字串" };
    if (!(a > 0n && a < D)) return { ok: false, field: "a", detail: "需要 0 < a < D" };
    if (gcd(a, D) !== 1n) return { ok: false, field: "t", detail: "時刻必須是既約分數" };
    if (cert.t !== fracText(a, D)) return { ok: false, field: "t", detail: "t 與 a/D 不一致，或未約分" };
    if (!Array.isArray(cert.D3) || cert.D3.length !== V.length) return { ok: false, field: "D3", detail: "D3 行數與速度不符" };
    for (let i = 0; i < V.length; i++) {
      const row = cert.D3[i];
      if (!Array.isArray(row) || row.length !== 4) return { ok: false, field: `D3[${i}]`, detail: "一行必須是四欄" };
      const cells = row.map(dec);
      if (cells.some((c) => c === null)) return { ok: false, field: `D3[${i}]`, detail: "欄位不是整數字串" };
      const r = ((a * V[i]) % D + D) % D;
      const z = r < D - r ? r : D - r;
      const delta = BigInt(N) * z - D;
      const expect = [V[i], r, z, delta];
      for (let c = 0; c < 4; c++) {
        if (cells[c] !== expect[c]) {
          const names = ["v", "r", "z", "delta"];
          return { ok: false, field: `D3[${i}].${names[c]}`, detail: `應為 ${expect[c]}` };
        }
      }
      if (delta < 0n) return { ok: false, field: `D3[${i}].delta`, detail: "差額為負" };
    }
    return { ok: true, kind: "YES" };
  }

  if (cert.status !== "NO") {
    return { ok: false, field: "status", detail: cert.status === "NEXT" ? "下傳，不是證書" : "未完成，不得當成無解" };
  }
  if (cert.stage !== "R5") return { ok: false, field: "stage", detail: "NO 只接受 R5" };
  if (!Array.isArray(cert.chain) || cert.chain.length === 0) return { ok: false, field: "chain", detail: "空鏈" };
  let x = ZERO;
  for (let i = 0; i < cert.chain.length; i++) {
    const pair = cert.chain[i];
    if (!Array.isArray(pair) || pair.length !== 2) return { ok: false, field: `chain[${i}]`, detail: "每一棒是 [w, k]" };
    const w = dec(pair[0]);
    const k = dec(pair[1]);
    if (w === null || k === null) return { ok: false, field: `chain[${i}]`, detail: "圈號不是整數" };
    if (!U.includes(w)) return { ok: false, field: `chain[${i}].w`, detail: "速度不在正規化列" };
    if (cmp(x, q(1n, 2n)) > 0) return { ok: false, field: `chain[${i}]`, detail: "越過半圈之後還有棒" };
    const left = mulInt(w, x);
    const gap = absQ2(sub(left, q(k)));
    const bound = q(1n, BigInt(N));
    if (!ltQ(gap, bound)) return { ok: false, field: `chain[${i}]`, detail: "這一棒沒有嚴格接住上一棒的終點" };
    const next = q(BigInt(N) * k + 1n, BigInt(N) * w);
    if (!ltQ(x, next)) return { ok: false, field: `chain[${i}]`, detail: "沒有嚴格前進" };
    x = next;
  }
  if (le(x, q(1n, 2n))) return { ok: false, field: "chain", detail: "鏈沒有越過半圈" };
  const note = domain === "OMEGA" ? "合法域 NO 候選，待獨立複核" : undefined;
  return { ok: true, kind: "NO", note };
}

function mulInt(w: bigint, x: Q): Q {
  return q(w * x.n, x.d);
}
function absQ2(a: Q): Q {
  return a.n < 0n ? q(-a.n, a.d) : a;
}
function ltQ(a: Q, b: Q) {
  return cmp(a, b) < 0;
}

export function chainPoints(chain: string[][], N: number): Q[] {
  const pts: Q[] = [ZERO];
  let x = ZERO;
  for (const pair of chain) {
    const w = BigInt(pair[0]);
    const k = BigInt(pair[1]);
    x = q(BigInt(N) * k + 1n, BigInt(N) * w);
    pts.push(x);
  }
  return pts;
}
