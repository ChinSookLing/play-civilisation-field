/**
 * Port of cube/route.py from the PT-019 public replay pack, version 1.1-rc1.
 * Same stage order, same integer arithmetic. The certificate checker does not import this file.
 */
import {
  absQ,
  add,
  cmp,
  div,
  eq,
  gcd,
  HALF,
  intStr,
  key,
  le,
  lt,
  maxQ,
  minQ,
  mod,
  mod1,
  modInverse,
  mul,
  ONE,
  q,
  qtext,
  sub,
  ZERO,
  type Q,
} from "./rational.ts";

export const VERSION = "1.1-rc1";
const STAGES = ["R1", "R2", "R3", "R4", "R5"] as const;
const PREFIX = STAGES.slice(0, 4);
const EXTRAS = ["C1", "C2", "C3", "C4"];
const MODES: Record<string, string[]> = {
  default: [...PREFIX, ...EXTRAS, "C5", "C6"],
  early: [...PREFIX.slice(0, 2), "C2", ...PREFIX.slice(2), "C1", "C3", "C4", "C5", "C6"],
  gates: ["G1", "C5", "C6", ...PREFIX, ...EXTRAS],
  classic: [...PREFIX],
  terminal: [],
};
const LIMIT = 512;

export type TraceInfo = Record<string, unknown>;
export type Cert = {
  version: typeof VERSION;
  mode: string;
  domain: "OMEGA" | "CONTROL";
  N: number;
  V: string[];
  gcd: string;
  normalized: string[];
  checks: Record<string, number>;
  trace: Record<string, TraceInfo>;
  status: "YES" | "NO" | "NEXT" | "INCOMPLETE";
  stage: string;
  t?: string;
  a?: string;
  D?: string;
  D3?: string[][];
  chain?: string[][];
};

function includes(xs: bigint[], v: bigint) {
  return xs.some((x) => x === v);
}

function residues(n: number, V: bigint[], t: Q): string[][] {
  const a = t.n;
  const d = t.d;
  const nb = BigInt(n);
  return V.map((v) => {
    const r = mod(a * v, d);
    const z = r < d - r ? r : d - r;
    return [intStr(v), intStr(r), intStr(z), intStr(nb * z - d)];
  });
}

function furthest(n: number, U: bigint[], x: Q): { end: Q | null; owner: [bigint, bigint] | null } {
  const a = x.n;
  const d = x.d;
  const nb = BigInt(n);
  let end: Q | null = null;
  let owner: [bigint, bigint] | null = null;
  for (const v of U) {
    let k = (a * v) / d;
    const r = mod(a * v, d);
    const dist = r < d - r ? r : d - r;
    if (nb * dist >= d) continue;
    if (2n * r > d) k += 1n;
    const right = q(nb * k + 1n, nb * v);
    if (end === null || lt(end, right)) {
      end = right;
      owner = [v, k];
    }
  }
  return { end, owner };
}

function* privateStages(n: number, U: bigint[]): Generator<Q> {
  const nb = BigInt(n);
  for (let qn = n; qn >= 1; qn--) {
    const qv = BigInt(qn);
    if (includes(U, qv)) continue;
    let s = 0n;
    for (let sn = n - qn + 1; sn <= n; sn++) {
      const sb = BigInt(sn);
      if (gcd(qv, sb) === 1n) {
        s = sb;
        break;
      }
    }
    const a = qn > 1 ? modInverse(-s, qv) : 0n;
    const origin = q(a, qv);
    const left = add(origin, 2n * qv <= nb ? q(1n, 2n * nb * qv) : ZERO);
    const right = add(origin, q(nb - qv, nb * qv * s));
    yield left;
    if (2 * qn <= n) yield sub(origin, q(1n, 2n * nb * qv));
    yield right;
    const { end } = furthest(n, U, left);
    if (end !== null && le(end, right)) yield end;
  }
}

