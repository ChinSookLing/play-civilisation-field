/** Display arithmetic for the clock. Integers only; no second division by g. */
import { add, mod, mod1, mul, q, type Q } from "./rational.ts";

export type Seat = {
  index: number;
  v: bigint;
  r: bigint;
  z: bigint;
  delta: bigint;
  pos: Q;
  arc: Q;
};

export function atTime(n: number, speeds: readonly bigint[], t: Q, rows?: readonly number[]): Seat[] {
  const nb = BigInt(n);
  return speeds.map((v, i) => {
    const r = mod(t.n * v, t.d);
    const z = r <= t.d - r ? r : t.d - r;
    return {
      index: rows?.[i] ?? i + 1,
      v,
      r,
      z,
      delta: nb * z - t.d,
      pos: q(r, t.d),
      arc: q(z, t.d),
    };
  });
}

export function moved(phase: Q, speed: bigint, t: Q): Q {
  return mod1(add(phase, mul(q(speed), t)));
}

export type Read =
  | { ok: true; n: number; V: bigint[]; rows: number[] }
  | { ok: false; field: string; detail: string };

function pieces(text: string): string[] {
  return text
    .split(/[\s,，]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function oneInt(token: string, field: string): bigint | Read {
  if (!/^-?(0|[1-9]\d*)$/.test(token)) return { ok: false, field, detail: `${field} 不是整數` };
  return BigInt(token);
}

export function readRunner(nText: string, speedText: string, absolute: boolean, refLine: string): Read {
  const nt = nText.trim();
  if (!/^[1-9]\d*$/.test(nt)) return { ok: false, field: "N", detail: "人數要是正整數" };
  if (nt.length > 15 || !Number.isSafeInteger(Number(nt))) return { ok: false, field: "N", detail: "此裝置未支援" };
  const n = Number(nt);
  if (n < 2) return { ok: false, field: "N", detail: "人數至少 2" };
  const tokens = pieces(speedText);
  const speeds: bigint[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const got = oneInt(tokens[i], `第 ${i + 1} 個速度`);
    if (typeof got !== "bigint") return got;
    speeds.push(got);
  }
  if (absolute) {
    if (speeds.length !== n) {
      return { ok: false, field: "V", detail: `絕對速度要有 ${n} 個，收到 ${speeds.length} 個。這不是 NO。` };
    }
    if (!/^[1-9]\d*$/.test(refLine.trim()) || Number(refLine) > n) {
      return { ok: false, field: "ref", detail: "要指定參考者是第幾行" };
    }
    const refAt = Number(refLine) - 1;
    const ref = speeds[refAt];
    const V: bigint[] = [];
    const rows: number[] = [];
    for (let i = 0; i < speeds.length; i++) {
      if (i === refAt) continue;
      const rel = speeds[i] - ref;
      if (rel === 0n) {
        return { ok: false, field: `V[${i}]`, detail: `第 ${i + 1} 行與參考者同速，相對速度為 0。拒收，沒有 NO。` };
      }
      V.push(rel);
      rows.push(i + 1);
    }
    return { ok: true, n, V, rows };
  }
  if (speeds.length === n) {
    return { ok: false, field: "V", detail: `正式域要 ${n - 1} 個相對速度，收到 ${n} 個。這不是 NO。` };
  }
  if (speeds.length !== n - 1) {
    return { ok: false, field: "V", detail: `正式域恰好 ${n - 1} 個非零相對速度，收到 ${speeds.length} 個。這不是 NO。` };
  }
  for (let i = 0; i < speeds.length; i++) {
    if (speeds[i] === 0n) return { ok: false, field: `V[${i}]`, detail: `第 ${i + 1} 個速度是 0。拒收，沒有 NO。` };
  }
  return { ok: true, n, V: speeds, rows: speeds.map((_, i) => i + 1) };
}
