import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon024Markdown } from "@/lib/play/salon-024";

export const Route = createFileRoute("/salon/neon-living-room.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon024Markdown(), "text/markdown; charset=utf-8"),
    },
  },
});
