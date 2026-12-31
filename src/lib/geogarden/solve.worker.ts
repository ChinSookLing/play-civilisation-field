import { solve, type SolveOpts } from "./route.ts";

export type SolveJob = {
  requestId: number;
  n: number;
  V: string[];
  opts: SolveOpts;
};

self.onmessage = (ev: MessageEvent<SolveJob>) => {
  const { requestId, n, V, opts } = ev.data;
  try {
    const cert = solve(
      n,
      V.map((s) => BigInt(s)),
      opts,
    );
    self.postMessage({ requestId, cert });
  } catch (e) {
    const detail = e instanceof Error ? e.message : "尚未完成";
    self.postMessage({ requestId, error: detail });
  }
};
