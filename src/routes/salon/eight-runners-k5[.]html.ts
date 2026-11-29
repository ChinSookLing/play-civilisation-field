import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon022StaticHtml } from "@/lib/play/salon-022";

export const Route = createFileRoute("/salon/eight-runners-k5.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon022StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
