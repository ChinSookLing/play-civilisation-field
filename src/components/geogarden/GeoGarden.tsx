import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Download, Minus, Pause, Play, Plus, RotateCcw, SkipForward, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dial, type Marker } from "@/components/geogarden/Dial";
import { alignBodies, parseBodies, phaseAt, type AlignResult, type Body } from "@/lib/geogarden/align";
import { q, qstr, qtext, unitFloat, ZERO, type Q } from "@/lib/geogarden/rational";
import { solve, type Cert, type SolveOpts } from "@/lib/geogarden/route";
import { chainPoints, verifyCertificate, type Verdict } from "@/lib/geogarden/verify";
import { atTime, readRunner, type Seat } from "@/lib/geogarden/view";

const ORDER = ["R1", "R2", "R3", "R4", "C1", "C2", "C3", "C4", "C5", "C6", "R5"];
const REASON: Record<string, string> = {
  skip: "略過",
  miss: "未中",
  hit: "命中",
  covered: "鏈已越過半圈",
  limit: "額度用盡，下傳",
  inapplicable: "不適用，下傳",
};
const FIELD = "mt-1 h-11 w-full min-w-0 max-w-full rounded-sm border border-line bg-bg px-3 font-mono text-sm text-fg";

type Place = "start" | "playing" | "paused" | "cert" | "free";
type Rate = 0.25 | 1 | 4;

const STAR_EXAMPLE = [
  { id: "A", phase: "0/1", speed: "3" },
  { id: "B", phase: "1/4", speed: "2" },
  { id: "C", phase: "1/2", speed: "1" },
];

function reasonText(reason: unknown) {
  return typeof reason === "string" ? (REASON[reason] ?? "下傳") : "下傳";
}

function fieldLine(field: string, detail: string) {
  if (!field || detail.startsWith(field)) return detail;
  return `${field}：${detail}`;
}

function mergedSpeeds(V: readonly bigint[]): string | null {
  const tally = new Map<string, number>();
  for (const v of V) {
    const key = (v < 0n ? -v : v).toString();
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }
  const repeated = [...tally.entries()].filter(([, n]) => n > 1);
  if (repeated.length === 0) return null;
  return `速度 ${repeated.map(([k, n]) => `${k} 出現 ${n} 次`).join("，")}。正規化時已合併成一項。圓圖和表仍按原來的每一行顯示。`;
}

function useReduce() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setOn(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return on;
}

function download(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function safeUnit(value: Q): number | null {
  try {
    return unitFloat(value);
  } catch {
    return null;
  }
}

function Clock({
  target,
  reduce,
  place,
  setPlace,
  time,
  setTime,
  rate,
  setRate,
  playId,
  returnLabel,
}: {
  target: Q | null;
  reduce: boolean;
  place: Place;
  setPlace: (p: Place) => void;
  time: Q;
  setTime: (t: Q) => void;
  rate: Rate;
  setRate: (r: Rate) => void;
  playId: string;
  returnLabel: string;
}) {
  const raf = useRef(0);
  const started = useRef(0);
  const origin = useRef(0);
  const progress = useRef(0);
  const rateRef = useRef(rate);
  const placeRef = useRef(place);
  const timeRef = useRef(time);
  rateRef.current = rate;
  placeRef.current = place;
  timeRef.current = time;

  const targetKey = target ? `${target.n}/${target.d}` : "";
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    progress.current = 0;
    origin.current = 0;
  }, [targetKey]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function along(goal: Q, u: number): Q {
    if (u <= 0) return ZERO;
    if (u >= 1) return goal;
    const scale = 1_000_000n;
    const num = BigInt(Math.max(0, Math.min(999_999, Math.round(u * 1_000_000))));
    return q(num * goal.n, scale * goal.d);
  }

  function fractionAlong(goal: Q, now: Q): number {
    if (goal.n === 0n) return 1;
    if (now.n === 0n) return 0;
    const den = now.d * goal.n;
    if (den === 0n) return 0;
    const ratio = Number(now.n * goal.d) / Number(den);
    if (!Number.isFinite(ratio)) return 0;
    return Math.min(1, Math.max(0, ratio));
  }

  function snap() {
    if (!target) return;
    cancelAnimationFrame(raf.current);
    progress.current = 1;
    origin.current = 1;
    setTime(target);
    setPlace("cert");
  }

  function tick(now: number) {
    if (!target) return;
    const remain = 1 - origin.current;
    const dur = (8000 / rateRef.current) * (remain <= 0 ? 1 : remain);
    const u = origin.current + remain * ((now - started.current) / dur);
    if (remain <= 0 || now - started.current >= dur || u >= 1) {
      snap();
      return;
    }
    progress.current = u;
    setTime(along(target, u));
    raf.current = requestAnimationFrame(tick);
  }

  function go(fromZero: boolean) {
    if (!target) return;
    if (reduce || target.n === 0n) {
      snap();
      return;
    }
    const here =
      fromZero || placeRef.current === "cert" || placeRef.current === "start"
        ? 0
        : fractionAlong(target, timeRef.current);
    origin.current = here >= 1 ? 0 : here;
    progress.current = origin.current;
    started.current = performance.now();
    setPlace("playing");
    if (here === 0) setTime(ZERO);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(raf.current);
    if (placeRef.current === "playing") {
      origin.current = progress.current;
      setPlace("paused");
    }
  }

  function drag(step: number) {
    if (!target) return;
    cancelAnimationFrame(raf.current);
    const u = step / 100000;
    progress.current = u;
    origin.current = u;
    if (step >= 100000) {
      snap();
      return;
    }
    setTime(along(target, u));
    setPlace(step === 0 ? "start" : "free");
  }

  function changeRate(next: Rate) {
    rateRef.current = next;
    if (placeRef.current === "playing" && target) {
      origin.current = fractionAlong(target, timeRef.current);
      started.current = performance.now();
    }
    setRate(next);
  }

  const stepNow = target ? Math.round(fractionAlong(target, time) * 100000) : 0;
  const unsupported = false;

  return (
    <div className="sticky top-0 z-10 mt-4 bg-bg pb-2">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">目前時刻</p>
          <p className="font-display text-4xl text-fg">{qtext(time)}</p>
        </div>
        {place === "free" && <p className="text-sm text-accent">自由預覽</p>}
        {place === "playing" && rate === 4 && <p className="text-sm text-muted">抽幀預覽</p>}
        {unsupported && <p className="text-sm text-fg">此裝置未支援</p>}
      </div>
      <label className="mt-3 block text-sm text-muted">
        時間軸
        <input
          className="mt-2 h-11 w-full"
          type="range"
          min={0}
          max={100000}
          step={1}
          value={stepNow}
          disabled={!target || unsupported}
          aria-label="時間軸"
          onChange={(e) => drag(Number(e.target.value))}
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button id={playId} type="button" variant="solid" disabled={!target} onClick={() => (place === "playing" ? pause() : go(false))}>
          {place === "playing" ? <Pause className="size-4" /> : <Play className="size-4" />}
          {place === "playing" ? "暫停" : "出發"}
        </Button>
        <Button type="button" disabled={!target} onClick={() => go(true)}>
          <RotateCcw className="size-4" />
          重播
        </Button>
        <Button type="button" disabled={!target} onClick={snap}>
          <SkipForward className="size-4" />
          跳至結果
        </Button>
        {place === "free" && (
          <Button type="button" onClick={snap}>
            回到{returnLabel}
          </Button>
        )}
        {([0.25, 1, 4] as const).map((r) => (
          <Button key={r} type="button" variant={rate === r ? "solid" : "ghost"} onClick={() => changeRate(r)}>
            {r}×
          </Button>
        ))}
      </div>
    </div>
  );
}

