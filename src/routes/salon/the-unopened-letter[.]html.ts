import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon027StaticHtml } from "@/lib/play/salon-027";

export const Route = createFileRoute("/salon/the-unopened-letter.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon027StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
