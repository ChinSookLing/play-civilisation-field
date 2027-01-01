/** Exact rationals. Never round through floating point. */

export type Q = { n: bigint; d: bigint };

export function gcd(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function q(n: bigint, d: bigint = 1n): Q {
  if (d === 0n) throw new Error("zero denominator");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export function qi(n: number | bigint): Q {
  return q(BigInt(n), 1n);
}

export function qstr(s: string): Q {
  const t = s.trim();
  const m = /^(-?(?:0|[1-9]\d*))(?:\/(-?(?:0|[1-9]\d*)))?$/.exec(t);
  if (!m) throw new Error(`not a fraction: ${s}`);
  const n = BigInt(m[1]);
  const d = m[2] ? BigInt(m[2]) : 1n;
  if (d === 0n) throw new Error("zero denominator");
  return q(n, d);
}

export function qtext(a: Q): string {
  return a.d === 1n ? a.n.toString() : `${a.n}/${a.d}`;
}

export function add(a: Q, b: Q): Q {
  return q(a.n * b.d + b.n * a.d, a.d * b.d);
}
export function sub(a: Q, b: Q): Q {
  return q(a.n * b.d - b.n * a.d, a.d * b.d);
}
export function mul(a: Q, b: Q): Q {
  return q(a.n * b.n, a.d * b.d);
}
export function div(a: Q, b: Q): Q {
  return q(a.n * b.d, a.d * b.n);
}
export function neg(a: Q): Q {
  return q(-a.n, a.d);
}
export function absQ(a: Q): Q {
  return a.n < 0n ? neg(a) : a;
}

export function cmp(a: Q, b: Q): number {
  const d = a.n * b.d - b.n * a.d;
  return d < 0n ? -1 : d > 0n ? 1 : 0;
}
export function lt(a: Q, b: Q) {
  return cmp(a, b) < 0;
}
export function le(a: Q, b: Q) {
  return cmp(a, b) <= 0;
}
export function eq(a: Q, b: Q) {
  return cmp(a, b) === 0;
}
export function minQ(a: Q, b: Q) {
  return le(a, b) ? a : b;
}
export function maxQ(a: Q, b: Q) {
  return le(a, b) ? b : a;
}

export const ZERO = q(0n);
export const ONE = q(1n);
export const HALF = q(1n, 2n);

/** Fractional part in [0, 1). */
export function mod1(a: Q): Q {
  const fl = floor(a);
  return sub(a, q(fl));
}

export function floor(a: Q): bigint {
  let fl = a.n / a.d;
  if (a.n % a.d !== 0n && a.n < 0n) fl -= 1n;
  return fl;
}

export function key(a: Q): string {
  return `${a.n}/${a.d}`;
}

/** Last-step display coordinate only. Refuses values outside the safe integer range. */
export function unitFloat(a: Q): number {
  if (a.n > BigInt(Number.MAX_SAFE_INTEGER) || a.d > BigInt(Number.MAX_SAFE_INTEGER) || a.n < -BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("此装置未支援");
  }
  return Number(a.n) / Number(a.d);
}

export function mod(a: bigint, m: bigint): bigint {
  if (m <= 0n) throw new Error("bad modulus");
  const r = a % m;
  return r < 0n ? r + m : r;
}

export function modInverse(a: bigint, m: bigint): bigint {
  let t = 0n;
  let newt = 1n;
  let r = m;
  let newr = mod(a, m);
  while (newr !== 0n) {
    const quot = r / newr;
    const nt = newt;
    newt = t - quot * newt;
    t = nt;
    const nr = newr;
    newr = r - quot * newr;
    r = nr;
  }
  if (r !== 1n) throw new Error("not invertible");
  if (t < 0n) t += m;
  return t;
}

export function intStr(v: bigint): string {
  return v.toString();
}
