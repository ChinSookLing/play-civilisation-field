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

export function alignBodies(bodies: Body[]): AlignResult {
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
  let bi = 0;
  let bj = 1;
  let best = bodies[0].speed > bodies[1].speed ? bodies[0].speed - bodies[1].speed : bodies[1].speed - bodies[0].speed;
  if (best === 0n) best = 1n << 30n;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const d = bodies[i].speed - bodies[j].speed;
      const ad = d < 0n ? -d : d;
      if (ad !== 0n && ad < best) {
        best = ad;
        bi = i;
        bj = j;
      }
    }
  }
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
  const times: Q[] = [];
  for (let k = k0; k <= k1; k++) {
    const t = divDiff(sub(q(k), delta), diff);
    if (t.n > 0n && t.n <= t.d) times.push(t);
  }
  times.sort((a, b) => cmp(a, b));
  const seen = new Set<string>();
  for (const t of times) {
    const id = `${t.n}/${t.d}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const p0 = phaseAt(bodies[0], t);
    if (bodies.every((b) => eq(phaseAt(b, t), p0))) {
      return { status: "ALIGNED", t: qtext(t), phase: qtext(p0), ids };
    }
  }
  return { status: "NO_ALIGNMENT_IN_WINDOW" };
}

function divDiff(num: Q, diff: bigint): Q {
  return q(num.n, num.d * diff);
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
