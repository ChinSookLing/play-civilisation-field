import { unitFloat, type Q } from "@/lib/geogarden/rational";

export type Marker = {
  id: string;
  phase: Q;
  label: string;
  tone: "pass" | "equal" | "close" | "star" | "ref";
};

const CX = 200;
const CY = 200;
const R = 148;

function xy(phase: number, radius: number) {
  const a = 2 * Math.PI * phase;
  return { x: CX + radius * Math.sin(a), y: CY - radius * Math.cos(a) };
}

function arc(from: number, to: number, radius: number) {
  const a = xy(from, radius);
  const b = xy(((to % 1) + 1) % 1, radius);
  let sweep = to - from;
  while (sweep < 0) sweep += 1;
  while (sweep >= 1) sweep -= 1;
  const large = sweep > 0.5 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${large} 1 ${b.x} ${b.y}`;
}

/** Short arc from a runner back to 0. Length is the position distance, not the time. */
function minorToZero(p: number, radius: number) {
  if (p <= 0 || p >= 1) return "";
  if (p <= 0.5) return arc(0, p, radius);
  return arc(p, 1, radius);
}

export function Dial({
  markers,
  ray,
  danger,
  selected,
  ticks,
  marks = [],
  onPick,
}: {
  markers: Marker[];
  ray: number | null;
  danger: number | null;
  selected: string | null;
  ticks: number;
  marks?: number[];
  onPick: (id: string) => void;
}) {
  const groups = new Map<string, number>();
  const placed = markers.map((m) => {
    let p = 0;
    try {
      p = unitFloat(m.phase);
    } catch {
      p = Number.NaN;
    }
    const key = m.phase.n.toString() + "/" + m.phase.d.toString();
    const slot = groups.get(key) ?? 0;
    groups.set(key, slot + 1);
    return { ...m, p, slot };
  });
  const maxSlot = placed.reduce((m, item) => Math.max(m, item.slot), 0);
  const outer = R - 28;
  const inner = 42;
  const step = maxSlot === 0 ? 0 : Math.min(14, (outer - inner) / maxSlot);
  const chosen = placed.find((m) => m.id === selected && Number.isFinite(m.p));
  const tickCount = ticks > 96 ? 0 : ticks;
  const edge = (phase: number) => xy(phase, R);
  const compact = placed.length > 12;
  const fans = new Map<string, { x: number; y: number; anchor: "start" | "end" }[]>();
  if (!compact) {
    for (const [key, count] of groups) {
      if (count < 2) continue;
      const sample = placed.find((item) => item.phase.n.toString() + "/" + item.phase.d.toString() === key);
      if (!sample || !Number.isFinite(sample.p)) continue;
      const base = xy(sample.p, R - 24);
      const onLeft = base.x >= CX;
      const colX = onLeft ? 28 : 372;
      const gap = 16;
      const block = (count - 1) * gap;
      const top = Math.max(16, Math.min(384 - block, base.y - block / 2));
      fans.set(
        key,
        Array.from({ length: count }, (_, i) => ({
          x: colX,
          y: top + i * gap,
          anchor: onLeft ? "start" : "end",
        })),
      );
    }
  }

  return (
    <div className="min-w-0">
    <svg viewBox="0 0 400 400" className="mx-auto block h-auto w-full max-w-md overflow-hidden" role="img" aria-label="圓圖">
      <circle cx={CX} cy={CY} r={R} className="fill-surface stroke-line-strong" strokeWidth="1.5" />
      {danger != null && danger > 0 && danger < 0.5 && (
        <path
          d={arc(1 - danger, danger, R)}
          className="fill-none stroke-faint"
          strokeWidth="18"
          strokeLinecap="butt"
          opacity="0.45"
        />
      )}
      {danger === 0.5 && (
        <>
          <circle cx={CX} cy={CY} r={R} className="fill-none stroke-faint" strokeWidth="18" opacity="0.45" />
          <circle cx={edge(0.5).x} cy={edge(0.5).y} r="5" className="fill-bg stroke-fg" strokeWidth="1.5" />
        </>
      )}
      {Array.from({ length: Math.max(tickCount, 0) }, (_, i) => {
        const p = tickCount <= 1 ? 0 : i / tickCount;
        const outer = xy(p, R);
        const inner = xy(p, R - (i === 0 ? 16 : 8));
        return (
          <line
            key={i}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            className="stroke-line-strong"
            strokeWidth={i === 0 ? 2 : 1}
          />
        );
      })}
      {tickCount === 0 &&
        (() => {
          const outer = xy(0, R);
          const inner = xy(0, R - 16);
          return <line x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} className="stroke-line-strong" strokeWidth="2" />;
        })()}
      {marks.map((p, i) => {
        const outer = xy(p, R);
        const inner = xy(p, R - 14);
        return <line key={`m${i}`} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} className="stroke-accent" strokeWidth="2" />;
      })}
      {danger != null && danger > 0 && danger < 0.5 && (
        <>
          <circle cx={edge(danger).x} cy={edge(danger).y} r="4.5" className="fill-bg stroke-fg" strokeWidth="1.5" />
          <circle cx={edge(1 - danger).x} cy={edge(1 - danger).y} r="4.5" className="fill-bg stroke-fg" strokeWidth="1.5" />
        </>
      )}
      {ray != null && Number.isFinite(ray) && (
        <line x1={CX} y1={CY} x2={xy(ray, R).x} y2={xy(ray, R).y} className="stroke-accent" strokeWidth="1.5" />
      )}
      {chosen && chosen.tone !== "ref" && chosen.tone !== "star" && (
        <path d={minorToZero(chosen.p, R - 18)} className="fill-none stroke-accent" strokeWidth="3" />
      )}
      <circle cx={CX} cy={CY} r="3" className="fill-accent" />
      {placed.map((m) => {
        if (!Number.isFinite(m.p)) return null;
        const key = m.phase.n.toString() + "/" + m.phase.d.toString();
        const fan = fans.get(key);
        const ring =
          m.id === selected ? "stroke-accent" : m.tone === "equal" ? "stroke-accent" : m.tone === "close" ? "stroke-faint" : "stroke-fg";
        if (compact) {
          const at = xy(m.p, Math.max(96, R - 30 - Math.min(m.slot, 8) * 4));
          return (
            <g key={m.id} onClick={() => onPick(m.id)} className="cursor-pointer">
              <circle cx={at.x} cy={at.y} r="4" className={`fill-bg ${ring}`} strokeWidth={m.id === selected ? 2.5 : 1.5} />
            </g>
          );
        }
        if (fan) {
          const at = xy(m.p, Math.max(R - 34 - m.slot * 4, 96));
          const label = fan[m.slot];
          if (!label) return null;
          return (
            <g key={m.id} onClick={() => onPick(m.id)} className="cursor-pointer">
              <line x1={at.x} y1={at.y} x2={label.x} y2={label.y - 4} className="stroke-faint" strokeWidth="1" />
              <circle cx={at.x} cy={at.y} r="3.5" className={`fill-bg ${ring}`} strokeWidth={m.id === selected ? 2.5 : 1.5} />
              <text x={label.x} y={label.y} textAnchor={label.anchor} fontSize="12" className="fill-fg font-mono">
                {m.label}
              </text>
            </g>
          );
        }
        const at = xy(m.p, outer - m.slot * step);
        return (
          <g key={m.id} onClick={() => onPick(m.id)} className="cursor-pointer">
            <circle cx={at.x} cy={at.y} r={m.tone === "equal" ? 11 : 9} className={`fill-bg ${ring}`} strokeWidth={m.id === selected ? 2.5 : 1.5} />
            {m.tone === "equal" && <circle cx={at.x} cy={at.y} r="6" className="fill-none stroke-accent" strokeWidth="1.5" />}
            <text x={at.x} y={at.y + 4} textAnchor="middle" fontSize="12" className="fill-fg font-mono">
              {m.label}
            </text>
          </g>
        );
      })}
    </svg>
    {compact && (
      <ul
        className={
          placed.length <= 24
            ? "mx-auto mt-3 mb-4 max-w-md rounded-sm border border-line px-1 pt-1 pb-3 text-sm"
            : "mx-auto mt-3 mb-4 max-h-96 max-w-md overflow-x-hidden overflow-y-auto rounded-sm border border-line px-1 pt-1 pb-3 text-sm"
        }
        aria-label="編號列表"
      >
        {placed.map((m) =>
          Number.isFinite(m.p) ? (
            <li key={m.id}>
              <button
                type="button"
                className={m.id === selected ? "w-full px-3 py-2 text-left font-mono text-fg" : "w-full px-3 py-2 text-left font-mono text-muted"}
                onClick={() => onPick(m.id)}
              >
                {m.label}　{m.phase.n.toString()}/{m.phase.d.toString()}
              </button>
            </li>
          ) : null,
        )}
      </ul>
    )}
    </div>
  );
}