function Outcome({ delta }: { delta: bigint }) {
  if (delta === 0n) return <span className="text-accent">剛好</span>;
  if (delta > 0n)
    return (
      <span className="inline-flex items-center gap-1">
        <Check className="size-4" aria-hidden />
        通過
      </span>
    );
  return <span>太近</span>;
}

function StageStrip({ cert }: { cert: Cert }) {
  const order = cert.mode === "terminal" ? ["R5"] : ORDER;
  const supported = Object.values(cert.checks).every((n) => Number.isSafeInteger(n));
  if (!supported) return <p>此裝置未支援</p>;
  return (
    <ol className="mt-3 flex min-w-0 flex-wrap gap-2">
      {order.map((stage) => {
        const tried = Object.prototype.hasOwnProperty.call(cert.checks, stage);
        return (
          <li key={stage} className={tried ? "rounded-sm border border-line px-2 py-1 text-sm text-fg" : "rounded-sm border border-line px-2 py-1 text-sm text-faint"}>
            {stage}
            {tried ? ` ${cert.checks[stage]} ${reasonText(cert.trace?.[stage]?.reason)}` : " 未執行"}
          </li>
        );
      })}
    </ol>
  );
}

function ChainAxis({ chain, n, active }: { chain: string[][]; n: number; active: number }) {
  const pts = chainPoints(chain, n);
  const nb = BigInt(n);
  const X = (u: number) => 28 + Math.min(1, Math.max(0, u)) * 304;
  const unit = (value: Q) => safeUnit(value);
  const yOpen = 74;
  const ySolid = 46;
  const half = q(1n, 2n);
  const final = pts[pts.length - 1];
  const crossed = final != null && cmpQ(final, half) > 0;
  const bars = chain.map((pair, i) => {
    const w = BigInt(pair[0]);
    const k = BigInt(pair[1]);
    return { i, a: unit(q(nb * k - 1n, nb * w)), b: unit(q(nb * k + 1n, nb * w)) };
  });
  const solids = pts.map((p, i) => ({ i, u: unit(p), last: i === pts.length - 1 }));

  function firstHalf(a: number, b: number): [number, number] | null {
    const lo = Math.max(0, Math.min(a, b));
    const hi = Math.min(0.5, Math.max(a, b));
    if (hi - lo < 0.004) return null;
    return [lo, hi];
  }

  function segment(lo: number, hi: number, y: number, accent: boolean, dashed: boolean, key: string) {
    const x1 = X(lo);
    const x2 = X(hi);
    const pad = Math.min(8, Math.max(0, (x2 - x1) / 3));
    if (x2 - x1 <= pad * 2) return null;
    return (
      <line
        key={key}
        x1={x1 + pad}
        y1={y}
        x2={x2 - pad}
        y2={y}
        className={accent ? "stroke-accent" : dashed ? "stroke-accent" : "stroke-faint"}
        strokeWidth={accent ? 6 : 3}
        strokeLinecap="butt"
        strokeDasharray={dashed ? "3 3" : undefined}
        opacity={dashed ? 0.9 : 1}
      />
    );
  }

  return (
    <div className="mt-3">
      <svg viewBox="0 0 360 112" className="h-auto w-full" role="img" aria-label="正規化時間軸">
        <line x1="28" y1={yOpen} x2="332" y2={yOpen} className="stroke-line-strong" strokeWidth="1.5" />
        {[
          [0, "0"],
          [0.5, "1/2"],
          [1, "1"],
        ].map(([mark, label]) => {
          const x = X(Number(mark));
          return (
            <g key={String(label)}>
              <line x1={x} y1={yOpen - 6} x2={x} y2={yOpen + 6} className="stroke-fg" strokeWidth="1.5" />
              <text x={x} y="100" textAnchor="middle" fontSize="12" className="fill-muted font-mono">
                {label}
              </text>
            </g>
          );
        })}
        <text x={X(0.75)} y="18" textAnchor="middle" fontSize="12" className="fill-accent font-mono">
          鏡射
        </text>
        {bars.map((bar) => {
          if (bar.a == null || bar.b == null) return null;
          const on = bar.i === active;
          const lo = Math.max(0, Math.min(bar.a, bar.b));
          const hi = Math.min(1, Math.max(bar.a, bar.b));
          const front = firstHalf(bar.a, bar.b);
          const ends = [bar.a, bar.b].filter((end) => end >= 0 && end <= 1);
          return (
            <g key={`gap-${bar.i}`}>
              {hi - lo >= 0.004 && segment(lo, hi, yOpen, on, false, `real-${bar.i}`)}
              {front && segment(1 - front[1], 1 - front[0], yOpen, false, true, `mir-${bar.i}`)}
              {ends.map((end, j) => (
                <circle key={`h-${j}`} cx={X(end)} cy={yOpen} r="5" className="fill-bg stroke-fg" strokeWidth="1.5" />
              ))}
              {ends.map((end, j) =>
                end <= 0.5 ? (
                  <circle key={`mh-${j}`} cx={X(1 - end)} cy={yOpen} r="5" className="fill-bg stroke-accent" strokeWidth="1.5" />
                ) : null,
              )}
            </g>
          );
        })}
        {solids.map((pt) => {
          if (pt.u == null) return null;
          const x = X(pt.u);
          return (
            <g key={`pt-${pt.i}`}>
              <line x1={x} y1={ySolid} x2={x} y2={yOpen - 8} className="stroke-faint" strokeWidth="1" />
              <circle cx={x} cy={ySolid} r={pt.last && crossed ? 5.5 : 4.5} className={pt.last && crossed ? "fill-accent" : "fill-fg"} />
              {pt.u <= 0.5 && (
                <>
                  <line x1={X(1 - pt.u)} y1={ySolid} x2={X(1 - pt.u)} y2={yOpen - 8} className="stroke-accent" strokeWidth="1" />
                  <circle cx={X(1 - pt.u)} cy={ySolid} r="4.5" className="fill-bg stroke-accent" strokeWidth="1.5" />
                </>
              )}
            </g>
          );
        })}
      </svg>
      <p className="text-sm text-muted">下層是開區間，端點空心。上層是交接點，實心，不蓋住空心端點。前半圈整段鏡射到後半圈。</p>
    </div>
  );
}
function cmpQ(a: Q, b: Q) {
  const d = a.n * b.d - b.n * a.d;
  return d < 0n ? -1 : d > 0n ? 1 : 0;
}

