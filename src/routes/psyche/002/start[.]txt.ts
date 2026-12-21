import { createFileRoute } from "@tanstack/react-router";
import { CACHED_DOOR, NOINDEX, textResponse } from "@/lib/play/json-response";
import { airlockStartQuery, airlockStartText } from "@/lib/play/psyche-002-start.server";

export const Route = createFileRoute("/psyche/002/start.txt")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const seed = airlockStartQuery(request);
        if ("error" in seed) return textResponse(seed.error, "text/plain; charset=utf-8", 400, NOINDEX);
        try {
          return textResponse(airlockStartText(seed.seed, seed.lang, seed.moves, seed.comment), "text/plain; charset=utf-8", 200, CACHED_DOOR);
        } catch {
          return textResponse("The turn 1 packet could not be built.\n", "text/plain; charset=utf-8", 500, NOINDEX);
        }
      },
    },
  },
});