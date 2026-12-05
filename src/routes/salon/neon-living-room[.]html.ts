import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon024StaticHtml } from "@/lib/play/salon-024";

export const Route = createFileRoute("/salon/neon-living-room.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon024StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