function* slots(n: number, U: bigint[]): Generator<Q> {
  const nb = BigInt(n);
  for (const p of [2, 3]) {
    if (2 * p > n) continue;
    const pb = BigInt(p);
    const A = U.filter((v) => v % pb === 0n).map((v) => v / pb);
    const B = U.filter((v) => v % pb !== 0n);
    let r: bigint | null = null;
    for (let rn = n; rn >= 2; rn--) {
      const rb = BigInt(rn);
      if (A.every((a) => a % rb !== 0n)) {
        r = rb;
        break;
      }
    }
    if (r === null) continue;
    let L = ZERO;
    let R = ONE;
    for (const a of A) {
      const k = a / r;
      L = maxQ(L, q(nb * k + 1n, nb * a));
      R = minQ(R, q(nb * (k + 1n) - 1n, nb * a));
    }
    for (const v of B) {
      const k = v / r;
      L = maxQ(L, q(k, v));
      R = minQ(R, q(k + 1n, v));
    }
    const cell = q(1n, r);
    if (!(le(L, cell) && le(cell, R))) throw new Error("base cell");
    for (let j = 0; j < p; j++) {
      const jb = BigInt(j);
      let l = L;
      let h = R;
      for (const v of B) {
        const k = v / r;
        if ((k + v * jb) % pb === 0n) l = maxQ(l, q(nb * k + pb, nb * v));
        if ((k + 1n + v * jb) % pb === 0n) h = minQ(h, q(nb * (k + 1n) - pb, nb * v));
      }
      if (le(l, h)) yield div(add(l, q(jb)), q(pb));
    }
  }
}

function* proposals(n: number, U: bigint[], stage: string): Generator<Q> {
  if (stage === "R1") {
    for (let qn = n; qn >= 2; qn--) {
      const qb = BigInt(qn);
      if (U.every((v) => v % qb !== 0n)) {
        yield q(1n, qb);
        return;
      }
    }
  }
  if (stage === "R2") {
    const m = U[0];
    const nb = BigInt(n);
    if (m > nb && includes(U, 2n * nb * m)) yield q(2n * nb + 1n, 4n * nb * m);
  }
  if (stage === "R3" && n >= 3) yield* privateStages(n, U);
  if (stage === "R4") yield* slots(n, U);
}

function ok(n: number, V: bigint[], t: Q): boolean {
  const a = t.n;
  const d = t.d;
  if (!(a > 0n && a < d)) return false;
  const nb = BigInt(n);
  return V.every((w) => {
    const r1 = mod(a * w, d);
    const r2 = mod(-a * w, d);
    const m = r1 < r2 ? r1 : r2;
    return nb * m >= d;
  });
}

function guard(n: number, C: bigint[], u: bigint, v: bigint): "I" | "II" | "III" | null {
  const k = 2n * (u + v) - BigInt(n) * gcd(u, v);
  if (k <= 0n) return "I";
  if (includes(C, u + v) && BigInt(C.length + 1) * k <= BigInt(n) * (u < v ? u : v)) return "II";
  if ([u, v, u + v, u > v ? u - v : v - u].every((x) => includes(C, x))) return "III";
  return null;
}

function split(n: number, V: bigint[]): { data: { C: bigint[]; flags: string[][] } | null; reason: string } {
  const W = V.map((v) => (v < 0n ? -v : v));
  const O = W.filter((v) => v % 2n !== 0n);
  const C = W.filter((v) => v % 2n === 0n).map((v) => v / 2n);
  if (n < 4 || O.length === 0 || C.length === 0) return { data: null, reason: "inapplicable" };
  if (O.length > 64) return { data: null, reason: "limit" };
  while (C.length + 1 < n) {
    const flags: string[][] = [];
    let missing: [bigint, bigint] | null = null;
    outer: for (let i = 0; i < O.length; i++) {
      for (let j = i + 1; j < O.length; j++) {
        const r = guard(n, C, O[i], O[j]);
        if (!r) {
          missing = [O[i], O[j]];
          break outer;
        }
        flags.push([intStr(O[i]), intStr(O[j]), r]);
      }
    }
    if (!missing) return { data: { C, flags }, reason: "ready" };
    const [u, v] = missing;
    if (!includes(C, u + v)) C.push(u + v);
    else {
      const extra = [u, v, u > v ? u - v : v - u].filter((x) => x !== 0n && !includes(C, x));
      if (!extra.length) return { data: null, reason: "guard" };
      for (const x of extra) if (!includes(C, x)) C.push(x);
    }
  }
  return { data: null, reason: "no-descent" };
}

function lift(n: number, V: bigint[], depth = 0): { ts: Q[]; meta: TraceInfo } {
  if (depth >= 8) return { ts: [], meta: { reason: "limit" } };
  const { data, reason } = split(n, V);
  if (!data) return { ts: [], meta: { reason } };
  const { C, flags } = data;
  const m = C.length + 1;
  if (!(2 <= m && m < n)) throw new Error("no strict decrease");
  let s: Q | null = q(1n, BigInt(m));
  let nested: TraceInfo | null = null;
  if (!ok(m, C, s)) {
    const child = lift(m, C, depth + 1);
    s = child.ts.find((t) => ok(m, C, t)) ?? null;
    if (s) nested = child.meta;
    else {
      s = null;
      scan: for (let d = 2; d < 33; d++) {
        for (let a = 1; a <= Math.floor(d / 2); a++) {
          if (gcd(BigInt(a), BigInt(d)) !== 1n) continue;
          const t = q(BigInt(a), BigInt(d));
          if (ok(m, C, t)) {
            s = t;
            break scan;
          }
        }
      }
    }
  }
  if (!s) return { ts: [], meta: { reason: "child-unresolved" } };
  if (!ok(m, C, s)) throw new Error("invalid child");
  return {
    ts: [div(s, q(2n)), div(add(s, ONE), q(2n))],
    meta: { m, C: C.map(intStr), pairs: flags, s: qtext(s), nested },
  };
}

