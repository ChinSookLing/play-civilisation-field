import { alignBodies, parseBodies } from "./align.ts";
import { solve, type SolveOpts } from "./route.ts";

export type SolveJob = {
  kind: "solve";
  requestId: number;
  n: number;
  V: string[];
  opts: SolveOpts;
};

export type AlignJob = {
  kind: "align";
  requestId: number;
  rows: { id: string; phase: string; speed: string }[];
};

self.onmessage = (ev: MessageEvent<SolveJob | AlignJob>) => {
  const data = ev.data;
  try {
    if (data.kind === "align") {
      const parsed = parseBodies(data.rows);
      if (typeof parsed === "string") {
        self.postMessage({ requestId: data.requestId, error: parsed });
        return;
      }
      const align = alignBodies(parsed);
      self.postMessage({ requestId: data.requestId, align });
      return;
    }
    const cert = solve(
      data.n,
      data.V.map((s) => BigInt(s)),
      data.opts,
    );
    self.postMessage({ requestId: data.requestId, cert });
  } catch {
    self.postMessage({ requestId: data.requestId, error: "尚未完成" });
  }
};
