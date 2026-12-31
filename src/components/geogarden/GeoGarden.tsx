import { useEffect, useMemo, useRef, useState } from "react";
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
const FIELD = "mt-1 h-11 w-full rounded-sm border border-line bg-bg px-3 font-mono text-sm text-fg";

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
  const rateRef = useRef(rate);
  const placeRef = useRef(place);
  const timeRef = useRef(time);
  rateRef.current = rate;
  placeRef.current = place;
  timeRef.current = time;

  const targetKey = target ? `${target.n}/${target.d}` : "";
  useEffect(() => {
    cancelAnimationFrame(raf.current);
  }, [targetKey]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function snap() {
    if (!target) return;
    cancelAnimationFrame(raf.current);
    setTime(target);
    setPlace("cert");
  }

  function tick(now: number) {
    if (!target) return;
    const goal = safeUnit(target);
    if (goal == null) {
      snap();
      return;
    }
    const span = goal - origin.current;
    const dur = ((8000 / rateRef.current) * (goal === 0 ? 1 : span / goal));
    const u = origin.current + span * ((now - started.current) / dur);
    if (span <= 0 || now - started.current >= dur || u >= goal) {
      snap();
      return;
    }
    const stepped = Math.max(0, Math.min(999_999, Math.round(u * 1_000_000)));
    setTime(q(BigInt(stepped), 1_000_000n));
    raf.current = requestAnimationFrame(tick);
  }

  function go(fromZero: boolean) {
    if (!target) return;
    if (reduce || target.n === 0n || safeUnit(target) == null) {
      snap();
      return;
    }
    const goal = safeUnit(target)!;
    const here = safeUnit(timeRef.current) ?? 0;
    let startAt = fromZero || placeRef.current === "cert" || here >= goal ? 0 : here;
    origin.current = startAt;
    started.current = performance.now();
    setPlace("playing");
    if (startAt === 0) setTime(ZERO);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(raf.current);
    if (placeRef.current === "playing") setPlace("paused");
  }

  function drag(step: number) {
    if (!target) return;
    cancelAnimationFrame(raf.current);
    const goal = safeUnit(target);
    if (goal == null) {
      setPlace("free");
      return;
    }
    const want = Math.round(goal * 100000);
    if (step === want) {
      setTime(target);
      setPlace("cert");
      return;
    }
    setTime(q(BigInt(step), 100000n));
    setPlace("free");
  }

  const stepNow = (() => {
    const u = safeUnit(time);
    return u == null ? 0 : Math.round(u * 100000);
  })();
  const unsupported = target != null && safeUnit(target) == null;

  return (
    <div className="mt-4">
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
          <Button key={r} type="button" variant={rate === r ? "solid" : "ghost"} onClick={() => setRate(r)}>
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
    <ol className="mt-3 flex flex-wrap gap-2">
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
  const chosen = chain[active];
  return (
    <div>
      <p className="font-mono text-sm text-fg">正規化時間 x：{pts.map((p) => qtext(p)).join(" → ")}</p>
      <ol className="mt-3 grid gap-2">
        {chain.map((pair, i) => {
          const on = chosen != null && pair[0] === chosen[0];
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
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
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
          caption="第四棒：11/28 < 5/12 < 13/28。速度 4 出現兩次，圈號各異，清單不按速度去重。"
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

function seatsOf(n: number, speeds: bigint[], time: Q): Seat[] {
  if (time.d === 0n) return [];
  return atTime(n, speeds, time);
}

function StarPanel({ active }: { active: boolean }) {
  const reduce = useReduce();
  const [rows, setRows] = useState(STAR_EXAMPLE);
  const [hit, setHit] = useState<AlignResult | { status: "BAD"; detail: string } | null>(null);
  const [bodies, setBodies] = useState<Body[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>("start");
  const [time, setTime] = useState<Q>(ZERO);
  const [rate, setRate] = useState<Rate>(1);
  const req = useRef(0);

  const target = useMemo(() => {
    if (!hit) return null;
    if (hit.status === "ALIGNED") return qstr(hit.t);
    if (hit.status === "ALWAYS_ALIGNED") return ZERO;
    return null;
  }, [hit]);

  function clearHit() {
    req.current += 1;
    setHit(null);
    setBodies(null);
    setPicked(null);
    setPlace("start");
    setTime(ZERO);
  }

  function load(next: typeof STAR_EXAMPLE) {
    clearHit();
    setRows(next);
  }

  function forecast() {
    const id = ++req.current;
    const parsed = parseBodies(rows);
    if (typeof parsed === "string") {
      setHit({ status: "BAD", detail: parsed });
      setBodies(null);
      return;
    }
    const aligned = alignBodies(parsed);
    if (id !== req.current) return;
    setBodies(parsed);
    setHit(aligned);
    setPicked(null);
    if (aligned.status === "ALWAYS_ALIGNED") {
      setTime(ZERO);
      setPlace("cert");
    } else {
      setTime(ZERO);
      setPlace("start");
    }
  }

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        document.getElementById("star-play")?.click();
      }
      if (!bodies) return;
      if (e.code === "ArrowDown" || e.code === "ArrowUp") {
        e.preventDefault();
        const ids = bodies.map((b) => b.id);
        const at = Math.max(0, ids.indexOf(picked ?? ids[0]));
        const dir = e.code === "ArrowDown" ? 1 : -1;
        setPicked(ids[(at + dir + ids.length) % ids.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, bodies, picked]);

  const markers: Marker[] = (bodies ?? []).map((b) => ({
    id: b.id,
    label: b.id,
    phase: phaseAt(b, time),
    tone: "star" as const,
  }));
  const showRay =
    place === "cert" && (hit?.status === "ALIGNED" || hit?.status === "ALWAYS_ALIGNED") && "phase" in (hit ?? {});
  const ray = showRay && hit && "phase" in hit ? safeUnit(qstr(hit.phase)) : null;
  const chosen = bodies?.find((b) => b.id === picked);

  return (
    <div className={active ? "" : "hidden"}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section>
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
        <section>
          <details open className="rounded-md border border-line bg-surface">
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
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="solid" onClick={forecast}>
              預告連珠
            </Button>
            <Button type="button" onClick={() => load(STAR_EXAMPLE.map((r) => ({ ...r })))}>
              載入範例
            </Button>
            <Button
              type="button"
              onClick={() =>
                load([
                  { id: "A", phase: "", speed: "" },
                  { id: "B", phase: "", speed: "" },
                  { id: "C", phase: "", speed: "" },
                ])
              }
            >
              重設
            </Button>
          </div>
          <div className="mt-4" aria-live="polite">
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
  | { kind: "held"; cert: Cert; verdict: Verdict; origin: "replay" | "file"; speeds: bigint[] };

function RunPanel({ active }: { active: boolean }) {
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

  const held = run.kind === "held" && run.verdict.ok && run.verdict.kind === "YES" ? run : null;
  const target = held?.cert.t ? qstr(held.cert.t) : null;
  const speedsNow = held?.speeds ?? [];
  const nNow = held?.cert.N ?? 0;

  function accept(cert: Cert, origin: "replay" | "file", speedsIn: bigint[], snapshot: { N: number; V: string[] }) {
    if (!cert?.checks || typeof cert.checks !== "object" || !Number.isSafeInteger(cert.N)) {
      setRun({ kind: "bad", field: "checks", detail: "不是這版證書，或此裝置未支援" });
      return;
    }
    if (!Object.values(cert.checks).every((n) => Number.isSafeInteger(n))) {
      setRun({ kind: "bad", field: "checks", detail: "此裝置未支援" });
      return;
    }
    const verdict = verifyCertificate(cert, { ...snapshot, domain: "OMEGA" });
    if (!verdict.ok) {
      setRun({ kind: "bad", field: verdict.field, detail: verdict.detail });
      setPlace("start");
      setTime(ZERO);
      return;
    }
    if (cert.status === "YES") {
      setRun({ kind: "held", cert, verdict, origin, speeds: speedsIn });
      setPlace("start");
      setTime(ZERO);
      return;
    }
    if (cert.status === "NO") {
      setRun({ kind: "held", cert, verdict, origin, speeds: speedsIn });
      setPlace("start");
      setTime(ZERO);
      return;
    }
    setRun({ kind: "next", detail: cert.status === "NEXT" ? "下傳，不是無解" : "尚未完成" });
  }

  onMsg.current = (msg) => {
    if (msg.requestId !== req.current) return;
    if (!msg.cert) {
      setRun({ kind: "bad", field: "status", detail: msg.error ?? "尚未完成" });
      return;
    }
    const parsed = readRunner(nText, speeds, absolute, refLine);
    if (!parsed.ok) {
      setRun({ kind: "bad", field: parsed.field, detail: parsed.detail });
      return;
    }
    accept(msg.cert, "replay", parsed.V, { N: parsed.n, V: parsed.V.map(String) });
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
    const job = { requestId: id, n: parsed.n, V: parsed.V.map(String), opts };
    dropWorker();
    try {
      const w = new Worker(new URL("../../lib/geogarden/solve.worker.ts", import.meta.url), { type: "module" });
      worker.current = w;
      w.onmessage = (ev: MessageEvent<{ requestId: number; cert?: Cert; error?: string }>) => onMsg.current(ev.data);
      w.postMessage(job);
    } catch {
      setTimeout(() => {
        try {
          const cert = solve(parsed.n, parsed.V, opts);
          onMsg.current({ requestId: id, cert });
        } catch (e) {
          onMsg.current({ requestId: id, error: e instanceof Error ? e.message : "尚未完成" });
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
        accept(data as unknown as Cert, "file", parsed.V, { N: parsed.n, V: parsed.V.map(String) });
      } catch {
        setRun({ kind: "bad", field: "status", detail: "讀不了這份檔案" });
      }
    };
    reader.readAsText(file);
  }

  useEffect(() => () => dropWorker(), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        document.getElementById("run-play")?.click();
      }
      if (!held) return;
      if (e.code === "ArrowDown" || e.code === "ArrowUp") {
        e.preventDefault();
        const ids = held.speeds.map((_, i) => `r${i + 1}`);
        const at = Math.max(0, ids.indexOf(picked ?? ids[0]));
        const dir = e.code === "ArrowDown" ? 1 : -1;
        setPicked(ids[(at + dir + ids.length) % ids.length]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, held, picked]);

  const dialTime = time;
  const liveSeats = nNow >= 2 && speedsNow.length ? seatsOf(nNow, speedsNow, dialTime) : [];
  const certSeats: Seat[] =
    held?.cert.D3 && held.cert.D
      ? held.cert.D3.map((row, i) => {
          const denom = BigInt(held.cert.D!);
          const r = BigInt(row[1]);
          const z = BigInt(row[2]);
          return {
            index: i + 1,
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

  return (
    <div className={active ? "" : "hidden"}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section>
          <Dial
            markers={markers}
            ray={null}
            danger={danger}
            selected={picked}
            ticks={tickCount}
            marks={marks}
            onPick={setPicked}
          />
          <p className="text-center text-sm text-muted">參考者 0 固定在 12 點。淡色弧是兩側各不足 1/N 的危險區，空心刻度是邊界，邊界達標。</p>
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
        <section>
          <details open className="rounded-md border border-line bg-surface">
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
                  className="mt-1 min-h-24 w-full rounded-sm border border-line bg-bg px-3 py-2 font-mono text-sm text-fg"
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
          <div className="mt-3 flex flex-wrap gap-2">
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
          <div className="mt-4" aria-live="polite">
            {run.kind === "pending" && <p>計算中。舊畫面已停下。</p>}
            {run.kind === "cancelled" && <p>已取消。沒有 NO。</p>}
            {run.kind === "bad" && (
              <p>
                {run.field}：{run.detail}
              </p>
            )}
            {run.kind === "next" && <p>{run.detail}</p>}
            {run.kind === "held" && run.verdict.ok && run.cert.status === "YES" && (
              <>
                <p className="font-display text-3xl">預告 {run.cert.t}</p>
                <p className="mt-1 text-sm text-muted">
                  {run.cert.stage}　版本 {run.cert.version}　g = {run.cert.gcd}　U = {run.cert.normalized.join(", ")}　·{" "}
                  {run.origin === "file" ? "檔案所載" : "已重播"}
                </p>
                <StageStrip cert={run.cert} />
              </>
            )}
            {run.kind === "held" && run.verdict.ok && run.cert.status === "NO" && (
              <>
                <p className="text-base">合法域 NO 候選，待獨立複核</p>
                <p className="mt-1 text-sm text-muted">
                  不自動公告。版本 {run.cert.version}。{run.origin === "file" ? "檔案所載" : "已重播"}
                </p>
                <StageStrip cert={run.cert} />
                <div className="mt-3">
                  <ChainList chain={run.cert.chain ?? []} n={run.cert.N} active={chainAt} onPick={setChainAt} />
                </div>
              </>
            )}
          </div>
          {held && (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-xl text-left text-sm">
                <caption className="mb-2 text-left text-muted">
                  {place === "cert" ? "證書停格，與圓圖同一組整數。" : previewing ? "目前時刻，不是證書停格。" : "證書上的差額。圓圖還在起點。"}
                  門檻 1/{held.cert.N}。
                </caption>
                <thead>
                  <tr className="text-muted">
                    <th className="py-2 pr-2 font-medium">編號</th>
                    <th className="py-2 pr-2 font-medium">速度</th>
                    <th className="py-2 pr-2 font-medium">落點</th>
                    <th className="py-2 pr-2 font-medium">短弧</th>
                    <th className="py-2 pr-2 font-medium">門檻</th>
                    <th className="py-2 pr-2 font-medium">差額</th>
                    <th className="py-2 font-medium">結果</th>
                  </tr>
                </thead>
                <tbody>
                  {seats.map((s) => (
                    <tr
                      key={s.index}
                      className={picked === `r${s.index}` ? "bg-raised" : undefined}
                      onClick={() => setPicked(`r${s.index}`)}
                    >
                      <td className="py-2 pr-2 font-mono">{s.index}</td>
                      <td className="py-2 pr-2 font-mono">{s.v.toString()}</td>
                      <td className="py-2 pr-2 font-mono">
                        {s.r.toString()}/{denom.toString()}
                      </td>
                      <td className="py-2 pr-2 font-mono">
                        {s.z.toString()}/{denom.toString()}
                      </td>
                      <td className="py-2 pr-2 font-mono">1/{held.cert.N}</td>
                      <td className="py-2 pr-2 font-mono">{s.delta.toString()}</td>
                      <td className="py-2">
                        <Outcome delta={s.delta} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="text-xs tracking-widest text-muted uppercase">Civilisation Field</p>
        <h1 className="mt-2 font-display text-4xl">GeoGarden</h1>
        <p className="mt-3 max-w-2xl text-base text-muted">同一個時鐘，兩個問題。幾何示意，非天文預報。</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button type="button" variant={tab === "star" ? "solid" : "ghost"} onClick={() => setTab("star")}>
            星象
          </Button>
          <Button type="button" variant={tab === "run" ? "solid" : "ghost"} onClick={() => setTab("run")}>
            跑者
          </Button>
          <Link to="/" className="px-3 text-sm text-muted underline-offset-2 hover:text-fg hover:underline">
            回到 Play
          </Link>
        </div>
        <div className="mt-6">
          <StarPanel active={tab === "star"} />
          <RunPanel active={tab === "run"} />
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
