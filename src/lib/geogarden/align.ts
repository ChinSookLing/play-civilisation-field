/** Astrology-page alignment. Not a runner certificate. */
import { add, cmp, eq, mod1, mul, q, qstr, qtext, sub, type Q } from "./rational.ts";

export type Body = { id: string; phase: Q; speed: bigint };

export type AlignResult =
  | { status: "ALIGNED"; t: string; phase: string; ids: string[] }
  | { status: "ALWAYS_ALIGNED"; t: "0/1"; phase: string; ids: string[] }
  | { status: "NO_ALIGNMENT_IN_WINDOW" }
  | { status: "INCOMPLETE" };

export function phaseAt(b: Body, t: Q): Q {
  return mod1(add(b.phase, mul(q(b.speed), t)));
}

function divDiff(num: Q, diff: bigint): Q {
  return q(num.n, num.d * diff);
}

/**
 * Walk meeting times of the closest speed pair from earliest to latest.
 * Each candidate is checked as it is generated. A cancel hook returns INCOMPLETE,
 * which is not a "no alignment" answer.
 */
export function alignBodies(bodies: Body[], hooks?: { cancelled?: () => boolean }): AlignResult {
  if (bodies.length < 2) return { status: "INCOMPLETE" };
  const ids = bodies.map((b) => b.id);
  if (new Set(ids).size !== ids.length) return { status: "INCOMPLETE" };
  const s0 = bodies[0].speed;
  if (bodies.every((b) => b.speed === s0)) {
    const p0 = bodies[0].phase;
    if (bodies.every((b) => eq(b.phase, p0))) {
      return { status: "ALWAYS_ALIGNED", t: "0/1", phase: qtext(p0), ids };
    }
    return { status: "NO_ALIGNMENT_IN_WINDOW" };
  }
  let bi = -1;
  let bj = -1;
  let best: bigint | null = null;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const d = bodies[i].speed - bodies[j].speed;
      const ad = d < 0n ? -d : d;
      if (ad !== 0n && (best === null || ad < best)) {
        best = ad;
        bi = i;
        bj = j;
      }
    }
  }
  if (best === null || bi < 0 || bj < 0) return { status: "NO_ALIGNMENT_IN_WINDOW" };
  const i = bodies[bi];
  const j = bodies[bj];
  const diff = i.speed - j.speed;
  if (diff === 0n) return { status: "NO_ALIGNMENT_IN_WINDOW" };
  const delta = sub(i.phase, j.phase);
  const span = add(delta, q(diff));
  const lo = cmp(delta, span) <= 0 ? delta : span;
  const hi = cmp(delta, span) <= 0 ? span : delta;
  let k0 = lo.n / lo.d;
  if (lo.n % lo.d !== 0n && lo.n < 0n) k0 -= 1n;
  if (cmp(q(k0), lo) < 0) k0 += 1n;
  let k1 = hi.n / hi.d;
  if (hi.n % hi.d !== 0n && hi.n < 0n) k1 -= 1n;
  const forward = diff > 0n;
  let k = forward ? k0 : k1;
  const end = forward ? k1 : k0;
  const step = forward ? 1n : -1n;
  let guard = 0;
  while (forward ? k <= end : k >= end) {
    if ((guard++ & 1023) === 0 && hooks?.cancelled?.()) return { status: "INCOMPLETE" };
    const t = divDiff(sub(q(k), delta), diff);
    if (t.n > 0n && t.n <= t.d) {
      const p0 = phaseAt(bodies[0], t);
      if (bodies.every((b) => eq(phaseAt(b, t), p0))) {
        return { status: "ALIGNED", t: qtext(t), phase: qtext(p0), ids };
      }
    }
    k += step;
  }
  return { status: "NO_ALIGNMENT_IN_WINDOW" };
}

export function parseBodies(rows: { id: string; phase: string; speed: string }[]): Body[] | string {
  const out: Body[] = [];
  for (const row of rows) {
    if (!row.id.trim()) return "代號不能空";
    let phase: Q;
    let speed: bigint;
    try {
      phase = qstr(row.phase);
      if (phase.n < 0n || phase.n >= phase.d) return `${row.id} 的起始方位要在 [0,1)`;
      if (!/^-?(0|[1-9]\d*)$/.test(row.speed.trim())) return `${row.id} 的速度要是整數`;
      speed = BigInt(row.speed.trim());
    } catch {
      return `${row.id} 的數字讀不了`;
    }
    out.push({ id: row.id.trim(), phase, speed });
  }
  if (out.length < 2 || out.length > 8) return "星象頁用 2 到 8 顆";
  if (new Set(out.map((b) => b.id)).size !== out.length) return "代號要唯一";
  return out;
}