function* extra(
  n: number,
  V: bigint[],
  stage: string,
  info: TraceInfo,
  depth: number,
  solveFn: typeof solve,
): Generator<Q> {
  const nb = BigInt(n);
  if (stage === "C1") {
    const W = V.map((v) => (v < 0n ? -v : v));
    for (let qn = 1; qn <= n; qn++) {
      const qb = BigInt(qn);
      const multiples = W.filter((w) => w % qb === 0n);
      if (!multiples.length) continue;
      const b = multiples.reduce((m, w) => (w < m ? w : m));
      for (let an = 1; an <= qn; an++) {
        const ab = BigInt(an);
        if (gcd(ab, qb) !== 1n) continue;
        const raw = sub(q(ab, qb), q(1n, nb * b));
        info.anchor = [intStr(qb), intStr(ab), intStr(b), qtext(raw)];
        yield minQ(raw, sub(ONE, raw));
      }
    }
  }
  if (stage === "C2") {
    const R = new Set(V.map((v) => mod(v, 2n * nb)));
    const z = R.has(0n);
    const h = R.has(nb);
    const e = R.has(1n) || R.has(2n * nb - 1n);
    info.ZHE = `${z ? 1 : 0}${h ? 1 : 0}${e ? 1 : 0}`;
    if (!z && !h) yield q(1n, nb);
    else if (!z && !e) yield q(1n, 2n * nb);
    else info.reason = "miss";
  }
  if (stage === "C3") {
    let D = 1n;
    for (const v of V) {
      const av = v < 0n ? -v : v;
      const low = av & -av;
      if (low > D) D = low;
    }
    D *= 2n;
    info.D = intStr(D);
    const cap = D / 2n + 1n < BigInt(2 * LIMIT) ? D / 2n + 1n : BigInt(2 * LIMIT);
    for (let a = 1n; a < cap; a += 2n) yield q(a, D);
    if (D / 2n > BigInt(2 * LIMIT)) info.reason = "limit";
  }
  if (stage === "C4") {
    const { ts, meta } = lift(n, V);
    Object.assign(info, meta);
    yield* ts;
  }
  if (stage === "G1") {
    for (let qn = 2; qn <= n; qn++) {
      const qb = BigInt(qn);
      if (V.every((v) => v % qb !== 0n)) {
        yield q(1n, qb);
        return;
      }
    }
    info.reason = "inapplicable";
  }
  if (stage === "C5") {
    const W = V.map((v) => (v < 0n ? -v : v));
    const w = W.reduce((m, x) => (x < m ? x : m));
    const M = W.reduce((m, x) => (x > m ? x : m));
    if (M <= BigInt(n - 1) * w) yield q(1n, nb * w);
    else info.reason = "inapplicable";
  }
  if (stage === "C6") {
    if (n < 3) {
      info.reason = "inapplicable";
      return;
    }
    const W = V.map((v) => (v < 0n ? -v : v));
    let M = W[0];
    let i = 0;
    W.forEach((w, idx) => {
      if (w > M) {
        M = w;
        i = idx;
      }
    });
    const C = V.filter((_, idx) => idx !== i);
    const M2 = C.map((v) => (v < 0n ? -v : v)).reduce((m, x) => (x > m ? x : m));
    if (M < BigInt(n - 1) * M2) {
      info.reason = "inapplicable";
      return;
    }
    if (depth >= 8) {
      info.reason = "limit";
      return;
    }
    const child = solveFn(n - 1, C, { limit: 4096, depth: depth + 1 });
    if (child.status !== "YES" || !child.t) {
      info.reason = "child-unresolved";
      return;
    }
    const s = parseFraction(child.t);
    if (!ok(n - 1, C, s)) throw new Error("C6 child");
    const x = mul(q(M), s);
    const k = (2n * x.n + x.d) / (2n * x.d);
    const delta = sub(x, q(k));
    let a = s.n;
    let d = s.d;
    if (nb * (delta.n < 0n ? -delta.n : delta.n) < delta.d) {
      a = nb * k + (delta.n >= 0n ? 1n : -1n);
      d = nb * M;
    }
    const t = q(a, d);
    const gap = mul(q(nb * M), absQ(sub(t, s)));
    if (cmp(gap, ONE) > 0) throw new Error("C6 displacement");
    info.index = i + 1;
    info.M = intStr(M);
    info.M2 = intStr(M2);
    info.s = qtext(s);
    info.child = child.stage;
    info.k = intStr(k);
    info.raw = [intStr(a), intStr(d)];
    yield t;
  }
}