function ChainList({
  chain,
  n,
  active,
  onPick,
  caption,
}: {
  chain: string[][];
  n: number;
  active: number;
  onPick: (i: number) => void;
  caption?: string;
}) {
  const pts = chainPoints(chain, n);
  return (
    <div>
      <p className="font-mono text-sm text-fg">正規化時間 x：{pts.map((p) => qtext(p)).join(" → ")}</p>
      <ChainAxis chain={chain} n={n} active={active} />
      <ol className="mt-3 grid gap-2">
        {chain.map((pair, i) => {
          const on = i === active;
          return (
            <li key={`${i}-${pair[0]}-${pair[1]}`}>
              <button
                type="button"
                className={on ? "w-full rounded-sm border border-line-strong px-3 py-2 text-left font-mono text-sm" : "w-full rounded-sm border border-line px-3 py-2 text-left font-mono text-sm text-muted"}
                onClick={() => onPick(i)}
              >
                第 {i + 1} 棒　速度 {pair[0]}　圈號 {pair[1]}　{qtext(pts[i])} → {qtext(pts[i + 1])}
              </button>
            </li>
          );
        })}
      </ol>
      {caption && <p className="mt-2 text-sm text-muted">{caption}</p>}
    </div>
  );
}

function ControlBoard({ enabled }: { enabled: boolean }) {
  const cert = useMemo(() => solve(4, [1n, 3n, 4n, 7n], { control: true }), []);
  const verdict = useMemo(
    () => verifyCertificate(cert, { N: 4, V: ["1", "3", "4", "7"], domain: "CONTROL" }),
    [cert],
  );
  const [bar, setBar] = useState(0);
  const [dropped, setDropped] = useState<Verdict | null>(null);
  const chain = cert.chain ?? [];

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (typingTarget(e.target)) return;
      if (e.code === "ArrowRight") {
        e.preventDefault();
        setBar((i) => Math.min(chain.length - 1, i + 1));
      }
      if (e.code === "ArrowLeft") {
        e.preventDefault();
        setBar((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, chain.length]);

  return (
    <section className="mt-6 rounded-md border border-line bg-surface p-4">
      <h2 className="font-display text-2xl">退出鏈示範</h2>
      <p className="mt-2 text-sm text-fg">多一行的控制實驗，不屬於四人合法輸入。</p>
      <p className="mt-1 text-sm text-muted">鎖定 N = 4，門檻 1/4，速度 1、3、4、7。checks.R5 = {cert.checks.R5 ?? "—"}。這一板不接收匯入，正式頁也不會改過來。</p>
      {verdict.ok && verdict.kind === "NO" ? (
        <p className="mt-2 text-sm">五棒通過獨立驗收。</p>
      ) : (
        <p className="mt-2 text-sm">驗收未過。</p>
      )}
      <div className="mt-3">
        <ChainList
          chain={chain}
          n={4}
          active={bar}
          onPick={setBar}
          caption="第四棒：11/28 < 5/12 < 13/28。當前棒次只按棒號標出；速度 4 出現兩次，不會一起亮。"
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" onClick={() => setBar((i) => Math.min(chain.length - 1, i + 1))}>
          下一棒
        </Button>
        <Button
          type="button"
          onClick={() => {
            const copy = structuredClone(cert);
            copy.chain = (copy.chain ?? []).slice(0, -1);
            setDropped(verifyCertificate(copy, { N: 4, V: ["1", "3", "4", "7"], domain: "CONTROL" }));
          }}
        >
          試刪末棒
        </Button>
      </div>
      {dropped && !dropped.ok && (
        <p className="mt-2 text-sm">
          刪去末棒後拒收：{dropped.field}。{dropped.detail}
        </p>
      )}
    </section>
  );
}

function openWorker() {
  return new Worker(new URL("../../lib/geogarden/solve.worker.ts", import.meta.url), { type: "module" });
}

function typingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  const tag = el?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || el?.getAttribute("role") === "button";
}

function seatsOf(n: number, speeds: bigint[], time: Q, rows?: number[]): Seat[] {
  if (time.d === 0n) return [];
  return atTime(n, speeds, time, rows);
}

