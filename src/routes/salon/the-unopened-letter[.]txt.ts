import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon027Plain } from "@/lib/play/salon-027";

export const Route = createFileRoute("/salon/the-unopened-letter.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon027Plain(), "text/plain; charset=utf-8"),
    },
  },
});