function parseFraction(text: string): Q {
  if (text.includes("/")) {
    const [ns, ds] = text.split("/");
    return q(BigInt(ns), BigInt(ds));
  }
  return q(BigInt(text));
}

export function validateInput(n: number, V: bigint[], control = false) {
  if (!Number.isInteger(n) || n < 2 || V.length !== (control ? n : n - 1)) {
    throw new Error("N ≥ 2，正式域恰好 N−1 個非零速度；對照域才是 N 行");
  }
  if (V.some((v) => v === 0n)) throw new Error("速度必須是非零整數");
}

export type SolveOpts = {
  control?: boolean;
  terminalOnly?: boolean;
  mode?: string;
  audit?: string[] | null;
  limit?: number | null;
  depth?: number;
};

export function solve(n: number, V: bigint[], opts: SolveOpts = {}): Cert {
  const control = !!opts.control;
  let mode = opts.mode ?? "default";
  if (opts.terminalOnly || control) mode = "terminal";
  const stages = opts.audit != null ? opts.audit : MODES[mode];
  if (!stages) throw new Error(`unknown mode ${mode}`);
  if (opts.audit != null) mode = "audit/" + stages.join(",");
  validateInput(n, V, control);
  let g = 0n;
  for (const v of V) g = gcd(g, v);
  const Uset = new Set<bigint>();
  for (const v of V) Uset.add((v < 0n ? -v : v) / g);
  const U = [...Uset].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const counts: Record<string, number> = {};
  const history: Record<string, TraceInfo> = {};
  const base = {
    version: VERSION,
    mode,
    domain: control ? "CONTROL" : "OMEGA",
    N: n,
    V: V.map(intStr),
    gcd: intStr(g),
    normalized: U.map(intStr),
    checks: counts,
    trace: history,
  } as const;

  const yes = (t: Q, stage: string): Cert | null => {
    const rows = residues(n, V, t);
    if (!(t.n > 0n && t.n < t.d) || rows.some((row) => BigInt(row[3]) < 0n)) return null;
    history[stage].reason = "hit";
    return { ...base, status: "YES", stage, t: qtext(t), a: intStr(t.n), D: intStr(t.d), D3: rows };
  };

  const seen = new Set<string>();
  for (const stage of stages) {
    if (stage === "R5") break;
    counts[stage] = 0;
    const info: TraceInfo = {};
    history[stage] = info;
    if ((PREFIX as readonly string[]).includes(stage)) {
      for (const raw of proposals(n, U, stage)) {
        let z = mod1(raw);
        z = minQ(z, sub(ONE, z));
        const id = key(z);
        if (seen.has(id) || eq(z, ZERO)) continue;
        seen.add(id);
        counts[stage] += 1;
        const ans = yes(div(z, q(g)), stage);
        if (ans) return ans;
      }
    } else {
      for (const t of extra(n, V, stage, info, opts.depth ?? 0, solve)) {
        counts[stage] += 1;
        const ans = yes(t, stage);
        if (ans) return ans;
      }
      if (counts[stage] && ["C2", "C4", "C5", "C6", "G1"].includes(stage)) {
        throw new Error("candidate theorem mismatch");
      }
    }
    if (info.reason == null) info.reason = counts[stage] ? "miss" : "skip";
  }

  if (opts.audit != null && !stages.includes("R5")) {
    return { ...base, status: "NEXT", stage: stages.length ? stages[stages.length - 1] : "none" };
  }

  let x = ZERO;
  const chain: string[][] = [];
  counts.R5 = 0;
  history.R5 = {};
  const limit = opts.limit ?? null;
  while (le(x, HALF)) {
    if (limit != null && counts.R5 >= limit) {
      history.R5.reason = "limit";
      return { ...base, status: "INCOMPLETE", stage: "R5" };
    }
    counts.R5 += 1;
    const { end, owner } = furthest(n, U, x);
    if (end === null) {
      const ans = yes(div(x, q(g)), "R5");
      if (!ans) throw new Error("inconsistent normalized witness");
      return ans;
    }
    if (le(end, x)) throw new Error("non-increasing exit");
    chain.push([intStr(owner![0]), intStr(owner![1])]);
    x = end;
  }
  history.R5.reason = "covered";
  return { ...base, status: "NO", stage: "R5", chain };
}
