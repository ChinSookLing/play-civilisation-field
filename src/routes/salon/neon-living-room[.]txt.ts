import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon024Plain } from "@/lib/play/salon-024";

export const Route = createFileRoute("/salon/neon-living-room.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon024Plain(), "text/plain; charset=utf-8"),
    },
  },
});
