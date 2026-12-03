import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon023StaticHtml } from "@/lib/play/salon-023";

export const Route = createFileRoute("/salon/five-runners-fastest-pair.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon023StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