function StarPanel({
  active,
  suspendRef,
}: {
  active: boolean;
  suspendRef: MutableRefObject<(() => void) | null>;
}) {
  const reduce = useReduce();
  const [rows, setRows] = useState(STAR_EXAMPLE);
  const [hit, setHit] = useState<AlignResult | { status: "BAD"; detail: string } | { status: "PENDING" } | null>(null);
  const [bodies, setBodies] = useState<Body[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>("start");
  const [time, setTime] = useState<Q>(ZERO);
  const [rate, setRate] = useState<Rate>(1);
  const req = useRef(0);
  const worker = useRef<Worker | null>(null);

  function dropWorker() {
    worker.current?.terminate();
    worker.current = null;
  }

  function clearHit() {
    req.current += 1;
    dropWorker();
    setHit(null);
    setBodies(null);
    setPicked(null);
    setPlace("start");
    setTime(ZERO);
  }

  function cancelAlign() {
    req.current += 1;
    dropWorker();
    setHit({ status: "INCOMPLETE" });
    setBodies(null);
    setPicked(null);
    setPlace("start");
    setTime(ZERO);
  }

  const target = useMemo(() => {
    if (!hit || hit.status === "PENDING" || hit.status === "BAD") return null;
    if (hit.status === "ALIGNED") return qstr(hit.t);
    if (hit.status === "ALWAYS_ALIGNED") return ZERO;
    return null;
  }, [hit]);

  suspendRef.current = clearHit;

  function load(next: typeof STAR_EXAMPLE) {
    clearHit();
    setRows(next);
  }

  function forecast() {
    const parsed = parseBodies(rows);
    if (typeof parsed === "string") {
      req.current += 1;
      dropWorker();
      setHit({ status: "BAD", detail: parsed });
      setBodies(null);
      setPlace("start");
      setTime(ZERO);
      return;
    }
    const id = ++req.current;
    dropWorker();
    setHit({ status: "PENDING" });
    setBodies(null);
    setPicked(null);
    setPlace("start");
    setTime(ZERO);
    const finish = (aligned: AlignResult) => {
      if (id !== req.current) return;
      setBodies(parsed);
      setHit(aligned);
      if (aligned.status === "ALWAYS_ALIGNED") {
        setTime(ZERO);
        setPlace("cert");
      }
    };
    try {
      const w = openWorker();
      worker.current = w;
      w.onmessage = (ev: MessageEvent<{ requestId: number; align?: AlignResult; error?: string }>) => {
        if (ev.data.requestId !== id) return;
        if (!ev.data.align) {
          setHit({ status: "BAD", detail: "尚未完成" });
          return;
        }
        finish(ev.data.align);
      };
      w.onerror = () => {
        if (id !== req.current) return;
        setHit({ status: "BAD", detail: "尚未完成" });
      };
      w.postMessage({ kind: "align", requestId: id, rows });
    } catch {
      setTimeout(() => {
        try {
          finish(alignBodies(parsed, { cancelled: () => id !== req.current }));
        } catch {
          if (id === req.current) setHit({ status: "BAD", detail: "尚未完成" });
        }
      }, 0);
    }
  }

  const previewBodies = useMemo(() => {
    const parsed = parseBodies(rows);
    return typeof parsed === "string" ? null : parsed;
  }, [rows]);
  const previewRef = useRef<Body[] | null>(null);
  previewRef.current = previewBodies;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (typingTarget(e.target)) return;
      if (e.code === "Space") {
        e.preventDefault();
        document.getElementById("star-play")?.click();
      }
      const shown = bodies ?? previewRef.current;
      if (!shown) return;
      if (e.code === "ArrowDown" || e.code === "ArrowUp") {
        e.preventDefault();
        const ids = shown.map((b) => b.id);
        const at = Math.max(0, ids.indexOf(picked ?? ids[0]));
        const dir = e.code === "ArrowDown" ? 1 : -1;
        setPicked(ids[(at + dir + ids.length) % ids.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, bodies, picked]);

  const shown = bodies ?? previewBodies;
  const markers: Marker[] = (shown ?? []).map((b) => ({
    id: b.id,
    label: b.id,
    phase: phaseAt(b, time),
    tone: "star" as const,
  }));
  const showRay =
    place === "cert" && (hit?.status === "ALIGNED" || hit?.status === "ALWAYS_ALIGNED") && "phase" in (hit ?? {});
  const ray = showRay && hit && "phase" in hit ? safeUnit(qstr(hit.phase)) : null;
  const chosen = shown?.find((b) => b.id === picked);

  return (
    <div className={active ? "min-w-0" : "hidden"}>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="min-w-0">
          <Dial markers={markers} ray={ray} danger={null} selected={picked} ticks={0} onPick={setPicked} />
          <p className="text-center text-sm text-muted">12 點為 0，順時針。射線只在停格連珠時畫出。</p>
          <Clock
            target={target}
            reduce={reduce}
            place={place}
            setPlace={setPlace}
            time={time}
            setTime={setTime}
            rate={rate}
            setRate={setRate}
            playId="star-play"
            returnLabel="預告"
          />
          {chosen && (
            <p className="mt-3 font-mono text-sm">
              {chosen.id}：起始方位 {qtext(chosen.phase)} ＋ {chosen.speed.toString()} × {qtext(time)}，扣圈後{" "}
              {qtext(phaseAt(chosen, time))}
            </p>
          )}
        </section>
        <section className="min-w-0">
          <details open className="min-w-0 rounded-md border border-line bg-surface">
            <summary className="flex h-11 cursor-pointer items-center px-4 text-sm">輸入</summary>
            <div className="grid gap-3 px-4 pb-4">
              {rows.map((row, i) => (
                <div key={i} className="grid grid-cols-3 gap-2">
                  <label className="text-sm text-muted">
                    代號
                    <input
                      className={FIELD}
                      value={row.id}
                      onChange={(e) => {
                        clearHit();
                        setRows(rows.map((r, j) => (j === i ? { ...r, id: e.target.value } : r)));
                      }}
                    />
                  </label>
                  <label className="text-sm text-muted">
                    起始方位
                    <input
                      className={FIELD}
                      value={row.phase}
                      onChange={(e) => {
                        clearHit();
                        setRows(rows.map((r, j) => (j === i ? { ...r, phase: e.target.value } : r)));
                      }}
                    />
                  </label>
                  <label className="text-sm text-muted">
                    速度
                    <input
                      className={FIELD}
                      value={row.speed}
                      onChange={(e) => {
                        clearHit();
                        setRows(rows.map((r, j) => (j === i ? { ...r, speed: e.target.value } : r)));
                      }}
                    />
                  </label>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  disabled={rows.length >= 8}
                  onClick={() => {
                    clearHit();
                    const used = new Set(rows.map((r) => r.id));
                    const id = "ABCDEFGH".split("").find((ch) => !used.has(ch)) ?? String(rows.length + 1);
                    setRows([...rows, { id, phase: "0/1", speed: "0" }]);
                  }}
                >
                  <Plus className="size-4" />
                  加一顆
                </Button>
                <Button
                  type="button"
                  disabled={rows.length <= 2}
                  onClick={() => {
                    clearHit();
                    setRows(rows.slice(0, -1));
                  }}
                >
                  <Minus className="size-4" />
                  減一顆
                </Button>
              </div>
            </div>
          </details>
          <div className="mt-3 flex w-full min-w-0 flex-wrap gap-2">
            <Button type="button" variant="solid" onClick={forecast}>
              預告連珠
            </Button>
            {hit?.status === "PENDING" && (
              <Button type="button" onClick={cancelAlign}>
                取消
              </Button>
            )}
            <Button type="button" onClick={() => load(STAR_EXAMPLE.map((r) => ({ ...r })))}>
              載入範例
            </Button>
            <Button type="button" onClick={() => load(STAR_EXAMPLE.map((r) => ({ ...r })))}>
              重設
            </Button>
          </div>
          <div className="mt-4" aria-live="polite">
            {hit?.status === "PENDING" && <p>計算中。可以取消。</p>}
            {hit?.status === "ALIGNED" && <p className="font-display text-3xl">下一次連珠在 {hit.t}</p>}
            {hit?.status === "ALWAYS_ALIGNED" && <p className="font-display text-3xl">一直連珠</p>}
            {hit?.status === "NO_ALIGNMENT_IN_WINDOW" && <p className="text-base">本時窗內沒有連珠</p>}
            {hit?.status === "INCOMPLETE" && <p>尚未完成</p>}
            {hit?.status === "BAD" && <p>{hit.detail}</p>}
            {hit && hit.status !== "BAD" && hit.status !== "NO_ALIGNMENT_IN_WINDOW" && "phase" in hit && (
              <p className="mt-2 text-sm text-muted">共同方位 {hit.phase}。這是星象頁的示意約定，不是跑者證書。</p>
            )}
            {hit?.status === "NO_ALIGNMENT_IN_WINDOW" && (
              <p className="mt-2 text-sm text-muted">沒有跑者 NO。落在直徑兩頭不算連珠。</p>
            )}
          </div>
          {bodies && hit && (hit.status === "ALIGNED" || hit.status === "ALWAYS_ALIGNED") && (
            <table className="mt-4 w-full text-left text-sm">
              <caption className="mb-2 text-left text-muted">停格文字表，與圓圖同一組分數。</caption>
              <thead>
                <tr className="text-muted">
                  <th className="py-2 font-medium">代號</th>
                  <th className="py-2 font-medium">起始</th>
                  <th className="py-2 font-medium">速度</th>
                  <th className="py-2 font-medium">扣圈後</th>
                </tr>
              </thead>
              <tbody>
                {bodies.map((b) => (
                  <tr key={b.id} className={picked === b.id ? "bg-raised" : undefined} onClick={() => setPicked(b.id)}>
                    <td className="py-2 font-mono">{b.id}</td>
                    <td className="py-2 font-mono">{qtext(b.phase)}</td>
                    <td className="py-2 font-mono">{b.speed.toString()}</td>
                    <td className="py-2 font-mono">{qtext(phaseAt(b, time))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}

type RunState =
  | { kind: "idle" }
  | { kind: "pending" }
  | { kind: "cancelled" }
  | { kind: "bad"; field: string; detail: string }
  | { kind: "next"; detail: string }
  | { kind: "held"; cert: Cert; verdict: Verdict; origin: "replay" | "file"; speeds: bigint[]; rows: number[] };

function RunPanel({
  active,
  suspendRef,
}: {
  active: boolean;
  suspendRef: MutableRefObject<(() => void) | null>;
}) {
  const reduce = useReduce();
  const [nText, setNText] = useState("4");
  const [speeds, setSpeeds] = useState("1, 11, 12");
  const [absolute, setAbsolute] = useState(false);
  const [refLine, setRefLine] = useState("1");
  const [mode, setMode] = useState<"default" | "terminal">("default");
  const [run, setRun] = useState<RunState>({ kind: "idle" });
  const [picked, setPicked] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>("start");
  const [time, setTime] = useState<Q>(ZERO);
  const [rate, setRate] = useState<Rate>(1);
  const [controlOpen, setControlOpen] = useState(false);
  const [chainAt, setChainAt] = useState(0);
  const req = useRef(0);
  const worker = useRef<Worker | null>(null);
  const onMsg = useRef<(msg: { requestId: number; cert?: Cert; error?: string }) => void>(() => {});

  function dropWorker() {
    worker.current?.terminate();
    worker.current = null;
  }

  function clearRun() {
    req.current += 1;
    dropWorker();
    setRun({ kind: "idle" });
    setPicked(null);
    setPlace("start");
    setTime(ZERO);
    setChainAt(0);
  }

  suspendRef.current = clearRun;

  const held = run.kind === "held" && run.verdict.ok && run.verdict.kind === "YES" ? run : null;
  const target = held?.cert.t ? qstr(held.cert.t) : null;
  const speedsNow = held?.speeds ?? [];
  const nNow = held?.cert.N ?? 0;

  function accept(
    cert: Cert,
    origin: "replay" | "file",
    speedsIn: bigint[],
    rowsIn: number[],
    snapshot: { N: number; V: string[]; mode: string },
  ) {
    const verdict = verifyCertificate(cert, { ...snapshot, domain: "OMEGA" });
    if (!verdict.ok) {
      setRun({ kind: "bad", field: verdict.field, detail: verdict.detail });
      setPlace("start");
      setTime(ZERO);
      return;
    }
    if (cert.status === "YES" || cert.status === "NO") {
      setRun({ kind: "held", cert, verdict, origin, speeds: speedsIn, rows: rowsIn });
      setPlace("start");
      setTime(ZERO);
      return;
    }
    setRun({ kind: "next", detail: cert.status === "NEXT" ? "下傳，不是無解" : "尚未完成" });
  }

  onMsg.current = (msg) => {
    if (msg.requestId !== req.current) return;
    if (!msg.cert) {
      setRun({ kind: "bad", field: "status", detail: "尚未完成" });
      return;
    }
    const parsed = readRunner(nText, speeds, absolute, refLine);
    if (!parsed.ok) {
      setRun({ kind: "bad", field: parsed.field, detail: parsed.detail });
      return;
    }
    accept(msg.cert, "replay", parsed.V, parsed.rows, { N: parsed.n, V: parsed.V.map(String), mode });
  };

  function compute() {
    const parsed = readRunner(nText, speeds, absolute, refLine);
    if (!parsed.ok) {
      req.current += 1;
      dropWorker();
      setRun({ kind: "bad", field: parsed.field, detail: parsed.detail });
      setPlace("start");
      setTime(ZERO);
      return;
    }
    const id = ++req.current;
    setRun({ kind: "pending" });
    setPicked(null);
    setPlace("start");
    setTime(ZERO);
    const opts: SolveOpts = { terminalOnly: mode === "terminal", mode: mode === "terminal" ? "terminal" : "default" };
    const job = { kind: "solve" as const, requestId: id, n: parsed.n, V: parsed.V.map(String), opts };
    dropWorker();
    try {
      const w = openWorker();
      worker.current = w;
      w.onmessage = (ev: MessageEvent<{ requestId: number; cert?: Cert; error?: string }>) => onMsg.current(ev.data);
      w.onerror = () => onMsg.current({ requestId: id, error: "尚未完成" });
      w.postMessage(job);
    } catch {
      setTimeout(() => {
        try {
          const cert = solve(parsed.n, parsed.V, opts);
          onMsg.current({ requestId: id, cert });
        } catch {
          onMsg.current({ requestId: id, error: "尚未完成" });
        }
      }, 0);
    }
  }

  function cancel() {
    req.current += 1;
    dropWorker();
    setRun({ kind: "cancelled" });
    setPlace("start");
    setTime(ZERO);
  }

  function onImport(file: File) {
    const id = ++req.current;
    dropWorker();
    const reader = new FileReader();
    reader.onload = () => {
      if (id !== req.current) return;
      try {
        const data = JSON.parse(String(reader.result)) as Record<string, unknown>;
        if (data.domain === "CONTROL") {
          setRun({ kind: "bad", field: "domain", detail: "正式頁拒收對照檔。頁面不會改去對照域。" });
          return;
        }
        const parsed = readRunner(nText, speeds, absolute, refLine);
        if (!parsed.ok) {
          setRun({ kind: "bad", field: parsed.field, detail: "輸入不齊，尚未完成。匯入只核對目前這組快照。" });
          return;
        }
        accept(data as unknown as Cert, "file", parsed.V, parsed.rows, {
          N: parsed.n,
          V: parsed.V.map(String),
          mode,
        });
      } catch {
        setRun({ kind: "bad", field: "status", detail: "尚未完成" });
      }
    };
    reader.onerror = () => {
      if (id !== req.current) return;
      setRun({ kind: "bad", field: "status", detail: "尚未完成" });
    };
    reader.readAsText(file);
  }

  useEffect(() => () => dropWorker(), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (typingTarget(e.target)) return;
      if (e.code === "Space") {
        e.preventDefault();
        document.getElementById("run-play")?.click();
      }
      if (!held) return;
      if (e.code === "ArrowDown" || e.code === "ArrowUp") {
        e.preventDefault();
        const ids = held.rows.map((row) => `r${row}`);
        const at = Math.max(0, ids.indexOf(picked ?? ids[0]));
        const dir = e.code === "ArrowDown" ? 1 : -1;
        setPicked(ids[(at + dir + ids.length) % ids.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, held, picked]);

  const dialTime = time;
  const rowIds = held?.rows ?? [];
  const liveSeats = nNow >= 2 && speedsNow.length ? seatsOf(nNow, speedsNow, dialTime, rowIds) : [];
  const certSeats: Seat[] =
    held?.cert.D3 && held.cert.D
      ? held.cert.D3.map((row, i) => {
          const denom = BigInt(held.cert.D!);
          const r = BigInt(row[1]);
          const z = BigInt(row[2]);
          return {
            index: held.rows[i] ?? i + 1,
            v: BigInt(row[0]),
            r,
            z,
            delta: BigInt(row[3]),
            pos: q(r, denom),
            arc: q(z, denom),
          };
        })
      : [];
  const previewing = place === "free" || place === "playing" || place === "paused";
  const seats = previewing ? liveSeats : certSeats.length ? certSeats : liveSeats;
  const danger = nNow >= 2 ? 1 / nNow : null;
  const denom = previewing ? dialTime.d : held?.cert.D ? BigInt(held.cert.D) : dialTime.d;
  const tickCount = place === "cert" && held?.cert.D && Number.isSafeInteger(Number(held.cert.D)) && Number(held.cert.D) <= 96 ? Number(held.cert.D) : 0;
  const dialSeats = liveSeats;
  const pickedSeat = (place === "cert" ? seats : dialSeats).find((s) => `r${s.index}` === picked);
  const marks = tickCount === 0 && pickedSeat && safeUnit(pickedSeat.pos) != null ? [safeUnit(pickedSeat.pos)!] : [];
  const markers: Marker[] = [
    { id: "ref", label: "0", phase: ZERO, tone: "ref" },
    ...dialSeats.map((s) => ({
      id: `r${s.index}`,
      label: String(s.index),
      phase: s.pos,
      tone: (s.delta === 0n ? "equal" : s.delta > 0n ? "pass" : "close") as Marker["tone"],
    })),
  ];

  const snapshotOk = readRunner(nText, speeds, absolute, refLine);
  const speedNote = run.kind === "held" ? mergedSpeeds(run.speeds) : null;

  return (
    <div className={active ? "min-w-0" : "hidden"}>
      <div className="mb-4 max-w-2xl text-sm text-muted">
        <p>這一頁在找一個時刻。參考者停在 12 點，其餘每個人用短弧量過去，都要至少隔開整圈的 1/N。</p>
        <p className="mt-2">預告後面的分數是時刻，不是門檻。N = 4 時若寫「預告 1/4」，是說在一圈的四分之一這個時刻，每個人都夠遠。門檻另寫成 1/N，剛好也是四分之一圈，兩件事數字相同，不是同一件事。</p>
        <p className="mt-2">R1 到 R4 用速度組合提候選時刻。C1 到 C6 是前面沒過時補上的候選。R5 是最後一段，走到這裡仍沒有合格時刻，才寫 NO。</p>
        <p className="mt-2">NO 只表示這一條路線沒找到。它是待複核的候選，不公告，也不代表猜想結束。</p>
        <p className="mt-2">差額是短弧減去 1/N。正數通過，零是剛好達標，負數太近。</p>
      </div>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="min-w-0">
          <Dial
            markers={markers}
            ray={null}
            danger={danger}
            selected={picked}
            ticks={tickCount}
            marks={marks}
            onPick={setPicked}
          />
          <p className="text-center text-sm text-muted">
            {nNow === 2
              ? "兩人時，對面那一點是唯一的安全點，其餘整圈都在危險區。空心刻度標出那個點。"
              : "參考者 0 固定在 12 點。淡色弧是兩側各不足 1/N 的危險區，空心刻度是邊界，邊界達標。"}
          </p>
          {held?.cert.status === "YES" && (
            <Clock
              target={target}
              reduce={reduce}
              place={place}
              setPlace={setPlace}
              time={time}
              setTime={setTime}
              rate={rate}
              setRate={setRate}
              playId="run-play"
              returnLabel="證書"
            />
          )}
          {pickedSeat && held?.cert.D && place === "cert" && (
            <p className="mt-3 font-mono text-sm">
              {pickedSeat.z.toString()}/{held.cert.D} = {qtext(pickedSeat.arc)}
              {pickedSeat.delta === 0n ? "，剛好達標" : pickedSeat.delta > 0n ? "，通過" : "，太近"}
            </p>
          )}
        </section>
        <section className="min-w-0">
          <details open className="min-w-0 rounded-md border border-line bg-surface">
            <summary className="flex h-11 cursor-pointer items-center px-4 text-sm">輸入</summary>
            <div className="grid gap-3 px-4 pb-4">
              <label className="text-sm text-muted">
                人數 N
                <input
                  className={FIELD}
                  inputMode="numeric"
                  value={nText}
                  onChange={(e) => {
                    clearRun();
                    setNText(e.target.value);
                  }}
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={absolute}
                  onChange={(e) => {
                    clearRun();
                    setAbsolute(e.target.checked);
                  }}
                />
                絕對速度。先指定參考者，減去其速度後再驗。
              </label>
              {absolute && (
                <label className="text-sm text-muted">
                  參考者是第幾行
                  <input
                    className={FIELD}
                    inputMode="numeric"
                    value={refLine}
                    onChange={(e) => {
                      clearRun();
                      setRefLine(e.target.value);
                    }}
                  />
                </label>
              )}
              <label className="text-sm text-muted">
                {absolute ? "絕對速度，行數等於 N" : "相對速度，恰好 N−1 個，不要再填 0"}
                <textarea
                  className="mt-1 min-h-24 w-full min-w-0 max-w-full rounded-sm border border-line bg-bg px-3 py-2 font-mono text-sm text-fg"
                  value={speeds}
                  onChange={(e) => {
                    clearRun();
                    setSpeeds(e.target.value);
                  }}
                />
              </label>
              <label className="text-sm text-muted">
                順序
                <select
                  className={FIELD}
                  value={mode}
                  onChange={(e) => {
                    clearRun();
                    setMode(e.target.value === "terminal" ? "terminal" : "default");
                  }}
                >
                  <option value="default">預設 R1 到 R4，再 C1 到 C6，然後 R5</option>
                  <option value="terminal">只走終端 R5</option>
                </select>
              </label>
              <p className="text-sm text-muted">第一個通過的候選，未必是最早時刻。</p>
            </div>
          </details>
          <div className="mt-3 flex w-full min-w-0 flex-wrap gap-2">
            <Button id="run-go" type="button" variant="solid" onClick={compute}>
              算出時刻
            </Button>
            <Button
              type="button"
              onClick={() => {
                clearRun();
                setNText("4");
                setSpeeds("1, 11, 12");
                setAbsolute(false);
                setRefLine("1");
                setMode("default");
              }}
            >
              載入範例
            </Button>
            <Button
              type="button"
              onClick={() => {
                clearRun();
                setNText("4");
                setSpeeds("");
                setAbsolute(false);
                setRefLine("1");
                setMode("default");
              }}
            >
              重設
            </Button>
            {run.kind === "pending" && (
              <Button type="button" onClick={cancel}>
                取消
              </Button>
            )}
            <Button
              type="button"
              disabled={!snapshotOk.ok}
              onClick={() => {
                if (!snapshotOk.ok) return;
                download("geogarden-request.json", {
                  requestId: `r${req.current}`,
                  scene: "runner",
                  domain: "OMEGA",
                  mode,
                  N: snapshotOk.n,
                  V: snapshotOk.V.map(String),
                });
              }}
            >
              <Download className="size-4" />
              匯出請求
            </Button>
            <Button
              type="button"
              disabled={run.kind !== "held"}
              onClick={() => {
                if (run.kind !== "held") return;
                download("geogarden-certificate.json", run.cert);
              }}
            >
              <Download className="size-4" />
              匯出證書
            </Button>
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-sm border border-line px-3 text-sm">
              <Upload className="size-4" />
              匯入證書
              <input
                className="sr-only"
                type="file"
                accept="application/json,.json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) onImport(file);
                }}
              />
            </label>
          </div>
          <p className="mt-2 text-sm text-muted">匯出請求只保存這一組人數、速度和順序，方便用同一組輸入重算，裡面沒有答案。</p>
          <p className="mt-1 text-sm text-muted">匯出證書保存這一輪算出的整數結果，給別人獨立複核。不是公告。</p>
          <div className="mt-4" aria-live="polite">
            {run.kind === "pending" && <p>計算中。舊畫面已停下。</p>}
            {run.kind === "cancelled" && <p>已取消。沒有 NO。</p>}
            {run.kind === "bad" && <p>{fieldLine(run.field, run.detail)}</p>}
            {run.kind === "next" && <p>{run.detail}</p>}
            {run.kind === "held" && run.verdict.ok && run.cert.status === "YES" && (
              <>
                <p className="font-display text-3xl">預告 {run.cert.t}</p>
                <p className="mt-1 text-sm text-muted">上面這個分數是時刻。門檻是整圈的 1/{run.cert.N}，寫在表上，不跟時刻混。</p>
                <p className="mt-1 text-sm text-muted">
                  {run.cert.stage}　版本 {run.cert.version}　g = {run.cert.gcd}　U = {run.cert.normalized.join(", ")}　·{" "}
                  {run.origin === "file" ? "檔案所載" : "已重播"}
                </p>
                {speedNote && <p className="mt-2 text-sm text-fg">{speedNote}</p>}
                <StageStrip cert={run.cert} />
              </>
            )}
            {run.kind === "held" && run.verdict.ok && run.cert.status === "NO" && (
              <>
                <p className="text-base">合法域 NO 候選，待獨立複核</p>
                <p className="mt-1 text-sm text-muted">
                  不自動公告。版本 {run.cert.version}。{run.origin === "file" ? "檔案所載" : "已重播"}
                </p>
                {speedNote && <p className="mt-2 text-sm text-fg">{speedNote}</p>}
                <StageStrip cert={run.cert} />
                <div className="mt-3">
                  <ChainList chain={run.cert.chain ?? []} n={run.cert.N} active={chainAt} onPick={setChainAt} />
                </div>
              </>
            )}
          </div>
          {held && (
            <div className="mt-4 min-w-0">
              <p className="mb-2 text-sm text-muted">
                {place === "cert" ? "證書停格，與圓圖同一組整數。" : previewing ? "目前時刻，不是證書停格。" : "證書上的差額。圓圖還在起點。"}
                門檻 1/{held.cert.N}。差額是短弧減去這個門檻。
              </p>
              <ul className="grid min-w-0 gap-2">
                {seats.map((s) => (
                  <li key={s.index}>
                    <button
                      type="button"
                      className={
                        picked === `r${s.index}`
                          ? "w-full min-w-0 rounded-sm border border-line-strong px-3 py-2 text-left text-sm"
                          : "w-full min-w-0 rounded-sm border border-line px-3 py-2 text-left text-sm"
                      }
                      onClick={() => setPicked(`r${s.index}`)}
                    >
                      <span className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono sm:grid-cols-3">
                        <span className="break-all">編號 {s.index}</span>
                        <span className="break-all">速度 {s.v.toString()}</span>
                        <span className="break-all">
                          落點 {s.r.toString()}/{denom.toString()}
                        </span>
                        <span className="break-all">
                          短弧 {s.z.toString()}/{denom.toString()}
                        </span>
                        <span className="break-all">門檻 1/{held.cert.N}</span>
                        <span className="break-all">差額 {s.delta.toString()}</span>
                        <span className="col-span-2 sm:col-span-3">
                          結果 <Outcome delta={s.delta} />
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
      <div className="mt-4">
        <Button type="button" onClick={() => setControlOpen((v) => !v)}>
          {controlOpen ? "收起退出鏈示範" : "退出鏈示範"}
        </Button>
      </div>
      {controlOpen && <ControlBoard enabled={active} />}
    </div>
  );
}

export function GeoGarden() {
  const [tab, setTab] = useState<"star" | "run">("star");
  const starSuspend = useRef<(() => void) | null>(null);
  const runSuspend = useRef<(() => void) | null>(null);
  function choose(next: "star" | "run") {
    if (next === tab) return;
    starSuspend.current?.();
    runSuspend.current?.();
    setTab(next);
  }
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto min-w-0 max-w-5xl overflow-x-clip px-4 py-8">
        <p className="text-xs tracking-widest text-muted uppercase">Civilisation Field</p>
        <h1 className="mt-2 font-display text-4xl">GeoGarden</h1>
        <p className="mt-3 max-w-2xl text-base text-muted">同一個時鐘，兩個問題。幾何示意，非天文預報。</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button type="button" variant={tab === "star" ? "solid" : "ghost"} onClick={() => choose("star")}>
            星象
          </Button>
          <Button type="button" variant={tab === "run" ? "solid" : "ghost"} onClick={() => choose("run")}>
            跑者
          </Button>
          <Link to="/" className="px-3 text-sm text-muted underline-offset-2 hover:text-fg hover:underline">
            回到 Play
          </Link>
        </div>
        <div className="mt-6">
          <StarPanel active={tab === "star"} suspendRef={starSuspend} />
          <RunPanel active={tab === "run"} suspendRef={runSuspend} />
        </div>
        <footer className="mt-10 border-t border-line pt-4 text-sm text-muted">
          <p>幾何示意，非天文預報。跑者頁給出可複核的整數證書，不宣布猜想成立。</p>
          <p className="mt-2">本次驗收只對這組輸入有效。WHY、TF-N、D12a 仍為 OPEN。</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            <a className="underline-offset-2 hover:underline" href="https://doi.org/10.5281/zenodo.25844558">
              預印本與完整復跑包
            </a>
            <a className="underline-offset-2 hover:underline" href="https://github.com/ChinSookLing/pt019-public/issues">
              問題回報
            </a>
            <a className="underline-offset-2 hover:underline" href="https://github.com/ChinSookLing/pt019-public">
              公開庫
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
